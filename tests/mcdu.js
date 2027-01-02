const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const [w, h, mode] of [
    [960, 860, "click"],
    [390, 800, "click"],
    [1280, 800, "type"],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const e = [];
    p.on("pageerror", (x) => e.push(x.message));
    p.setDefaultTimeout(5000);
    await p.goto(PAGE);
    try {
      await p.selectOption("#phase", "0.5");
      await p.waitForTimeout(300);
      console.log(w, await p.textContent("#next"), "| pill:", await p.textContent("#go"));
      await p.click("#go");
      await p.waitForTimeout(200);
      let n = 0,
        last = "";
      if (mode === "click") {
        while (n++ < 160) {
          const q = await p.evaluate("nextMc()");
          if (!q) break;
          if (q.t !== last && w === 960) {
            console.log("  ", q.t);
            last = q.t;
          }
          await p.click(`#mc [data-m="${q.k}"]`);
          if (n === 12 || n === 44) await p.screenshot({ path: `f${w}_${n}.png` });
        }
      } else {
        const T = async (s) => {
            for (const c of s) await p.keyboard.press(c);
          },
          L = (k) => p.click(`#mc [data-m="${k}"]`);
        await T("lemd/lebl");
        await L("1R");
        await T("stx1");
        await L("3L");
        {
          const q = await p.evaluate("scr");
          check("a wrong flight number is refused", q === "NOT AS FLIGHT PLAN", q);
        }
        await p.keyboard.press("Backspace");
        await T("stu123");
        await L("3L");
        await T("35");
        await L("5L");
        await T("abc");
        await L("6L");
        {
          const q = await p.evaluate("scr");
          check("a bad format is refused", q === "FORMAT ERROR", q);
        }
        await p.keyboard.press("Backspace");
        await T("290");
        await L("6L");
        await L("F-PLN");
        await L("1L");
        await L("1L");
        await L("3L");
        {
          const q = await p.evaluate("scr");
          check("runway 36R is refused", q === "CLEARED 36L", q);
        }
        await L("CLR");
        await L("2L");
        await L("2L");
        await p.screenshot({ path: "f_tmpy.png" });
        await L("6R");
        await p.keyboard.press("ArrowUp");
        await p.keyboard.press("ArrowUp");
        await p.keyboard.press("ArrowUp");
        {
          const q = await p.evaluate("[fm.sid,fm.disc,fps,FP().indexOf(null)]");
          check("the departure is in, with a discontinuity to clear", q[0] && q[1] && q[3] > 0, q);
          check("the arrow keys scroll the route", q[2] === 3, q);
        }
      }
      await p.screenshot({ path: `f${w}_end.png` });
      console.log(w, "keys", n, await p.textContent("#next"), JSON.stringify(await p.evaluate("fm")));
      if (mode === "click") {
        const q = await p.evaluate("fm");
        check(
          w + " px: following the hints fills in every page",
          n < 160 &&
            !q.disc &&
            ["ft", "flt", "ci", "crz", "sid", "zfw", "block", "v1", "vr", "v2", "flp", "flx"].every(
              (k) => q[k],
            ),
          q,
        );
        check(w + " px: the next step is the autopilot panel", (await p.evaluate("cur().id")) === "fcu");
      }
      for (const pg of ["DIR", "PROG", "RAD NAV", "FUEL PRED", "PERF", "F-PLN", "DATA"])
        await p.click(`#mc [data-m="${pg}"]`);
      await p.keyboard.press("Escape");
      check(w + " px: Escape closes it", (await p.evaluate("mcOn")) === false);
      await p.selectOption("#phase", "5");
      await p.keyboard.press("k");
      for (const pg of ["DIR", "PROG", "RAD NAV", "FUEL PRED", "PERF", "F-PLN"])
        await p.click(`#mc [data-m="${pg}"]`);
      await p.waitForTimeout(500);
    } catch (x) {
      check(w + " px: the script got to the end", false, x.message.slice(0, 300));
      await p.screenshot({ path: `f${w}_end.png` });
    }
    noErrors(e);
    await p.close();
  }
  await b.close();
})();
