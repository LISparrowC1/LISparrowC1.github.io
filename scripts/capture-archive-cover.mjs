// Hexo evaluates every file in scripts/ as a plugin. Only the standalone job captures covers.
if (typeof hexo === "undefined") {
  await captureCover();
}

async function captureCover() {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { chromium } = await import("playwright-core");

  const argv = process.argv.slice(2);
  const argValue = (name) => {
    const index = argv.indexOf(name);
    return index >= 0 ? argv[index + 1] : "";
  };
  const root = process.cwd();
  const data = JSON.parse(fs.readFileSync(path.join(root, "source/data/festival-archives.json"), "utf8"));
  const yearArg = process.env.ARCHIVE_YEAR || argValue("--year");
  const force = /^(1|true)$/i.test(process.env.ARCHIVE_FORCE || "") || argv.includes("--force");
  const site = (process.env.SITE_ORIGIN || "https://lisparrowc1.github.io").replace(/\/+$/, "");
  const allYears = [];
  for (const festival of data.festivals || []) {
    for (const year of festival.years || []) {
      if (year.href && year.cover && year.openUntil) allYears.push({ ...year, festival: festival.id });
    }
  }
  let target = null;
  if (yearArg) {
    target = allYears.find((year) => String(year.year) === String(yearArg)) || null;
  } else {
    const sealed = allYears
      .filter((year) => Date.parse(year.openUntil) <= Date.now())
      .sort((a, b) => Date.parse(b.openUntil) - Date.parse(a.openUntil));
    target = sealed[0] || null;
  }
  if (!target) {
    console.log("No sealed archive year with a cover found; nothing to capture.");
    process.exit(0);
  }
  if (!force && Date.now() <= Date.parse(target.openUntil)) {
    console.log(`${target.year} is still open until ${target.openUntil}; nothing to capture.`);
    process.exit(0);
  }
  const coverPath = path.join(root, "source", target.cover.replace(/^\/+/, ""));
  const pageUrl = site + (target.href.startsWith("/") ? target.href : "/" + target.href);
  const outputArg = argValue("--out");
  const outputPath = outputArg ? path.resolve(outputArg) : coverPath;

  const launchOptions = { headless: true, args: ["--no-sandbox"] };
  if (process.env.CAPTURE_CHANNEL) launchOptions.channel = process.env.CAPTURE_CHANNEL;
  const browser = await chromium.launch(launchOptions);
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => console.error("page error:", error.message));
    // The scheduled capture runs after a year is sealed. Only this local
    // screenshot browser is allowed to open the sealed page, so it answers the
    // access check itself. Public visitors always get the server's real state.
    await page.route("**/api/festival-access*", async (route) => {
      await route.fulfill({
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*"
        },
        body: JSON.stringify({
          now: new Date().toISOString(),
          festival: target.festival,
          year: target.year,
          implemented: true,
          state: "open",
          opensAt: target.openFrom || null,
          closesAt: target.openUntil || null,
          interfacePath: target.href,
          quickPath: "/festivals/go/",
          archivesPath: "/festivals/"
        })
      });
    });
    await page.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(
      () => {
        const rootNode = document.getElementById("christmas-2026");
        const loader = document.getElementById("cw-loader");
        return Boolean(
          rootNode &&
          rootNode.dataset.cwLoading === "false" &&
          rootNode.dataset.cwApiReady === "true" &&
          (!loader || loader.hidden)
        );
      },
      null,
      { timeout: 45000 }
    );
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });
    await page.evaluate(() => {
      document.getElementById("alist-loader")?.remove();
      document.getElementById("alist-music")?.style.setProperty("display", "none", "important");
      window.scrollTo(0, 0);
    });
    await page.addStyleTag({
      content:
        "#navbar{display:none!important}" +
        "*,*::before,*::after{animation-play-state:paused!important;transition:none!important}" +
        "html{scroll-behavior:auto!important}"
    });
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    );
    const png = await page.screenshot({
      type: "png",
      clip: { x: 120, y: 0, width: 1200, height: 1000 }
    });
    const encoded = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = "data:image/png;base64," + base64;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1000;
      canvas.getContext("2d").drawImage(image, 0, 0);
      return canvas.toDataURL("image/webp", 0.92).split(",")[1];
    }, png.toString("base64"));
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, Buffer.from(encoded, "base64"));
    console.log(`Captured sealed ${target.year} cover from ${pageUrl} -> ${outputPath}`);
  } finally {
    await browser.close();
  }
}
