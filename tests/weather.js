// Night, fog and crosswind: the radio, the view and how the aircraft flies
const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 760 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  const missing = await p.evaluate(() =>
    Object.values(CONDITIONS)
      .flatMap((c) => [...STEPS, ...GA].map((x) => x.radio && radioLine(x.radio[3], c.air)))
      .filter((q) => q && !REC[q]),
  );
  check("every radio line is recorded in all conditions", !missing.length, missing);
  await p.selectOption("#phase", "4.5");
  await p.selectOption("#wx", "fog");
  await p.click("#act");
  const log = await p.textContent("#radio");
  check("the ATIS says there is fog", /Visibility 600 metres, fog/.test(log) && !/CAVOK/.test(log), log);
  const fits = await p.evaluate(() => $("tools").scrollWidth <= $("tools").clientWidth);
  check("the top bar fits in 1100 px", fits);

  /* average brightness of the view, and contrast of the far half of the runway */
  const look = async (c) => {
    await p.selectOption("#phase", "3");
    await p.selectOption("#wx", c);
    return p.evaluate(() => {
      render();
      const px = (x, y, w, h) => {
        const q = g.getImageData(x * cv.width, y * cv.height, w * cv.width, h * cv.height).data;
        const v = [];
        for (let i = 0; i < q.length; i += 4) v.push((q[i] + q[i + 1] + q[i + 2]) / 3);
        return v;
      };
      const all = px(0, 0, 1, 1),
        sky = px(0.2, 0.1, 0.25, 0.38);
      return {
        mean: all.reduce((m, v) => m + v) / all.length,
        spread: Math.max(...sky) - Math.min(...sky),
      };
    });
  };
  const day = await look("day"),
    night = await look("night"),
    fog = await look("fog");
  check("the night is dark", night.mean < day.mean * 0.4, [day.mean, night.mean]);
  check("fog hides the mountains and the sky", fog.spread < day.spread * 0.5, [day.spread, fog.spread]);
  for (const c of ["night", "fog", "wind"]) {
    await look(c);
    await p.waitForTimeout(200);
    await p.screenshot({ path: `weather_${c}.png` });
  }

  /* runs the game until cond() is true. The checks fly with the same controls the player has */
  await p.evaluate(() => {
    window.start = (phase, c) => {
      $("phase").value = phase;
      startPhase();
      setConditions(c);
      a.frz = false;
    };
    window.fly = (cond, max) => {
      for (let i = 0; i < max * 50 && !a.crash && !cond(); i++) tick(0.02);
    };
  });
  const auto = await p.evaluate(() => {
    start("6", "wind");
    step = ix.land;
    fly(() => a.y < 60, 200);
    const crab = dif(a.h, R32.h);
    fly(() => a.landed, 60);
    return { crab, landed: a.landed, off: ils().c, nose: dif(a.h, R32.h), score: a.score };
  });
  check("the approach is flown with the nose into the wind", auto.crab > 6 && auto.crab < 11, auto);
  check(
    "autoland straightens the nose and lands on the centreline",
    auto.landed && Math.abs(auto.off) < 6 && Math.abs(auto.nose) < 2,
    auto,
  );
  const takeoff = (pedals) =>
    p.evaluate((pedals) => {
      start("3", "wind");
      step = ix.to;
      setLev(1);
      fly(() => {
        a.pd = pedals ? clamp(dif(-(a.x + 500) * 0.3, a.h) * 0.4, -1, 1) : 0;
        a.sy = a.v > 141 && a.pitch < 12 ? 0.8 : 0;
        return a.y > 100;
      }, 80);
      return { crash: a.crash, y: a.y, msg };
    }, pedals);
  const held = await takeoff(true),
    loose = await takeoff(false);
  check("with the pedals the takeoff stays on the runway", !held.crash && held.y > 100, held);
  check("without them the wind takes it off the runway", loose.crash && /ran off/.test(loose.msg), loose);
  const calm = await p.evaluate(() => {
    start("3", "day");
    return [windPush(), windAngle(0, 70)].flat().map((v) => v === 0);
  });
  check("a clear day has no crosswind", calm.every(Boolean), calm);
  noErrors(e);
  await b.close();
})();
