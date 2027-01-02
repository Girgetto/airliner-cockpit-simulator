// Failures in the air: no fuel, no electricity, no IRs, flap overspeed
const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  await p.evaluate(() => {
    window.start = (phase) => {
      $("phase").value = phase;
      startPhase();
      a.frz = false;
    };
    window.fly = (seconds, each) => {
      for (let i = 0; i < seconds * 50 && !a.crash; i++) {
        if (each) each();
        tick(0.02);
      }
      draw();
    };
    window.set = (on, ...keys) => keys.forEach((k) => (s[k] = on));
    // holds a nose attitude by hand, wings level
    window.hold = (path) => () => {
      a.sy = clamp((path - (a.pitch - aoa())) * 0.5, -1, 1);
      a.bank *= 0.99;
    };
    window.names = () => alerts().map((q) => q[0]);
    window.now = () => ({
      names: names(),
      ap: a.ap,
      athr: a.athr,
      e1: t.e1,
      e2: t.e2,
      v: Math.round(a.v),
      alt: Math.round(alt()),
      power: power(),
      crash: a.crash,
      jam: t.jam,
      text: $("next").textContent,
    });
  });
  const ev = (q) => p.evaluate(q);
  let r;

  r = await ev(() =>
    ["4", "4.5", "5", "6"].map((phase) => {
      start(phase);
      const seen = new Set();
      fly(60, () => names().forEach((n) => seen.add(n)));
      return [phase, ...seen].join(" ");
    }),
  );
  check("a normal flight shows no failures", r.join() === "4,4.5,5,6", r);

  r = await ev(() => {
    start("4.5");
    set(false, ...fuel);
    fly(3);
    const early = now();
    fly(30);
    return { early, late: now() };
  });
  check("pumps off in cruise: a warning first", /PUMPS LO PR/.test(r.early.names) && r.early.e1 === 100, r);
  check("pumps off in cruise: both engines stop", r.late.names.includes("ALL ENGINES FAIL"), r.late);
  check("without engines or APU the autopilot is lost", !r.late.ap && !r.late.athr, r.late);

  r = await ev(() => {
    fly(60, hold(-3.3));
    const glide = now();
    set(true, ...fuel);
    s.mode = true;
    fly(25, hold(-3.3));
    s.mode = false;
    ap();
    $("athr").onclick();
    fly(20);
    return { glide, back: now() };
  });
  check("it glides at a steady speed", r.glide.v > 190 && r.glide.v < 320 && r.glide.alt > 24000, r.glide);
  check(
    "fuel and ignition bring back both engines and the autopilot",
    r.back.e1 === 100 && r.back.e2 === 100 && r.back.ap && !r.back.names.length,
    r.back,
  );

  r = await ev(() => {
    start("4.5");
    set(false, "f1", "f2");
    fly(30);
    const centre = now();
    set(false, "c1", "c2");
    fly(200);
    return { centre, one: now() };
  });
  check("the centre pumps alone feed engine 1", r.centre.e1 === 100 && !r.centre.names.length, r.centre);
  check(
    "one engine: the autopilot stays and the aircraft is slower",
    r.one.e1 === 0 && r.one.e2 === 100 && r.one.ap && r.one.v < 255 && r.one.v > 180,
    r.one,
  );

  r = await ev(() => {
    start("4.5");
    t.fob = 0;
    fly(30);
    return now();
  });
  check("an empty tank stops both engines", r.e1 === 0 && r.e2 === 0 && /No fuel left/.test(r.text), r);

  r = await ev(() => {
    start("4.5");
    set(false, "gen1", "gen2");
    fly(2);
    const bat = now();
    ap();
    const again = now();
    fly(620, hold(0));
    const dark = now();
    press("gen1");
    fly(70, hold(0));
    ap();
    $("athr").onclick();
    fly(5);
    return { bat, again, dark, back: now() };
  });
  check("generators off: autopilot and autothrust are lost", !r.bat.ap && !r.bat.athr && r.bat.power, r.bat);
  check("the batteries do not run the autopilot", !r.again.ap && /needs a generator/.test(r.again.text), r);
  check("the batteries run out after ten minutes", !r.dark.power && !r.dark.crash, r.dark);
  check("a generator brings everything back", r.back.ap && r.back.athr && !r.back.names.length, r.back);

  r = await ev(() => {
    start("4.5");
    set(false, "ir2", "ir3");
    fly(5);
    const one = now();
    set(false, "ir1");
    fly(2);
    const none = now();
    set(true, ...irs);
    fly(55, hold(0));
    ap();
    return { one, none, back: now() };
  });
  check("one IR is enough in the air", r.one.ap && !r.one.names.length, r.one);
  check("no IR: the autopilot is lost", !r.none.ap && r.none.names.includes("NAV IR FAULT"), r.none);
  check("the IRs align again", r.back.ap && !r.back.names.length, r.back);

  r = await ev(() => {
    start("6");
    a.sAlt = 4000;
    a.appr = a.locC = a.gsC = false;
    a.sSpd = 340;
    fly(24);
    const warned = now();
    fly(60);
    const jam = now();
    flapL.set(0);
    fly(30);
    return { warned, jam, fl: a.fl };
  });
  check("FULL flaps too fast: a warning first", /OVERSPEED/.test(r.warned.names) && !r.warned.jam, r.warned);
  check("then the flaps jam and no longer move", r.jam.jam && r.fl === 4, r);

  for (const [name, setup] of [
    ["flaps jammed at 1", "t.jam=true;s.flaps=4;a.fl=1;a.v=185"],
    ["one engine", "s.m1=false"],
  ]) {
    await ev(`start("6");${setup}`);
    r = await ev(() => {
      fly(200, () => a.landed && setLev(-0.22));
      return { ...now(), landed: a.landed, score: a.score };
    });
    check("autoland with " + name, r.landed && !r.crash && r.v < 5, r);
  }

  r = await ev(() => {
    start("4.5");
    act();
    speed = 32;
    for (let i = 0; i < 400; i++) advance(0.02);
    const fast = wf;
    set(false, "gen1", "gen2");
    advance(0.02);
    const slow = wf;
    speed = 0;
    return { fast, slow };
  });
  check("a failure brings time back to normal speed", r.fast > 20 && r.slow === 1, r);

  r = await ev(() => {
    start("4.5");
    setView("main");
    set(false, ...fuel);
    fly(3);
    a.frz = true;
    draw();
    return now();
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: "emergency.png" });
  await ev(() => {
    a.frz = false;
    fly(30);
    a.frz = true;
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: "emergency2.png" });
  noErrors(e);
  await b.close();
})();
