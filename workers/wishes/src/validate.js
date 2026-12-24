export const WISH_MAX_CHARS = 120;

export function validateWishText(value) {
  if (typeof value !== "string") return { ok: false, error: "empty" };
  const text = value
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return { ok: false, error: "empty" };
  if (Array.from(text).length > WISH_MAX_CHARS) return { ok: false, error: "too_long" };
  return { ok: true, text };
}

export function isOpenAt(nowMs, openFromMs, openUntilMs) {
  return Number.isFinite(nowMs) && nowMs >= openFromMs && nowMs <= openUntilMs;
}
