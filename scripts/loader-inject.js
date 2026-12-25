var execSync = require("child_process").execSync;

function assetVersion() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 12);
  try {
    return execSync("git rev-parse --short=12 HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
  } catch (error) {
    return String(Date.now());
  }
}

var cacheVersion = assetVersion();

hexo.extend.filter.register("after_render:html", function (str) {
  if (!/<body[^>]*>/i.test(str)) return str;

  str = str.split("//at.alicdn.com/t/c/font_1749284_5i9bdhy70f8.css").join("/vendor/iconfont/fluid/iconfont.css");

  if (!str.includes('id="alist-font-ready"')) {
    var fontLinks =
      '<link rel="preload" as="font" type="font/woff2" href="/fonts/orbitron-900.woff2" crossorigin>' +
      '<link rel="preload" as="font" type="font/woff2" href="/fonts/orbitron-700.woff2" crossorigin>' +
      '<link id="alist-font-ready" rel="stylesheet" media="print" onload="this.media=\'all\'" href="/fonts/lxgw-wenkai/lxgwwenkai-regular.css">' +
      '<link rel="stylesheet" media="print" onload="this.media=\'all\'" href="/fonts/lxgw-wenkai/lxgwwenkai-bold.css">';
    str = str.replace(/<\/head>/i, fontLinks + "</head>");
  }

  if (str.indexOf('id="alist-loader"') === -1) {
    var loader =
      '<div id="alist-loader" aria-hidden="true">' +
      '<canvas id="alist-binary"></canvas>' +
      '<div class="alist-loader-brand">ALIST</div>' +
      '<div class="alist-loader-sub">LOADING</div>' +
      "</div>" +
      "<noscript><style>#alist-loader{display:none!important}</style></noscript>" +
      '<script src="/js/binary-loader.js?v=' + cacheVersion + '"></script>' +
      '<script>if(location.pathname==="/"||location.pathname==="/index.html"){document.documentElement.classList.add("alist-home")}</script>';
    str = str.replace(/<body([^>]*)>/i, "<body$1>" + loader);
  }

  return str;
});
