export const WISH_MAX_CHARS = 120;
export const MAX_ORIGINAL_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_STORED_IMAGE_BYTES = 700 * 1024;
export const WISH_KINDS = ["ornament", "gift"];
export const WISH_COLORS = ["red", "gold", "cyan", "pink", "green", "ice"];

const AD_LINK =
  /(?:https?:\/\/|www\.|(?:[a-z0-9-]+\.)+(?:com|cn|net|org|top|xyz|shop|vip|cc|io|me|app|link|info|club|site|online)(?:\/|\b))/i;
const AD_WORDS =
  /(?:加微|加v|vx|wechat|微信|qq号|扣扣|扫码|二维码|代购|刷单|返利|兼职|招聘|优惠券|领红包|点击链接|关注公众号|私信|广告位|推广|引流|低价|客服|出售|代发|博彩|赌博|下注|贷款|办证|发票|色情|裸聊|迷药|枪支)/i;
const PROFANITY =
  /(?:操你|傻逼|煞笔|他妈|妈的|去死|狗日|fuck|shit|bitch|asshole|nigger|slut|whore|约炮)/i;

function baseNormalize(value) {
  return value
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function moderateWishText(value) {
  const normalized = baseNormalize(String(value || ""));
  const lower = normalized.toLowerCase();
  const compact = lower.replace(/[\s._\-·•,，。!！?？:：;；|/\\]+/g, "");
  if (AD_LINK.test(lower)) return "ad_link";
  if (AD_WORDS.test(compact)) return "ad";
  if (PROFANITY.test(lower)) return "profanity";
  return "";
}

export function validateWishText(value) {
  if (typeof value !== "string") return { ok: false, error: "empty" };
  const text = baseNormalize(value);
  if (!text) return { ok: false, error: "empty" };
  if (Array.from(text).length > WISH_MAX_CHARS) return { ok: false, error: "too_long" };
  const moderation = moderateWishText(text);
  if (moderation) return { ok: false, error: "moderation", reason: moderation };
  return { ok: true, text };
}

export function validateChoice(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

export function isOpenAt(nowMs, openFromMs, openUntilMs) {
  return Number.isFinite(nowMs) && nowMs >= openFromMs && nowMs <= openUntilMs;
}

function ascii(bytes, offset, length) {
  let out = "";
  for (let i = 0; i < length; i++) out += String.fromCharCode(bytes[offset + i]);
  return out;
}

function u16be(bytes, i) {
  return (bytes[i] << 8) | bytes[i + 1];
}

function u16le(bytes, i) {
  return bytes[i] | (bytes[i + 1] << 8);
}

function u32le(bytes, i) {
  return (bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16) | (bytes[i + 3] << 24)) >>> 0;
}

function imageSize(bytes, mime) {
  if (mime === "image/png") {
    if (bytes.length < 24) return null;
    return { width: u16be(bytes, 16) * 65536 + u16be(bytes, 18), height: u16be(bytes, 20) * 65536 + u16be(bytes, 22) };
  }
  if (mime === "image/jpeg") {
    let i = 2;
    while (i + 8 < bytes.length) {
      if (bytes[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = bytes[i + 1];
      if (marker === 0xd8 || marker === 0xd9) {
        i += 2;
        continue;
      }
      if (marker >= 0xd0 && marker <= 0xd7) {
        i += 2;
        continue;
      }
      const length = (bytes[i + 2] << 8) | bytes[i + 3];
      if (length < 2) return null;
      if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf)) {
        if (i + 9 > bytes.length) return null;
        return { height: (bytes[i + 5] << 8) | bytes[i + 6], width: (bytes[i + 7] << 8) | bytes[i + 8] };
      }
      i += 2 + length;
    }
    return null;
  }
  if (mime === "image/webp") {
    if (bytes.length < 30) return null;
    const chunk = ascii(bytes, 12, 4);
    if (chunk === "VP8X") {
      return {
        width: 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16),
        height: 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16)
      };
    }
    if (chunk === "VP8L") {
      const bits = u32le(bytes, 21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8 ") {
      return { width: u16le(bytes, 26) & 0x3fff, height: u16le(bytes, 28) & 0x3fff };
    }
    return null;
  }
  return null;
}

export function parseImageDataUrl(value) {
  if (value === undefined || value === null || value === "") return { ok: true, image: null };
  if (typeof value !== "string") return { ok: false, error: "invalid_image" };
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\r\n]+)$/.exec(value.trim());
  if (!match) return { ok: false, error: "invalid_image" };
  const mime = match[1];
  const encoded = match[2].replace(/\s+/g, "");
  if (!encoded || encoded.length % 4 !== 0) return { ok: false, error: "invalid_image" };
  if (encoded.length > Math.ceil(MAX_STORED_IMAGE_BYTES / 3) * 4 + 4) {
    return { ok: false, error: "image_too_large" };
  }
  let bytes;
  try {
    const binary = atob(encoded);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } catch (error) {
    return { ok: false, error: "invalid_image" };
  }
  if (!bytes.length || bytes.length > MAX_STORED_IMAGE_BYTES) {
    return { ok: false, error: bytes.length ? "image_too_large" : "invalid_image" };
  }
  const png = bytes[0] === 0x89 && ascii(bytes, 1, 3) === "PNG" && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const webp = bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP";
  const actualMime = png ? "image/png" : jpeg ? "image/jpeg" : webp ? "image/webp" : "";
  if (actualMime !== mime) return { ok: false, error: "invalid_image" };
  const size = imageSize(bytes, mime);
  if (!size || !size.width || !size.height || size.width > 6000 || size.height > 6000) {
    return { ok: false, error: "invalid_image" };
  }
  return { ok: true, image: { mime, bytes, width: size.width, height: size.height } };
}
