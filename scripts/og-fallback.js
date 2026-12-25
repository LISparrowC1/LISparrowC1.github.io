"use strict";

function decodeEntities(value) {
  return String(value || "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function escapeAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function extractMetaContent(html, key) {
  var tagPattern = new RegExp("<meta\\s+[^>]*(?:name|property)=[\"']" + key + "[\"'][^>]*>", "i");
  var match = tagPattern.exec(html);
  if (!match) return null;
  var contentMatch = /content=["']([^"']*)["']/i.exec(match[0]);
  return contentMatch ? decodeEntities(contentMatch[1]) : null;
}

function hasMeta(html, key) {
  var pattern = new RegExp("<meta\\s+[^>]*(?:property|name)=[\"']" + key + "[\"'][^>]*>", "i");
  return pattern.test(html);
}

hexo.extend.filter.register("after_render:html", function (html) {
  if (!/<head[^>]*>/i.test(html)) return html;
  var root = String(hexo.config.url || "").replace(/\/+$/, "");
  var fallbackImage = String(hexo.config.og_default_image || "/img/og-default.webp");
  if (fallbackImage.charAt(0) !== "/") fallbackImage = "/" + fallbackImage;

  var titleMatch = /<title>([^<]*)<\/title>/i.exec(html);
  var title = titleMatch ? decodeEntities(titleMatch[1]).trim() : "";
  if (!title) title = hexo.config.title || "ALIST";

  var description = extractMetaContent(html, "description");
  if (!description) description = extractMetaContent(html, "og:description");
  if (!description) description = hexo.config.description || "";

  var image = extractMetaContent(html, "og:image");
  if (!image) image = extractMetaContent(html, "twitter:image");
  if (!image) image = root + fallbackImage;
  else if (image.charAt(0) === "/") image = root + image;
  else if (!/^https?:\/\//i.test(image)) image = root + "/" + image;

  var additions = "";
  if (!hasMeta(html, "og:title")) additions += '<meta property="og:title" content="' + escapeAttr(title) + '">';
  if (!hasMeta(html, "og:description") && description) {
    additions += '<meta property="og:description" content="' + escapeAttr(description) + '">';
  }
  if (!hasMeta(html, "og:image")) {
    additions += '<meta property="og:image" content="' + escapeAttr(image) + '">';
  }
  if (!hasMeta(html, "og:image:alt") && image) {
    additions += '<meta property="og:image:alt" content="' + escapeAttr(title) + '">';
  }
  if (!hasMeta(html, "twitter:card")) {
    additions += '<meta name="twitter:card" content="summary_large_image">';
  }
  if (!hasMeta(html, "twitter:image") && image) {
    additions += '<meta name="twitter:image" content="' + escapeAttr(image) + '">';
  }
  if (!additions) return html;
  return html.replace(/<\/head>/i, additions + "</head>");
});
