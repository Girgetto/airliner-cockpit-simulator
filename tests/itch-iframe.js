const { PAGE, FILE, check, noErrors } = require("./setup");
const { chromium } = require("playwright"),
  http = require("http"),
  fs = require("fs");
http
  .createServer((q, r) => {
    if (q.url === "/game") return (r.setHeader("content-type", "text/html"), r.end(fs.readFileSync(FILE)));
    r.setHeader("content-type", "text/html");
    r.end(
      '<body style="height:3000px"><iframe id=f src="/game" width=1100 height=760 sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="autoplay; fullscreen"></iframe>',
    );
  })
  .listen(8123, async () => {
    const b = await chromium.launch(),
      p = await b.newPage({ viewport: { width: 1280, height: 900 } }),
      e = [];
    p.on("pageerror", (x) => e.push(x.message));
    await p.goto("http://localhost:8123/");
    const f = p.frame({ url: /game/ });
    await f.selectOption("#phase", "2");
    await f.click("#voice");
    await f.click("#view");
    await p.keyboard.press("Enter");
    await p.keyboard.press("p");
    await p.keyboard.press("PageUp");
    await p.keyboard.press("PageUp");
    await p.keyboard.press("PageUp");
    await p.waitForTimeout(1500);
    const q = await f.evaluate("[a.v,a.lev,cur().id,AC.state]"),
      y = await p.evaluate("scrollY");
    check("the aircraft taxies with the keyboard", q[0] > 0 && q[1] > 0 && q[2] === "taxi", q);
    check("sound is running", q[3] === "running", q[3]);
    check("the page around the game does not scroll", y === 0, y);
    noErrors(e);
    await p.screenshot({ path: "itch.png" });
    process.exit();
  });
