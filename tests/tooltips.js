const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  const W = (m) => p.waitForTimeout(m);
  {
    const m = await p.evaluate(() =>
      [...document.querySelectorAll("button,select,canvas,[role=slider]")]
        .filter((x) => !tipOf(x) && !x.closest("#mc .al,#tab,#dlg"))
        .map((x) => x.id || x.textContent),
    );
    check("every control has an explanation", !m.length, m);
  }
  const is = (name, got, x) => check(name, x instanceof RegExp ? x.test(got || "") : got === x, got);
  const tip = () => p.evaluate('$("tip").hidden?null:$("tip").textContent');
  const hov = async (s) => {
    await p.mouse.move(5, 855);
    await p.hover(s);
    await W(150);
    {
      const q = await p.locator(s).first().boundingBox();
      await p.mouse.move(q.x + q.width / 2 + 2, q.y + Math.min(q.height / 2, 60) + 2);
    }
    await W(500);
    return tip();
  };
  is("hover explains BAT 1", await hov("#bat1"), /^Battery 1/);
  await p.screenshot({ path: "tp1.png" });
  is("hover explains IR 2", await hov("#ir2"), /^IR 2/);
  is("hover explains EMER EXIT LT", await hov("#emer"), /^Emergency exit/);
  // clicking still works and never moves anything
  await p.hover("#bat1");
  await p.click("#bat1");
  is("a click still presses the button", await p.evaluate("s.bat1"), true);
  is("the explanation goes away after a press", await tip(), null);
  await p.click("#hint");
  is("hints turn off", await p.textContent("#hint"), /off/);
  is("hints off: no explanation", await hov("#bat2"), null);
  is("hints off: no guide button", await p.evaluate('$("go").hidden'), true);
  is("hints off: no outlines", await p.evaluate('document.querySelectorAll(".hint").length'), 0);
  is(
    "hints off: the step is not given away",
    await p.evaluate('$("next").firstChild.textContent'),
    /What comes next\?/,
  );
  await p.selectOption("#phase", "2");
  is("hints off: the radio button says only Radio", await p.textContent("#act"), "Radio");
  is("hints off: nothing on the main panel", await hov("#pfd"), null);
  await p.keyboard.press("k");
  await W(500);
  is("hints off: nothing in the MCDU", await p.textContent("#mch"), "");
  await p.keyboard.press("Escape");
  await p.keyboard.press("h");
  is("H turns hints back on", await p.textContent("#hint"), /on/);
  is("the radio button names the call again", await p.textContent("#act"), "Request taxi");
  for (const [q, x] of [
    ["#pfd", /^Primary flight display/],
    ["#tl", /^Thrust levers/],
    ["#khdg", /^Heading/],
    ["#ecp .key:nth-child(3)", /^ELEC page/],
    ["#till", /^Tiller/],
    ["#mode", /^Engine mode/],
  ])
    is("hover explains " + q, await hov(q), x);
  await p.hover("#appr");
  await W(500);
  await p.screenshot({ path: "tp2.png" });
  await p.click("#mcb");
  is("hover explains an MCDU page key", await hov('#mc [data-m="F-PLN"]'), /^F-PLN/);
  is("hover explains an MCDU line key", await hov('#mc [data-m="2L"]'), /^Line key 2L/);
  const c = await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }),
    m = await c.newPage();
  m.on("pageerror", (x) => e.push(x.message));
  await m.goto(PAGE);
  const cdp = await c.newCDPSession(m);
  const press = async (sel, ms) => {
    const r = await m.evaluate((sel) => {
      $(sel).scrollIntoView({ block: "center" });
      const r = $(sel).getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }, sel);
    await m.waitForTimeout(200);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: r[0], y: r[1] }] });
    await m.waitForTimeout(ms);
    const t = await m.evaluate('$("tip").hidden?null:$("tip").textContent');
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await m.waitForTimeout(200);
    return t;
  };
  is("touch: a long press explains the button", await press("bat1", 700), /^Battery 1/);
  is("touch: a long press does not press it", !(await m.evaluate("s.bat1")), true);
  await m.waitForTimeout(2400);
  is("touch: a tap shows nothing", await press("bat1", 60), null);
  is("touch: a tap presses it", await m.evaluate("s.bat1"), true);
  noErrors(e);
  await b.close();
})();
