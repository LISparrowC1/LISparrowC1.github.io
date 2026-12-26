# 本地第三方静态资源

为了让站点迁移时不依赖外部 CDN，这里的文件按上游版本保存在仓库内；`_config.fluid.yml` 的 `static_prefix` 指向这些目录。

| 目录 | 版本 | 用途 | 许可 |
| --- | --- | --- | --- |
| `nprogress/0.2.0/` | 0.2.0 | 页面顶部加载进度条 | MIT，见 `LICENSE.md` |
| `anchor-js/5.0.0/` | 5.0.0 | 给标题加可复制的锚点 | MIT，见 `LICENSE` |
| `github-markdown-css/4.0.0/` | 4.0.0 | 文章 Markdown 样式 | MIT，见 `LICENSE` |
| `tocbot/4.20.1/` | 4.20.1 | 文章目录生成 | MIT，见 `LICENSE` |
| `fancybox/3.5.7/` | 3.5.7 | 点击图片放大查看 | GPL-3.0，见 `LICENSE.md` |
| `hint.css/2.7.0/` | 2.7.0 | 悬停提示样式 | MIT，见 `LICENSE` |
| `clipboard.js/2.0.11/` | 2.0.11 | 复制代码块 | MIT，见 `LICENSE` |
| `solarlunar/3.1.0/` | 3.1.0 | 博客日历的公历/农历换算与节气 | ISC，见 `LICENSE` |
| `lunar-javascript/1.7.9/` | 1.7.9 | 仅保留许可证：日历节日名/按周规则参考 | MIT，见 `LICENSE` |
| `iconfont/fluid/` | iconfont 1749284 | Fluid 主题图标字体 | 来源为主题内置的 Alibaba iconfont 项目 |
| `iconfont/site/` | iconfont 1736178 | 原站点使用的图标字体 | 来源为原站点的 Alibaba iconfont 项目 |

字体 `LXGW WenKai`（1.7.0，regular / bold）在 `source/fonts/lxgw-wenkai/`，许可见该目录的 `OFL.txt`。这些文件保持上游原样；更新时替换整个版本目录并同步 `_config.fluid.yml` 或 `scripts/loader-inject.js` 里的路径。

`solarlunar` 由 `_config.fluid.yml` 的 `custom_js` 加载，供全站节日窗口计算与 `/calendar/` 共用；版本目录同时写入了上游文件和许可证。日历的节日名/休息日表在 `source/js/calendar-data.js`，只在日历页加载。
