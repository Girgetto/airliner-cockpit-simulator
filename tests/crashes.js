const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  const ev = (q) => p.evaluate(q);
  const r = async (n, q, x) => {
    await p.selectOption("#phase", "7");
    const m = await ev(q);
    check(n, x.test(m), m);
  };
  await r(
    "no clearance",
    () => {
      for (let i = 0; i < 4000 && !a.crash; i++) {
        a.lev = 0.2;
        tick(0.02);
      }
      return msg;
    },
    /without clearance/,
  );
  await r(
    "next stand",
    () => {
      step = ix.tin;
      [a.x, a.z] = L32(2695, -600);
      a.h = RH - 90;
      for (let i = 0; i < 4000 && !a.crash; i++) {
        a.lev = 0.1;
        tick(0.02);
      }
      return msg;
    },
    /parked at the next stand/,
  );
  await r(
    "wall",
    () => {
      step = ix.tin;
      [a.x, a.z] = L32(2640, -650);
      a.h = RH - 90;
      for (let i = 0; i < 4000 && !a.crash; i++) {
        a.lev = 0.1;
        tick(0.02);
      }
      return msg;
    },
    /hit the terminal/,
  );
  await r(
    "grass",
    () => {
      step = ix.tin;
      [a.x, a.z] = L32(2200, -192);
      a.h = RH + 40;
      for (let i = 0; i < 4000 && !a.crash; i++) {
        a.lev = 0.2;
        tick(0.02);
      }
      return msg;
    },
    /stuck in the grass/,
  );
  await r(
    "masters early",
    () => {
      step = ix.tin + 2;
      press("m1");
      return msg + " m1=" + s.m1;
    },
    /APU AVAIL.*m1=true/,
  );
  await r(
    "engines off",
    () => {
      step = ix.tin + 2;
      s.apum = s.apus = true;
      t.apu = 100;
      press("m1");
      press("m2");
      for (let i = 0; i < 1500; i++) tick(0.02);
      draw();
      return [power(), cur().txt, E(1).N1, $("go").textContent].join(" | ");
    },
    /^true \| Engines stopped.* \| 0 \| Overhead → SEAT BELTS$/,
  );
  await p.keyboard.press("c");
  await p.waitForTimeout(400);
  await p.locator("#tab").screenshot({ path: "z1.png" });
  await p.keyboard.press("c");
  await p.setViewportSize({ width: 390, height: 800 });
  await p.selectOption("#phase", "7");
  await p.waitForTimeout(400);
  noErrors(e);
  await b.close();
})();
