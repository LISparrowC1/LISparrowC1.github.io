---
title: 给博客加一座像素雪景球：2026 圣诞许愿存档
date: 2026-12-24 23:30:00
categories:
  - 技术
tags:
  - Hexo
  - Cloudflare Pages
  - GitHub OAuth
  - 像素画
---

12 月 24 日晚上，ALIST 的节日雪花已经开始落。圣诞页面想做成一只玻璃雪景球：中间是方块世界里的圣诞树，旁边有雪傀儡、云杉、苦力怕和一堆礼物，访客写下的祝福会变成树上的彩球或树下的礼盒。浏览入口只在圣诞期间出现在顶部导航，页面本身则作为 2026 年存档长期保留在[这里](/christmas-2026/)。

<!-- more -->

![2026 圣诞许愿存档：像素雪景球、中文标题、Minecraft 快讯和登录许愿面板](images/cover.webp)

真正麻烦的地方在后台。博客运行在 GitHub Pages 上，只能提供静态文件；“匿名或 GitHub 登录发送、所有访客都能看到”需要保存数据，也需要一个能校验 GitHub 身份的接口。页面可以画成像素，发送祝福这件事不能只靠前端假装。

## 静态站上怎样接收祝福

后台最后落成 4 张 D1 表和一组 HTTP 接口：

- `wishes` 保存祝福正文、GitHub 账号字段、匿名标记和时间；公开列表最多返回最近 500 条。
- `oauth_states` 保存一次登录请求，10 分钟后过期；`auth_codes` 保存回调后的一次性登录码，5 分钟内只能使用一次；`sessions` 只保存 token 的 SHA-256 摘要和 30 天有效期。
- `GET /api/wishes` 公开读取；`POST /api/wishes` 必须带 Bearer token；`GET /api/auth/github` 负责跳转，`/api/auth/github/callback` 换 GitHub 用户资料，`/api/auth/exchange` 用登录码换会话。

所有发送都要先登录 GitHub。匿名发送不会绕过登录：浏览器仍然带着会话提交，只有写入数据库时标记 `anonymous=1`，公开结果里 `author` 变成 `null`，连 GitHub 登录名和头像都不会返回。GitHub 的 access token 只在回调请求里使用，不落到 D1，也不回传浏览器。

限流放在服务端：同一个 GitHub 账号 8 秒内只能发一条，24 小时最多 30 条，24 小时内相同正文返回 409。正文按 Unicode 字符计数，去掉控制字符并压成单行，最长 120 字。开放窗口按 Asia/Shanghai 计算，从 2026-12-20 00:00:00 到 2026-12-26 23:59:59；窗口之外 `accepting` 为 `false`，写接口返回 403，页面改成只读存档。

浏览器把会话 token 存在 localStorage，每次请求放进 `Authorization: Bearer` 头；接口只回显白名单里的 Origin，不依赖第三方 cookie。线上来源是 `https://lisparrowc1.github.io`，本地预览允许 `http://localhost:4000` 和 `http://127.0.0.1:4000`，换域名时要把 `SITE_ORIGINS` 和 OAuth callback 一起改掉。

这些规则先在 `workers/wishes/test/worker.test.mjs` 里用 Node 26 自带的 `node:sqlite` 和本地假 GitHub 服务跑一遍，覆盖未登录、匿名字段、重复正文、限流、过期会话、伪造 state、站外 return、关窗只读和退出登录。命令是：

```bash
node --test workers/wishes/test/worker.test.mjs
```

8 个测试全部通过后，才把前端接到真实后台。

## 为什么最后放在 pages.dev

最初按 Cloudflare Worker 部署，地址是 `alist-wishes.lisparrowc1.workers.dev`。部署本身成功，本机请求却连不上：DNS 把 `workers.dev` 解析到了不符合 Cloudflare 的地址，`curl` 连接超时；国际站控制台在中国网络下也打不开。博客的读者多数在中国大陆，这个地址不能作为访客实际调用的 API。

同样一份 `fetch` 入口改放到 Cloudflare Pages 的 Advanced Mode 后，项目地址变成 `https://alist-wishes-pages.pages.dev`。它仍使用同一个 D1、同一套接口代码，只是外层通过 Pages 的 `_worker.js` 把 `/api/*` 交给入口模块。构建时会把这个地址写进 `<meta name="alist-wish-api">`，页面脚本从 meta 读取，不在前端散落域名。

OAuth App 的 callback 只保留 Pages 地址，旧的 Workers 部署、旧回调地址和不再使用的 client secret 都已删除。Cloudflare 的 D1 ID、OAuth client ID 和 secret 放在 Pages 项目配置里，公开仓库只有代码和 D1 名称。

Pages 项目的静态部分只有 `_worker.js`，没有第二份站点。它收到 `/api/*` 时转发给 `worker.fetch`，其余请求返回 404；所以这个域名只承担接口，不会和 GitHub Pages 上的博客争同一个入口。Pages 的部署命令从 `workers/wishes/pages/` 执行，`wrangler.toml` 同时描述了 D1 binding 和允许的站点来源；环境和预览配置不进入仓库。维护时要改两处：先跑单元测试，再用 `wrangler pages deploy --project-name alist-wishes-pages --branch main` 发布。

## 页面怎样挂到 Hexo 上

页面不复制 Fluid 的主题模板，也不改 `node_modules`。`source/christmas-2026/index.md` 只提供 front matter 和一个容器，`_config.fluid.yml` 中新增的 `christmas-archive.js` 与 `christmas-archive.css` 负责其余内容。

Fluid 的 page 布局会先输出 55vh 的头图容器，再套 `#board` 和列宽。页面在解析时给 `<html>` 加 `cw-mode`，CSS 把 `#banner`、`.header-inner` 高度、`#board` 的圆角和最大宽度一起压回 0，页面才拿到全屏宽度。这些覆盖都限定在 `html.cw-mode` 下，不影响文章页和其他页面。

顶部“圣诞节快乐 / Merry Christmas”由 `source/js/festival-column.js` 注册。脚本维护一个 `FESTIVAL_ENTRIES`，只监听 `alist:festival` 和 `alist:lang`，不修改原有的日期判断，也不修改春节、万圣节特效。2026 年只有 `christmas` 这一项，指向 `/christmas-2026/`；关于页顶部和正文里各放了一个常驻入口，节后页面仍能从关于页进入。以后要加别的节日，需要先有对应页面，再往表里加一项。

页面标题和按钮用自托管的 Fusion Pixel 12px 简体像素字，许可文件和字体一起在 `source/fonts/`，约 695 KB；正文继续用站点的霞鹜文楷，保证长句可读。CSS 里用 `@font-face` 直接指向本地 woff2，不增加 Google Fonts 请求。页面配色固定为深雪蓝、松绿、暖金和雪白，浅色模式下也保持同一套夜色，因为雪景球把光源和阴影都画在了 SVG 里，切换主题会破坏体积感。

## 祝福怎样变成彩球和礼盒

场景是运行时拼出的内联 SVG：夜空用几段硬边色带，月亮、雪山、雪地、云杉、雪傀儡、苦力怕、营火和礼物都按像素格绘制；圣诞树由 3 层阶梯矩形叠成，雪帽、亮边、暗边和暖灯也是矩形。屏幕尺寸变化时只有坐标按百分比缩放，不重新画像素格。

祝福按到达顺序分配：索引对 3 取余为 2 的变成树下礼盒，其余变成树上彩球。彩球预置 36 个位置，礼盒预置 18 个位置。场景放不下的祝福不会被丢掉，仍然进入“全部祝福”对话框，并显示“前 N 条已变成彩球或礼盒”。每条祝福在页面上只出现一次。

点击彩球、礼盒或清单里的一行，会打开详情对话框，显示完整正文、作者或“匿名旅人”、写入时间；对话框用原生 `<dialog>`，支持 Esc、点击遮罩关闭和键盘焦点。鼠标悬停或键盘聚焦时会先在上方预览条显示短句。新提交的祝福在场景里用放大回弹标出，随后自动落回固定槽位。

![2026 圣诞许愿存档的下半部分：树下的礼盒、雪景球底座、祝福计数和音乐署名](images/wish-desk.webp)

## 音乐、自动播放和 2026 年存档

圣诞歌选的是 MaestroALF 实录的八音盒版《We Wish You a Merry Christmas》（CC0，Freesound 399114）。它只有约 28 秒，播放器单曲循环，页面顶部按钮显示“正在播放”，底部右侧仍保留原来的歌曲名、作者和播放控制。全部音频仍然由 `scripts/music-manifest.js` 扫描 `source/music/christmas/` 生成，没有手写清单。

普通页面的音乐默认关闭这一规则没有改。存档页在 `<html>` 上写入 `data-alist-music-playlist="christmas"` 和 `data-alist-music-auto="true"`，`music-player.js` 看到后自动切歌并尝试播放；`window.AlistMusic` 给页面按钮提供开关。浏览器会拦截没有用户手势的有声自动播放，所以首次进入时通常显示“点一下，播放圣诞歌”，点击后状态变为“正在播放”。点击彩球、输入文字或滚动页面不会中断歌曲。

页面右侧另外留了一张 Minecraft 快讯卡：雪球大乱斗从 2026 年 12 月 26 日持续到 2027 年 1 月 2 日，在基岩版冬季服务器进行，三支队伍是 Arctic Allays、Frosty Foxes 和 Frozen Frostbite，选队后锁定；完成每日破冰任务可以拿披风。卡片直接链接到[官方文章](https://www.minecraft.net/zh-hans/article/snowball-showdown)，没有复制官网图片。

## 验证与边界

本地用 `node node_modules/hexo-cli/bin/hexo clean && node node_modules/hexo-cli/bin/hexo generate` 构建；在浏览器里按真实入口走完：从导航进入、GitHub 授权、写入 3 条测试祝福、匿名条目只显示“匿名旅人”、刷新后数据仍在、第 3 条进入礼盒槽位、切换中英文、打开详情与全部祝福、点击音乐按钮后确认 `AlistMusic.isPlaying()` 为真、切到 390px 视口检查没有横向溢出。浏览器控制台只有 Edge 跟踪防护对字体 CDN 的警告，没有脚本异常。

验收中修掉了两个只在真实视口出现的问题。固定音乐条默认贴在左下角，在 1600×846 的窗口里正好挡住“挂上圣诞树”按钮，点击会被判定为被遮挡；现在 `cw-mode` 下把它移到右下角并隐藏音量条和均衡器，820px 以下直接收起浮动条，由顶部“圣诞歌”按钮控制播放。另一个是 Fluid 的 `.header-inner` 仍保留 55vh 的内联高度，只隐藏 `#banner` 会在页面上方留下半屏空白，补上高度覆盖后才对齐。构建产物最终为 150 个文件，音乐清单里 `christmas` 文件夹的标题是 `We Wish You a Merry Christmas (Music Box)`，作者是 `MaestroALF`。

窄屏下，布局在 1180px 从三列改成“雪景球独占一行、下面写祝福和快讯并排”，再到 820px 变成单列；标题、正文和输入框都随列宽收缩。iPhone 14 的 390px 视口下，`scrollWidth` 和视口宽度同为 390，`prefers-reduced-motion` 生效时 CSS 动画只运行一次，天空雪和球内雪直接不显示。对话框最大高度 82vh，宽度取 `min(520px, calc(100vw - 32px))`，短屏手机上仍然可以滚动阅读 120 字长句。界面词条全部放在 `christmas-archive.js` 的 `STRINGS` 中，切换语言时同时更新正文、按钮、输入框占位、无障碍标签、快讯摘要和外链，GitHub 用户名与访客写的祝福保持原样。

限制也明确：本次只开放圣诞页面，春节和万圣节只保留导航注册接口；没有评论、点赞、举报和管理员删除后台，120 字上限和简单限流只覆盖个人博客的使用量级；2026-12-26 23:59:59 之后页面只读，仍可以从关于页查看全部彩球、礼盒和清单。之后要清除某条祝福，目前需要直接改 D1。

页面不加载第三方评论脚本，只请求自己的接口；GitHub OAuth 只申请 `read:user` 权限，不读取邮箱和仓库内容。

首页、归档和关于页的旧链接保持不变。

页面在[ALIST · 2026 圣诞许愿存档](/christmas-2026/)，关于页也新增了同名入口。
