const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
const [w, h, tag, mode] = [
  +process.argv[2] || 1100,
  +process.argv[3] || 760,
  process.argv[4] || "approach",
  process.argv[5],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const err = [];
  p.on("pageerror", (e) => err.push(e.message));
  p.setDefaultTimeout(9000);
  await p.goto(PAGE);
  const ev = (s) => p.evaluate(s),
    c = async (...k) => {
      for (const x of k) await p.click("#" + x);
    },
    W = (m) => p.waitForTimeout(m),
    until = (q, t = 240000) => p.waitForFunction(q, null, { timeout: t, polling: 30 });
  const info = async (n) => {
    console.log(
      tag,
      n,
      await p.textContent("#next"),
      JSON.stringify(
        await ev(() => {
          const q = ils();
          return [
            Math.round(q.al),
            Math.round(q.c),
            +q.gs.toFixed(2),
            Math.round(alt()),
            Math.round(a.v),
            +a.pitch.toFixed(1),
            Math.round(a.vs),
            s.flaps,
            a.crash,
          ];
        }),
      ),
    );
    await p.screenshot({ path: `${tag}_${n}.png` });
  };
  try {
    if (mode === "auto") {
      await p.selectOption("#phase", "5");
      await W(400);
      await c("act");
      await W(500);
      const kb = await p.locator("#khdg").boundingBox();
      await p.mouse.move(kb.x + kb.width * 0.2, kb.y + kb.height / 2);
      await p.mouse.down();
      await until("a.sHdg<=271");
      await p.mouse.up();
      await info("hdg");
      await ev("a.sHdg=270");
      const ka = await p.locator("#kalt").boundingBox();
      for (let i = 0; i < 4; i++) await p.mouse.click(ka.x + 5, ka.y + ka.height / 2);
      await c("appr");
      await info("appr");
      await until("a.v<228");
      await ev("flapL.set(1)");
      await W(700);
      await c("arm");
      await W(700);
      await c("ab2");
      await W(300);
      await until("a.locC");
      await info("loc");
      await until("a.v<198");
      await ev("flapL.set(2)");
      await until("a.gsC");
      await info("gs");
      await W(500);
      await c("gear");
      await until("a.v<183");
      await ev("flapL.set(3)");
      await until("a.v<175");
      await ev("flapL.set(4)");
      await until('cur().id==="twr"');
      await W(900);
      await info("twr");
      await c("act");
      await W(300);
      await c("act");
      await until("a.y<300");
      await info("fin");
    } else {
      await p.selectOption("#phase", "6");
      await W(300);
      await c("act", "act");
      await W(400);
      await info("start");
      const pb = await p.locator("#pad").boundingBox();
      await p.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2);
      check("moving the stick disconnects the autopilot", !(await ev("a.ap")));
      // human-like: 5 Hz corrections from the flight director idea, via the same stick input
      await ev(() => {
        window.bot = setInterval(() => {
          const q = ils(),
            vms = a.v * 0.514;
          if (a.landed || a.crash) {
            a.sx = a.sy = 0;
            return;
          }
          const wantH = 244 - clamp((q.c * 3) / vms, -12, 12),
            wb = clamp(dif(wantH, a.h) * 2, -15, 15);
          a.sx = clamp((wb - a.bank) * 0.06, -0.6, 0.6);
          const path = a.pitch - aoa(),
            wp = a.y < 11 ? -0.6 - a.y * 0.15 : -3 + clamp((q.gh - a.y) * 0.05, -1.5, 1.5);
          a.sy = clamp((wp - path) * 0.45, -0.7, 0.7);
          if (a.y < 8 && a.lev > 0) setLev(0);
        }, 200);
      });
      await until("a.y<60");
      await info("short");
    }
    await until("a.y<12");
    await info("flare");
    await until("a.landed||a.crash");
    await info("td");
    {
      const q = await ev("({landed:a.landed,crash:a.crash,c:ils().c,score:a.score,msg})");
      check(
        (mode === "auto" ? "autopilot" : "hand-flown") + " approach lands within 10 m of the centreline",
        q.landed && !q.crash && Math.abs(q.c) < 10,
        q,
      );
      if (mode === "auto") check("it counts as an autoland", /autoland/.test(q.score), q.score);
    }
    if (mode === "auto") {
      const tb = await p.locator("#tl").boundingBox();
      await p.mouse.move(tb.x + tb.width / 2, tb.y + 40);
      await p.mouse.down();
      await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height - 18, { steps: 6 });
      await p.mouse.up();
      check("the thrust levers drag into reverse", (await ev("thr()")) === "REV");
    } else {
      await ev("setLev(-.22)");
      await ev("brake.on=true");
    }
    await p.screenshot({ path: tag + "_end.png" });
  } catch (e) {
    check("the script got to the end", false, e.message.slice(0, 300));
    await info("fail");
  }
  noErrors(err);
  await b.close();
})();
