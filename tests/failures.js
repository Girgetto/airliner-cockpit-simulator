const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  const ev = (q, x) => p.evaluate(q, x),
    run = async (n, setup, cond) => {
      await p.selectOption("#phase", "6");
      await p.click("#act");
      await p.click("#act");
      await ev(setup);
      const r = await ev((cond) => {
        const done = new Function("return " + cond);
        let i = 0;
        while (!a.crash && !done() && i++ < 20000) tick(0.02);
        draw();
        return [i, a.crash, msg, Math.round(alt()), Math.round(a.v), a.score];
      }, cond);
      console.log(n, JSON.stringify(r));
      return {
        crash: r[1],
        msg: r[2],
        alt: r[3],
        v: r[4],
        score: r[5],
        pts: +(/Score (\d+)/.exec(r[5]) || [])[1],
      };
    };
  let r;
  r = await run("autoland", "0", "a.landed");
  check("autoland scores 90 or more", !r.crash && r.pts >= 90, r);
  r = await run("gear up", "a.gear=false;a.gp=0", "a.landed");
  check("landing with the gear up is a crash", r.crash && /gear/.test(r.msg), r);
  r = await run("no flare", "a.ap=false", "a.landed");
  check("landing without a flare is survivable but scores under 80", !r.crash && r.pts < 80, r);
  r = await run("go-around", "for(let i=0;i<2500;i++)tick(.02);setLev(1)", "alt()>2800");
  check("go-around climbs away", !r.crash && /^Go-around/.test(r.msg) && r.alt > 2700, r);
  r = await run("ga pitch", "for(let i=0;i<2500;i++)tick(.02);setLev(1);a.pitch=14", "alt()>2500");
  check("go-around from a high nose climbs away", !r.crash && /^Go-around/.test(r.msg) && r.alt > 2400, r);
  // follows only what each step asks for, from the go-around to a second landing
  for (const [name, y] of [
    ["from 300 ft", 90],
    ["from 15 ft", 4.5],
  ]) {
    await p.selectOption("#phase", "6");
    await p.click("#act");
    await p.click("#act");
    const q = await ev((y) => {
      const seen = [],
        T = (n) => {
          for (let i = 0; i < n * 50 && !a.crash; i++) {
            advance(0.02);
            if (i % 10 === 0) draw();
          }
        };
      let i = 0;
      while (a.y > y && i++ < 20000) tick(0.02);
      setLev(1);
      T(1);
      const started = a.ga;
      const fl = [999, 228, 198, 183, 175];
      for (i = 0; i < 1500 && !a.crash && !a.landed; i++) {
        draw();
        const x = cur(),
          k = x.keys[0];
        if (seen.at(-1) !== x.txt) seen.push(x.txt);
        if (x.radio) act();
        else if (k === "gear") $("gear").onclick();
        else if (k === "flaps") {
          const w = a.ga != null ? 1 : +(/Flaps (\d)/.exec(x.txt) || [0, 4])[1];
          if (a.v < fl[w]) flapL.set(w);
        } else if (k === "tl") {
          if (alt() > 1500) setLev(0.7);
        } else if (k === "ap") ap();
        else if (k === "kalt") a.sAlt = +/\d{4}/.exec(x.txt)[0];
        else if (k === "khdg") a.sHdg = +/to (\d+)/.exec(x.txt)[1];
        else if (k === "appr") $("appr").onclick();
        T(1);
      }
      draw();
      return { started, landed: a.landed, crash: a.crash, msg, id: cur().id, ga: a.ga, seen };
    }, y);
    check(
      "go-around " + name + " leads to a second landing",
      q.started === 0 && q.landed && !q.crash && q.ga === null && q.id === "roll",
      q,
    );
    console.log(q.msg, q.seen.length + " steps");
  }
  r = await run("rollout no reverse", "0", "a.landed&&a.v<5");
  check("stops on the runway without reverse", !r.crash && r.v <= 5, r);
  r = await run("no brakes late R6", "s.ab=0;s.arm=false", "a.landed&&a.v<29");
  {
    const q = await ev("[Math.round(-ils().al),(draw(),cur().id),LN]");
    check("without brakes it slows down before the end of the runway", !r.crash && r.v <= 29 && q[0] < q[2], [
      r,
      q,
    ]);
  }
  for (const [k, x] of [
    ["0", /Batteries 1 and 2/],
    ["3", /takeoff clearance/],
    ["4.5", /weather at Barcelona/],
    ["5", /approach controller/],
  ]) {
    await p.selectOption("#phase", k);
    await p.waitForTimeout(300);
    const q = await p.textContent("#next");
    check("phase " + k + " starts at its first step", x.test(q), q);
  }
  await p.selectOption("#phase", "6");
  await p.waitForTimeout(3500);
  await p.screenshot({ path: "z.png", clip: { x: 0, y: 90, width: 960, height: 200 } });
  {
    const m = await ev(() =>
      [...STEPS, ...GA]
        .filter((x) => x.radio)
        .flatMap((x) => x.radio.slice(2))
        .concat(CO.map((q) => q[1]))
        .filter((q) => q && !REC[q]),
    );
    check("every radio line and callout is recorded", !m.length, m);
  }
  noErrors(e);
  await b.close();
})();
