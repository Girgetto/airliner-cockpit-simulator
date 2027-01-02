const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  {
    const m = await p.evaluate(() =>
      [...STEPS, ...GA]
        .filter((x) => x.radio)
        .flatMap((x) => x.radio.slice(2))
        .filter((q) => q && !REC[q]),
    );
    check("every radio line is recorded", !m.length, m);
  }
  await p.selectOption("#phase", "3");
  await p.selectOption("#fast", process.argv[2] || "0");
  await p.selectOption("#wx", process.argv[3] || "day");
  const r = await p.evaluate(() => {
    window.kk = 0;
    window.at = {};
    const log = [];
    let real = 0,
      lx = a.x,
      lz = a.z,
      jump = 0,
      mw = 0;
    const D = 0.02;
    const step1 = () => {
      /* in a crosswind the takeoff run needs the pedals */
      if (wx.cross) a.pd = a.y || a.landed ? 0 : clamp(dif(-(a.x + 500) * 0.3, a.h) * 0.4, -1, 1);
      advance(D);
      const m = Math.hypot(a.x - lx, a.z - lz);
      jump = Math.max(jump, m);
      lx = a.x;
      lz = a.z;
      mw = Math.max(mw, wf);
      real += D;
      if (++window.kk % 4 === 0) draw();
    };
    const W = (sec) => {
        const e = real + sec;
        while (real < e && !a.crash) step1();
      },
      U = (c, m = 4000) => {
        const e = real + m;
        while (!c() && !a.crash && real < e) step1();
        draw();
      };
    const L = (n) => {
      at[n.split(",")[0].split(" wp")[0]] = { id: cur() && cur().id, alt: alt(), v: a.v, c: ils().c };
      log.push(
        [
          n,
          Math.round(real),
          step + 1,
          Math.round(alt()),
          Math.round(a.v),
          Math.round(a.h),
          Math.round(ils().al / 185.2) / 10,
          Math.round(ils().c),
        ].join(" "),
      );
    };
    W(2);
    act();
    W(2);
    act();
    W(2);
    setLev(1);
    U(() => a.v > 141);
    a.sy = 1;
    U(() => a.pitch > 13);
    a.sy = 0;
    U(() => a.y > 75);
    L("airborne");
    const air = real;
    W(1);
    a.gear = false;
    draw();
    W(2);
    $("ap").click();
    U(() => alt() > 3550);
    setLev(0.7);
    draw();
    W(2);
    act();
    L("departure");
    U(() => a.v >= 197);
    W(2);
    flapL.set(0);
    draw();
    L("flaps0 " + cur().id);
    W(3);
    act();
    W(3);
    act();
    W(2);
    a.sAlt = 29000;
    draw();
    L("climb " + cur().id);
    U(() => cur().radio);
    L("top of climb");
    W(2);
    act();
    U(() => cur().radio);
    L("top of descent wp " + a.wp);
    W(2);
    act();
    W(3);
    a.sAlt = 4000;
    draw();
    L(cur().id);
    U(() => cur().id === "app");
    L("call app, flight time " + Math.round(a.ft / 60));
    W(2);
    act();
    W(4);
    a.sHdg = 270;
    draw();
    W(3);
    a.sAlt = 2000;
    draw();
    W(2);
    $("appr").onclick();
    U(() => a.v < 228);
    flapL.set(1);
    draw();
    W(2);
    s.arm = true;
    draw();
    W(2);
    s.ab = 2;
    draw();
    L("approach set");
    U(() => a.locC);
    L("LOC");
    U(() => a.v < 198);
    flapL.set(2);
    U(() => a.gsC);
    L("G/S");
    W(2);
    a.gear = true;
    draw();
    U(() => a.v < 183);
    flapL.set(3);
    U(() => a.v < 175);
    flapL.set(4);
    draw();
    W(2);
    act();
    W(3);
    act();
    L("cleared " + cur().id);
    U(() => a.landed);
    L("landed");
    log.push(
      "air " +
        Math.round(real - air) +
        " s real; biggest move per 0.02 s: " +
        jump.toFixed(0) +
        " m, max warp " +
        mw.toFixed(0) +
        "; fuel " +
        Math.round(t.fob) +
        "; " +
        (a.crash ? msg : a.score),
    );
    setLev(-0.22);
    U(() => a.v < 29);
    setLev(0);
    draw();
    log.push(cur().id);
    return log;
  });
  console.log(r.join("\n"));

  const f = await p.evaluate(
      "({at,crash:a.crash,landed:a.landed,id:cur()&&cur().id,score:a.score,msg,fob:t.fob})",
    ),
    q = f.at;
  check("cruise at FL290", Math.abs(q["top of descent"]?.alt - 29000) < 150, q["top of descent"]);
  check(
    "level at 4,000 ft to call Approach",
    q["call app"]?.id === "app" && Math.abs(q["call app"].alt - 4000) < 150,
    q["call app"],
  );
  check("cleared to land", q["cleared land"]?.id === "land", q);
  check("landed without a crash", f.landed && !f.crash, f.msg);
  check(
    "autoland scores 90 or more",
    /autoland/.test(f.score) && +f.score.match(/Score (\d+)/)[1] >= 90,
    f.score,
  );
  check("slows down and is told to vacate", f.id === "vacreq", f.id);
  check("fuel left is between 3 and 7.4 t", f.fob > 3000 && f.fob < 7400, f.fob);
  noErrors(e);
  await b.close();
})();
