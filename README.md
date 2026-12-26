# ALIST

LI_SparrowC1 的博客：<https://lisparrowc1.github.io/>

基于 Hexo 8 + Fluid 1.9。

## 本地运行

```bash
npm install
npx hexo server
```

打开 <http://localhost:4000>。

## 构建

```bash
npx hexo generate
```

产物在 `public/`。推送到 `main` 后由 GitHub Actions 发布到 GitHub Pages。

## 文章与图片

- 文章：`source/_posts/<slug>.md`
- 该文章的图片：`source/_posts/<slug>/images/`
- 正文引用同一篇文章目录下的图片，写相对路径：`![说明](images/example.webp)`

`post_asset_folder` 已开启，Hexo 会把图片复制到 `public/<文章永久链接>/images/`，文章 URL 不变。不要再用 `source/img/projects/` 放项目文章配图，也不要写 `/img/...` 的绝对路径。

分类用 `项目` / `技术` / `生活`；草稿在 front matter 写 `published: false`，Hexo 不生成，审核后改成 `true` 再推送。

## 音乐

把音频直接放进对应文件夹即可，构建时会自动扫描并生成播放清单，**不需要编辑任何 JSON**：

- `source/music/normal/`：日常歌曲
- `source/music/cny/`：春节歌曲
- `source/music/mid-autumn/`：中秋节歌曲（当前为空，占位保留）
- `source/music/halloween/`：万圣节歌曲
- `source/music/christmas/`：圣诞歌曲

一个文件夹可以放任意多首。节日效果生效时，播放器自动改用对应节日文件夹；该文件夹为空时回落到 `normal/`。

- 歌曲名和作者优先读取音频文件里的标签（ID3、FLAC 等）；没有标签时，中文文件名按 `歌手 - 歌名` 自动拆，英文按 `歌名 - 作者` 自动拆；再没有就用整名，没有作者显示 `-`。
- 歌词：把同名的 `.lrc` 放在音频旁边即可，例如 `song.mp3` + `song.lrc`，构建时自动关联，不用改清单。格式是 `[mm:ss.xx]歌词`。
- 文件名不要以 `_` 或 `.` 开头（Hexo 默认不拷贝这类文件），建议使用简单的英文名。
- 顶部 `♪` 是音乐总开关，普通页面默认关闭；在圣诞页等设置了 `data-alist-music-auto` 的页面会自动开启并播放。打开后左下角默认是一个圆形音乐气泡，点它展开歌曲名、播放/暂停、上一首/下一首和音量；点外部或按 Esc 收起，不会常驻挡住页面内容。
- 没有歌曲、清单读取失败或音频加载失败时显示“无 / -”，不会显示假歌名。
- 当前圣诞曲目是《We Wish You a Merry Christmas (Music Box)》：用同一份 Tuneonmusic MIDI 离线渲染 Music Box 音色，速度取原速的 70%（降低 30%）；`/festivals/christmas/2026/` 的页脚与音乐专栏保留 Tuneonmusic 来源署名。

## 音乐专栏

- 页面：`/library/`。它不参与全站音乐清单扫描，而是读取 `source/data/music-library.json` 的曲目目录；目前保留圣诞曲辑的三首 MIDI 和 PDF 原谱，放在 `source/music/library/`，每首带 Tuneonmusic 原页面链接。
- `source/js/midi-engine.js` 解析 MIDI 并负责 Web Audio 播放，支持钢琴采样、实时合成的音乐盒与合成器三种音色；详情页的「音色」选择器会切换控制器并记住选择。`source/js/music-library.js` 负责「音乐专栏 → 曲辑 → 歌曲」分层视图、VexFlow 五线谱和逐音符高亮。页面跟随本站的风光/星野背景与玻璃主题，不使用圣诞页的固定酒红背景；VexFlow 以 `source/vendor/music/vexflow-bravura.js` 本地自托管（MIT，许可见同目录）。
- 钢琴采样位于 `source/music/samples/piano/`：26 个音高采样来自 `nbrosowsky/tonejs-instruments` 的 piano，VSO2 / VSCO 2 Community Edition，CC BY 3.0；来源与许可见该目录的 README 和 LICENSE。
- 圣诞曲辑只保留《祝你圣诞快乐》《铃儿响叮当》《钟声颂歌》，不再显示难度或等级。曲目一行一个，聚焦或指针经过时放大；点进歌曲后，页面依次是歌曲信息、播放控制器和整页五线谱，顶部站点导航始终保留。
- 钢琴音色加载时，播放键本身会显示转圈和加载百分比并被禁用，状态栏只显示就绪/失败，不再显示百分比；切到不需要采样的合成音色可立即播放。音谱标题右边直接放「下载 PDF」「下载 MIDI」，顶部只留乐谱来源。
- 谱面直接透明地铺在站点背景上，没有白纸或内部滚动条；线、谱号和未播放的音符是浅色，播放中的音符按音高变成彩色并带光晕，当前小节离开视野时页面自动滚动。谱宽占满可用空间，桌面每行更多小节，窄屏自动减到更少小节并向下延长。
- MIDI 播放与全站播放器互斥：在音乐专栏开始播放时会先暂停全站音乐播放器。

## 访问计数

页脚使用 Busuanzi 显示访客和访问量；加载期间和失败时保留计数区域，不再自动隐藏。先尝试 Busuanzi 官方源，再尝试镜像；两个源都不可用时，6 秒后从 VisitorBadge 读取访问量，只回填原来 `访客` / `访问` 两个值的位置，不改页脚结构。本地 `localhost` / `127.0.0.1` 预览不加载 Busuanzi，只显示 `--`，避免把共享的本机调试数据当成站点真实数据。

## 缓存与更新

GitHub Pages 对 HTML 返回 `Cache-Control: max-age=600`，浏览器和 CDN 可能继续使用旧页面。构建时会自动：

- 给本地 CSS/JS 加 `?v=<commit>`，避免旧样式和旧脚本；
- 生成 `/version.json`；
- 在每个页面写入版本号和检查脚本，发现新版本时自动带 `?v=` 重载；原有 query 和 hash 会保留，重载成功后会从地址栏移除这个版本参数。

第一次从旧版本升级时，旧页面里还没有检查脚本，需要强刷一次；之后正常进入就会自动更新，不需要再强制刷新。

## 白天 / 黑夜模式

右上角的月亮/太阳按钮切换，默认跟随系统/浏览器的浅色或深色设置（`prefers-color-scheme`）；手动切换后记住选择。图标显示当前模式：黑夜是月亮，白天是太阳。

- 黑夜：黑洞头图 `banner.webp`，紫蓝色星空与极光；主标题是深蓝 → 青 → 白 → 紫。
- 白天：暮色星空头图 `banner-light.webp`，深蓝偏青的星空、浅色文字和面板；主标题是蓝 → 青 → 白 → 薄荷 → 淡金。
- 首页头图保持原图，不叠极光；极光恢复为最初的三团径向光晕，只出现在头图下方的页面背景，白天蓝绿/淡金，黑夜青/蓝/紫。

## 首页文案

编辑 `source/data/phrases.json` 里的 `zh.quotes`、`zh.greetings`、`en.quotes`、`en.greetings`；节日问候分别在 `cnyGreetings`、`midAutumnGreetings`、`halloweenGreetings`、`christmasGreetings`（中英各一份）；两种语言的初始句分别在 `zh.initial` / `en.initial`。打字机只在点击时切换下一句，不会自动轮播。

## 中英文切换

顶部导航的 `中 / EN` 显示**当前语言**，点击切换；默认跟随浏览器语言（`zh*` 为中文，其他为英文），手动切换后记住选择。界面文案在 `source/data/i18n.json` 里维护；首页打字机文案在 `source/data/phrases.json`；关于页有独立的中英文内容，其余文章正文仍按你写的内容显示。

文章页的目录、字数/分钟、作者/发布于/许可协议、日期、上一篇/下一篇、搜索框、页脚计数等界面文案都会跟随切换。目前关于页已完整翻译，现有文章正文保留中文；文章正文里需要跟随切换的段落，可以用 Hexo 支持的内联 HTML：

```html
<span data-i18n-zh="中文内容" data-i18n-en="English content">中文内容</span>
```

切换时只替换纯文本，不解析 HTML。

## 字体

全站正文使用 LXGW WenKai（霞鹜文楷）。字体样式延迟加载，不阻塞首屏；未加载完时先显示系统字体，代码块保持等宽字体。regular/bold 的 CSS 和全部 unicode-range 子集都自托管在 `source/fonts/lxgw-wenkai/`，许可见同目录 `OFL.txt`。

首页主标题 `ALIST`、加载动画标题和导航栏品牌字使用 Orbitron 900，加载副标题用 Orbitron 700；字体**本地自托管**在 `source/fonts/`，不依赖 Google Fonts；OFL 许可见 `source/fonts/OFL-Orbitron.txt`。

圣诞页标题使用自托管的 Great Vibes，音乐专栏与春季节日存档的中文标题使用按需子集化的 Ma Shan Zheng，中秋节页面标题使用按需子集化的 ZCOOL XiaoWei（`zcool-xiaowei-midautumn.woff2`）；OFL 许可分别在 `source/fonts/OFL-GreatVibes.txt`、`OFL-MaShanZheng.txt` 与 `OFL-ZCOOLXiaoWei.txt`。VexFlow 自带的 Bravura 谱字通过 `source/vendor/music/vexflow-bravura.js` 加载，许可见同目录。

NProgress、Fancybox、GitHub Markdown CSS、hint.css、Anchor.js、tocbot、clipboard.js 和两套 iconfont 图标字体都放在 `source/vendor/`；库文件由 `_config.fluid.yml` 的 `static_prefix` 指向本地文件，Fluid 主题硬编码的那套 iconfont 链接由 `scripts/loader-inject.js` 替换为本地路径。版本、用途与许可证见 [source/vendor/README.md](source/vendor/README.md)。页面加载时不再请求 jsDelivr、Baomitu 或 Alibaba iconfont 的字体、样式和脚本。访问计数仍由 Busuanzi / VisitorBadge 的外部服务提供，前端代码在 `source/js/visitors.js`；静态托管只能保存这些外部依赖，不能代替它们的统计后端。

## 节日预览

平时不会显示节日效果。在页面里输入下面任一关键词即可预览：

- `cny`：左侧两盏灯笼，烟花直接在灯笼旁引爆，首页打字机显示春节问候
- `halloween`：第一次向下滚动时，左右两侧各 12 只蝙蝠斜向上飞、快速拍翅，约 3 秒后消失，只触发一次；首页显示万圣节问候
- `christmas`：圣诞雪花；首页显示圣诞问候
- `midautumn`（也可输入 `mid-autumn`、`mid autumn`、`zhongqiu`、`moon`）：右上角一盏暖色满月，金色桂花缓缓飘落；首页显示中秋问候
- `festival`：依次循环春节、中秋、万圣、圣诞
- `festivaloff`：关闭节日效果

圣诞效果自动生效的日期是每年 12 月 20 日至 12 月 31 日，到年底结束；`?festival=christmas` 仍可随时预览。

中秋效果按农历八月十五用 solarlunar 实时推算日期（不写死年份），在节前 3 天到节后 2 天生效，节日主题的满月和祥云固定在左上角，节日存档的满月仍在右上角；春节同样按农历正月初一实时推算（节前 7 天到节后 15 天）。`?festival=mid-autumn`（也接受 `midautumn`）可随时预览。春节、中秋、万圣、圣诞各有一组问候语，分别在 `source/data/phrases.json` 的 `cnyGreetings`、`midAutumnGreetings`、`halloweenGreetings`、`christmasGreetings` 里维护。`?festival=cny`、`?festival=mid-autumn`、`?festival=halloween`、`?festival=christmas` 都可以直接打开；节日效果生效时，顶部导航会给出对应的节日入口。

## 日历

- 页面：`/calendar/`，桌面和移动端导航里都有「日历」入口；使用博客平时的星夜/玻璃主题。`source/js/calendar.js` 读取 `window.solarLunar` 和日历页的 `source/js/calendar-data.js`；`solarlunar 3.1.0`（ISC，许可在 `source/vendor/solarlunar/3.1.0/LICENSE`）由 `_config.fluid.yml` 的 `custom_js` 在所有页面加载，供中秋/春节节日窗口和日历共用，`calendar-data.js` 只在日历页加载。
- 不再限制到“昨天到三年后”：月份导航、年份输入和日期跳转可在农历数据支持的 **1900–2100 年**范围内任意切换；所有日期都可点击，过去和未来都显示农历。默认不选中任何日期，点击日期后才出现液态玻璃遮罩和下方详情；月份居中，两侧是 ‹ / 今日（「今」）/ ›，点击月份打开年、月、日跳转表单。周末和法定休息日、普通节日各有颜色。
- 月历展示公历、农历日名、节气与当天收录的节日；日期格农历只显示“十八”这样的日名，月名、闰月和干支在详情里，节气也直接显示“冬至”而不带前缀。星期从星期日开始。农历详情的格式例如 `冬月廿四 丙午年 【马】 庚子月 庚辰日`，月标题下方显示 `丙午年 【马】 庚子月`。今天只把数字变成流动金色并发光，不再画金色圆环；鼠标悬停/日期选中时才出现液态玻璃效果，日期和节日标签在静止状态都没有边框。页面同时覆盖 `data-user-color-scheme` 的亮/暗两套配色。
- 节日数据在 `source/js/calendar-data.js`，按“过的人多、历史久”筛选：保留公历/农历主要传统节日与常见国际节日、按周的母亲节/父亲节/感恩节、清明、除夕、二十四节气（节气直接标在日期格，也在详情里）以及五个重要纪念日（七七事变、九一八事变、抗战胜利、烈士纪念日、南京大屠杀死难者国家公祭日）。不再收录湿地日、程序员节、各种情人节等小纪念日。节日按类型分色：重要节日为红，常见节日和纪念日都为青，节气为绿，图例在日历页脚；重要性不按国内/国外区分，情人节、妇女节、母亲节、儿童节、父亲节、教师节、万圣节、感恩节、圣诞节等也属于重要节日。休息日 `休` 按国务院办公厅 2025–2027 年放假安排标注，不包含调休上班日；2027 年之后及法定调休安排需要等官方通知发布后再补数据。
- 页面壳在 `source/calendar/index.md`，样式在 `source/css/calendar.css`；`source/js/calendar-data.js` 的节日名与按周规则参考 `lunar-javascript 1.7.9`（MIT），休息日范围来自国务院办公厅 2025–2027 年通知。

## 2026 圣诞许愿存档

- 页面：`/festivals/christmas/2026/`。旧 `/christmas-2026/` 已彻底删除，不再保留跳转页。入口由 `source/js/site-nav.js` 注册：桌面端在「首页」左边，移动端常显在汉堡按钮左边。点击入口打开该节日和年份的页面；只有 2026 年圣诞节有实体页面，其他年份/节日的地址目前不存在，会得到 404。圣诞页的脚本只在服务端确认“开放中”后才加载，默认加载器开始淡出时，只有字体和初始愿望数据尚未就绪，圣诞页进度层才会铺在它下面并按实际任务显示进度；若此时已经就绪就直接跳过第二层加载器。加载完成立刻退场，不靠固定延时。
- 节日入口：`site-nav.js` 的链接由 `source/js/festival-effect.js` 暴露的 `AlistFestivalRoute.yearFor` 按节日实际日期和生效窗口计算年份，路径分别为 `/festivals/spring/<year>/`、`/festivals/mid-autumn/<year>/`、`/festivals/halloween/<year>/`、`/festivals/christmas/<year>/`。 入口配色对应该节日存档的强调色：春节朱砂 `#a1372e`、中秋金 `#c49a55`、万圣紫 `#6d397f`、圣诞红 `#86282d`，由 `html[data-alist-festival]` 切换 CSS 变量；桌面入口与移动端快速入口同步。修改本机时间最多改变入口显示和链接，不能绕过服务端开放检查。
- 全站二进制加载动画由 `scripts/loader-inject.js` 在构建时把 `source/js/binary-loader.js` 直接内联进页面，不再单独请求外部脚本；这样 QQ 内置浏览器或旧缓存里缺少脚本时不会出现加载动画失效。`binary-loader.js` 仍是源码，改动后重新构建即可。加载器可通过 `window.AlistLoader.hold()` 延迟隐藏，直到页面调用 `release()`；快速通道用这个机制，等访问接口、初始用户数据和字体都就绪后才退场，不再只按固定的 0.9 秒/1.8 秒提前隐藏。`scripts/zz-cache-bust.js` 发现新版本后的 `?v=` 重载会保留原 query/hash，并在重载后清掉版本参数。
- 全站顶部导航恢复横向铺到两侧，不再被居中容器限宽；每个导航入口（包括节日按钮、音乐专栏和音乐开关）共用 36px 高度与中心线，图标换成同一套内联 SVG，移动端九宫格里的两个音乐图标也改成和主题其他图标相同的 1.6rem。除节日按钮外，普通入口在静息状态只用文字/图标，不带背景、边框或毛玻璃；鼠标移上去、键盘聚焦或按下时才浮出液态玻璃背景和细边。音乐专栏处于当前页、或音乐开关启用时，对应图标在没有按钮底的状态下仍保留蓝紫色光晕。节日按钮始终保留玻璃边框，颜色按节日切换；顶部另有独立的常驻节日入口，只保留描边礼盒图标（无可见文字，`aria-label` 为「节日」/ `Festivals`），位于中英切换（「中」）的右侧、音乐专栏图标的左侧；图标是 inline SVG，1.06rem，用 `viewBox="2.2 3.85 19.6 19.6"`、`stroke-width="1.5"` 微调放大，使可见上下边界与旁边的音乐专栏图标上下对齐；移动菜单里显示同款图标和「节日」文字。它和动态节日入口（圣诞节快乐、春节快乐、中秋节快乐、万圣节快乐）同时存在，不合并、不隐藏、不改名；链接 `/festivals/` 与关于页节日专栏相同。
- 节日存档入口：`/festivals/` 是沿用普通博客主题的列表页，按春节、中秋节、万圣节、圣诞节列出四个入口（静态 HTML + `data-i18n-zh/en`，不需要 JS 渲染）。节日页面分别是 `/festivals/spring/`、`/festivals/mid-autumn/`、`/festivals/halloween/`、`/festivals/christmas/`，共用 `source/js/archive-hub.js`、`source/data/festival-archives.json` 和 `source/css/archive.css`，主题覆盖在 `source/css/festivals.css`；标签是普通链接，点击直接进入对应路径，不再使用 `?festival=` 查询参数。春节用朱砂纸色和 `Ma Shan Zheng` 毛笔字，中秋节用深蓝月夜、满月/玉兔/桂花和 `ZCOOL XiaoWei` 宋体，万圣节用紫黑夜色、月亮/蝙蝠和 `ALIST Pixel` 像素字，圣诞节用常青红金、雪景与 `Great Vibes` 手写英文配文楷。标签在桌面为四列、900px 以下为两列，手机端保持两列；春节、中秋节和万圣节目前没有年份卡，显示“筹备中”；关于页链接到 `/festivals/`。
- 年份页面也在各自节日目录下，2026 年圣诞页面是 `/festivals/christmas/2026/`，本地壳是 `source/festivals/christmas/2026/index.md`。以后春节、中秋节和万圣节有年度内容时，可以分别使用 `/festivals/spring/<year>/`、`/festivals/mid-autumn/<year>/`、`/festivals/halloween/<year>/`，再在对应节日的 `years` 里补上 `href`、封面、开放时间和文章。
- 封存封面：`scripts/capture-archive-cover.mjs` 在归档关闭后用 Playwright 打开对应年份页面（这是唯一的本地截图例外：脚本只在自己的浏览器里模拟 `/api/festival-access` 返回 open，公共访问仍需服务端放行），等 `cwLoading=false`、`cwApiReady=true` 且加载器隐藏，再暂停动画、隐藏导航和播放器，截取居中 1200×1000 WebP 替换 `source/img/christmas-<year>-cover.webp`。`.github/workflows/seal-archive-cover.yml` 每年 12 月 31 日 16:05 UTC（北京时间次年 00:05）运行，提交新封面后主动触发 Pages 部署；也可以在 Actions 手动运行并指定年份，未到封存时间测试要勾选 force。
- 页面壳在 `source/festivals/christmas/2026/index.md`；场景由 `source/js/christmas-scene.js` 在 600×600 Canvas 上逐像素绘制，雪傀儡和苦力怕是单独透明精灵层并带呼吸/探头动画。交互、数据与弹窗在 `source/js/christmas-archive.js`；样式在 `source/css/christmas-archive.css` 与共享的 `source/css/custom-pages.css`。雪景球的木座由圆筒形木体和宽木底盘组成，球体嵌入顶部托槽；树轮廓有深色描边，紧挨圣诞树的松树已经移走；雪山从山坡到雪线连续覆盖，不再随机露出岩石孔。
- 发送祝福不需要登录：未登录时自动匿名，登录 GitHub 后可以选择署名或匿名。正文只做 NFKC 归一化、控制字符清理、空白压缩和 120 个 Unicode 字符上限；不再做违禁词、广告或链接关键词拦截，避免正常文字被误判，不合适的祝福由博主或作者删除。可选图片的原图上限 3MB，浏览器压缩到 700KB 内且长边不超过 1280，服务端仍验证 PNG/JPEG/WebP 文件头、真实宽高（≤6000）和字节上限后存入 D1 BLOB，通过 `/api/wishes/:id/image` 读取。
- 每条祝福可选择彩球或礼盒，以及同一套六种颜色：red、gold、cyan、pink、green、ice。彩球颜色默认随机，用户点选后会固定；未手动选色时，提交成功后重新抽一种颜色。树上的彩球槽位由树形轮廓生成 50 个合法内部位置；每个愿望用自己的 id 哈希决定起始槽位，冲突时按到达顺序找下一个空位，已有彩球在刷新或新增愿望时都不会挪动，整颗球也不会落到树外；礼盒仍用 24 个固定雪地位置。超出容量的祝福进入「全部祝福」清单。点开任意一条会显示正文、作者、时间、附图和操作按钮；`?wish=<id>` 可以直接打开某一条详情。分享按钮直接把 `?wish=<id>` 的完整链接写入剪贴板，不调用 Web Share API，手机内置浏览器也只需授权剪贴板或使用文本选择回退。
- 祝福回复：博主登录 GitHub 后可以在任意祝福详情里发布、修改或删除一条回复（最多 120 个 Unicode 字符，前后空白会被整理），回复公开显示在祝福下方并随列表返回；接口只允许 `OWNER_LOGIN` 调用，其他登录用户返回 403，匿名返回 401。D1 的 `reply_text` / `reply_at` 列由 `workers/wishes/migrate-v3.sql` 添加；封存后页面仍可进入只读，评论入口关闭；接口仍保留博主回复能力。
- 删除：博主（`OWNER_LOGIN`）可删任意祝福，登录用户可删自己的，匿名访客用创建时返回的 delete token 删除。token 只存在当前浏览器的 `localStorage`（`alist-wish-delete-tokens-2026`）；清理站点数据后匿名访客会失去自助删除能力。
- 开放时间：2026-12-20 00:00:00 至 2026-12-31 23:59:59（Asia/Shanghai）；到达开放时间之前会被服务端状态门禁拦住；过完封存后页面仍可进入，只是评论功能由服务端关闭（只读）。后台代码在 `workers/wishes/`：`src/index.js` 是路由、GitHub OAuth 与祝福/回复接口，`src/validate.js` 做文字和图片校验，`src/store.js` 访问 D1；`schema.sql` 是新装库结构，`migrate-v2.sql` 给第一版数据库加 `kind`、`color`、`actor_key`、图片列与 delete token 哈希，`migrate-v3.sql` 加回复列。OAuth 允许的返回路径是 `/festivals/christmas/2026/` 和 `/festivals/go/`。后台提供 `GET /api/festival-access`（无参数返回服务器时间和当前开放通道；带 `festival` 与 `year` 返回该年份的 `open/upcoming/sealed/unavailable` 状态）。测试命令：`node --test workers/wishes/test/worker.test.mjs`（13 个用例）。
- 后台实际部署是 Cloudflare Pages 项目 `alist-wishes-pages`（`workers/wishes/pages/`），因为 `*.workers.dev` 在中国大陆网络经常无法解析或连接；不要让访客直接依赖 `workers.dev`。构建时 `scripts/wish-config.js` 把后台地址写入 `<meta name="alist-wish-api">`，默认取 `_config.yml` 的 `wish_archive.api_base`，本地或分支构建可用环境变量 `ALIST_WISH_API` 覆盖。
- 页面本体始终是 GitHub Pages 上的静态文件，但圣诞页先调用 Cloudflare 的 `/api/festival-access` 确认状态，确认 open 后才动态加载 `christmas-scene.js` 和 `christmas-archive.js`。Cloudflare 不可用时页面显示无法确认状态的门禁，不会加载许愿界面；封存后的只读存档在接口可用时仍可正常进入；快速通道不显示表单。页面仍保留 6 秒 / 12 秒的 AbortController 超时，超时只得到安全提示。
- 快速通道：`/festivals/go/` 是万能入口页面。它从 `/api/festival-access` 取服务器时间和当前开放通道；当前是 2026 圣诞通道时直接显示只写祝福的表单，否则提示未开放并给出“查看往年节日祝福卡片”入口。它不加载博客导航、页脚、星云背景、节日特效、音乐播放器或圣诞场景，只保留正文、图片、匿名/GitHub 登录；颜色和彩球/礼盒收在「高级选项」里。右上角有亮/暗模式切换（读写 `Fluid_Color_Scheme` 和 `data-user-color-scheme`，背景和卡片一起换配色），顶部 `ALIST` 是返回博客首页的链接；整页卡片、输入框和按钮都是半透明节日的液态玻璃（`backdrop-filter` + 彩色半透明底，例如圣诞就是半透明红，不是灰玻璃加边缘光晕，也没有不透明深色底）；`--fq-accent-rgb` 用节日原色（春节红、中秋金、万圣紫、圣诞红），边框、控件和玻璃底色同步变化（`data-fq-festival`），共用同一张深色/亮色星夜底；快速通道右上角的中英和亮暗切换按钮保持中性细边，不使用节日强调色；打开时仍使用全站二进制加载动画，页面入口先 `AlistLoader.hold(20000)`，访问接口和初始用户数据渲染完、字体就绪后才 `release()`，加载动画不会提前退场；成功后会给出进入完整页面及查看刚写祝福的跳转；登录 OAuth 返回地址也允许 `/festivals/go/`。
- 圣诞歌只在存档页通过 `<html data-alist-music-playlist="christmas" data-alist-music-auto="true">` 默认启用；每次进入页面都会重新打开播放器并尝试播放，之前点过关闭也不会记住。其他页面仍然默认关闭。浏览器拦截有声自动播放时，首次用户手势后会补播；在这个页面点顶部 `♪` 仍可手动关闭并收起播放器。
- 新闻区是两列四张卡片，图片和活动信息来自官方页面：Minecraft 新年特卖 2026、Snowball Showdown、Epic Games 假日特卖购物指南、Steam 冬季特卖 2026。图片在 `source/img/christmas-news/`。区块整体在许愿册之后、2026 存档说明之前。

## Open Graph

`scripts/og-fallback.js` 在 `after_render:html` 阶段为所有生成的页面补 `og:title`、`og:description`、`og:image`（以及 `og:image:alt`、`twitter:card`、`twitter:image`）。已有标签不重复生成；缺图时用 `_config.yml` 的 `og_default_image`（默认 `/img/og-default.webp`），页面自己的 `og_img` front matter 仍优先。以后新增页面无需手动补标签。
