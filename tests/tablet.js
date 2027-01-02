const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [
    [960, 860],
    [390, 800],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const e = [];
    p.on("pageerror", (x) => e.push(x.message));
    await p.goto(PAGE);
    await p.selectOption("#phase", "2");
    await p.click("#act");
    await p.waitForTimeout(400);
    await p.keyboard.press("p");
    await p.evaluate("setLev(.25)");
    await p.keyboard.press("c");
    await p.waitForTimeout(2500);
    {
      const q = await p.evaluate(
        '[docId,sub[docId],tabPause,a.v,$("doc").scrollWidth<=$("doc").clientWidth]',
      );
      check(w + " px: opens on the taxi chart", q[0] === "apt" && q[1] === "out", q);
      check(
        w + " px: " + (w === 390 ? "pauses the game on a phone" : "the game goes on beside it"),
        q[2] === (w === 390) && (w === 390 || q[3] > 0),
        q,
      );
      check(w + " px: the page fits the width", q[4]);
    }
    await p.screenshot({ path: `tb${w}.png` });
    if (w === 960) {
      await p.click("#tpause");
      const v = await p.evaluate("a.z");
      await p.waitForTimeout(600);
      check("Pause stops the aircraft", v === (await p.evaluate("a.z")));
      await p.click("#tpause");
    }
    await p.click("#tx");
    await p.waitForTimeout(600);
    check(w + " px: closing it lets the aircraft move", await p.evaluate("a.v>0"));
    noErrors(e);
    await p.close();
  }
  await b.close();
})();
