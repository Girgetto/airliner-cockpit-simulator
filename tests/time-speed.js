const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const [w, hh] of [
    [1000, 860],
    [390, 800],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: hh } });
    const e = [];
    p.on("pageerror", (x) => e.push(x.message));
    await p.goto(PAGE);
    const W = (m) => p.waitForTimeout(m);
    await p.selectOption("#phase", "4.5");
    await p.click("#act");
    for (const v of ["1", "2", "4", "8", "16", "32", "0"]) {
      await p.selectOption("#fast", v);
      await W(2500);
      const r = await p.evaluate(
        () =>
          new Promise((r) => {
            const f0 = a.ft,
              t0 = performance.now();
            setTimeout(
              () =>
                r([
                  ((a.ft - f0) / (performance.now() - t0)) * 1000,
                  $("fnow").textContent,
                  document.activeElement.tagName,
                ]),
              1500,
            );
          }),
      );
      const at = r[0].toFixed(1) + " " + r[1] + " " + r[2];
      check(
        w + " px: " + (v === "0" ? "Auto runs faster than ×4" : "×" + v + " runs at ×" + v + ", within 15%"),
        v === "0" ? r[0] > 4 : Math.abs(r[0] / v - 1) < 0.15 && r[1] === "now ×" + v,
        at,
      );
      check(w + " px: the menu gives the keyboard back", r[2] === "BODY", r[2]);
      if (v === "16") await p.screenshot({ path: "u" + w + ".png" });
    }
    await p.selectOption("#phase", "2");
    await p.selectOption("#fast", "32");
    await W(800);
    {
      const q = await p.textContent("#fnow");
      check(w + " px: ×32 before taxi", q === "now ×32", q);
    }
    await p.selectOption("#phase", "0");
    await W(500);
    {
      const q = await p.textContent("#fnow");
      check(w + " px: ×32 in the cold cockpit", q === "now ×32", q);
    }
    await p.keyboard.press("k");
    await W(300);
    check(w + " px: key K opens the MCDU", await p.evaluate("mcOn"));
    noErrors(e);
    await p.close();
  }
  await b.close();
})();
