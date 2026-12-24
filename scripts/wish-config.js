"use strict";

hexo.extend.filter.register("after_render:html", function (str) {
  if (!/<head[^>]*>/i.test(str) || str.indexOf('name="alist-wish-api"') !== -1) return str;
  var configured = process.env.ALIST_WISH_API;
  if (!configured) {
    configured =
      (hexo.config.wish_archive && hexo.config.wish_archive.api_base) || "";
  }
  var apiBase = String(configured).trim().replace(/\/+$/, "");
  var escaped = apiBase
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return str.replace(
    /<\/head>/i,
    '<meta name="alist-wish-api" content="' + escaped + '">' + "</head>"
  );
});
