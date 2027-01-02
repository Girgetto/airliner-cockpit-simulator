const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
const ph = process.argv[2] || "7";
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  const ev = (q) => p.evaluate(q),
    W = (m) => p.waitForTimeout(m);
  const shot = (n) => p.screenshot({ path: "g_" + n + ".png" });
  const next = async (n, x) => {
    const q = (await p.textContent("#next")).slice(0, 230);
    console.log(n, q);
    if (x) check("step " + n, x.test(q), q);
  };
  await p.selectOption("#phase", "7");
  await W(400);
  await next(0, /Runway vacated/);
  await shot(0);
  await p.click("#act");
  await W(300);
  await p.click("#act");
  await W(300);
  await next("a", /flaps lever back to 0/);
  await ev("flapL.set(0)");
  await next("b", /STROBE and LAND/);
  await ev('press("strobe");press("land")');
  await next("c", /APU START/);
  await ev('press("apum");press("apus")');
  await next("d", /stand 24/);
  await ev(() => {
    window.bot = setInterval(() => {
      const q = ils(),
        s1 = -q.al,
        R = INS[0];
      let bi = 0,
        bd = 1e9;
      for (let i = 0; i < R.length - 1; i++) {
        const D = segD(R[i], R[i + 1], s1, q.c);
        if (D < bd) {
          bd = D;
          bi = i;
        }
      }
      let L = 9 + a.v * 0.5,
        P = [s1, q.c],
        T = R[R.length - 1];
      for (let k = bi + 1; k < R.length; k++) {
        const l = Math.hypot(R[k][0] - P[0], R[k][1] - P[1]);
        if (l >= L) {
          T = [P[0] + ((R[k][0] - P[0]) * L) / l, P[1] + ((R[k][1] - P[1]) * L) / l];
          break;
        }
        L -= l;
        P = R[k];
      }
      const g = toGate();
      if (g < 14) T = [GS, GC - 30];
      const w = L32(...T),
        hd = Math.atan2(w[0] - a.x, w[1] - a.z) / rad,
        er = dif(hd, a.h);
      keyH.ArrowRight = keyH.ArrowLeft = 0;
      a.sx = clamp(er / 22, -1, 1);
      const near =
          Math.abs(er) > 6 ||
          R.slice(bi, bi + 14).some((p, i) => i && Math.hypot(p[0] - s1, p[1] - q.c) < 70 && i > 1)
            ? 10
            : 20,
        vt = Math.min(near, Math.max(0, (g - 0.8) * 0.35));
      if (g < 1.2) {
        setLev(0);
        brake.on = true;
      } else {
        brake.on = a.v > vt + 2;
        setLev(a.v < vt - 1 ? 0.2 : 0);
      }
    }, 50);
  });
  let n = 0;
  const seen = new Set();
  for (let t = 0; t < 2400; t++) {
    await W(100);
    const q = await ev(
      "[Math.round(toGate()),a.v,a.crash,step-ix.tin,msg,Math.round(-ils().al),Math.round(ils().c)]",
    );
    if (q[4] && !seen.has(q[4])) {
      seen.add(q[4]);
      console.log(q.join(" | "));
    }
    for (const m of [1040, 900, 700, 480, 330, 160, 60, 20, 5])
      if (q[0] <= m && !seen.has(m)) {
        seen.add(m);
        await shot(m);
      }
    if (q[2] || q[3] > 0) {
      break;
    }
  }
  check(
    "taxies to the stand without a crash",
    !(await ev("a.crash")) && (await ev("step")) > (await ev("ix.tin")),
    await ev("[msg,toGate()]"),
  );
  await ev("clearInterval(bot);brake.on=false;a.sx=0;setLev(0)");
  await W(300);
  await shot("stop");
  await next("e", /set the parking brake/);
  await ev('press("park")');
  await next("f", /ENG MASTER switches OFF/);
  await p.waitForFunction("apuOk()", null, { timeout: 20000 });
  await ev('press("m1");press("m2")');
  await next("g", /SEAT BELTS and BEACON off/);
  await ev('press("belt");press("beacon")');
  await W(6000);
  await next("h", /^Flight complete/);
  await shot("end");
  noErrors(e);
  await b.close();
})();
