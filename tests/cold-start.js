const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
const [w, h, tag] = [+process.argv[2] || 1100, +process.argv[3] || 760, process.argv[4] || "cold"];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  p.setDefaultTimeout(6000);
  await p.goto(PAGE);
  const st = () =>
      p.evaluate(
        '[view,Math.round($("scroll").scrollTop),Math.round($("scroll").getBoundingClientRect().top)].join()',
      ),
    W = (m) => p.waitForTimeout(m);
  let moved = 0;
  // click the element in place, without playwright scrolling; the view must be identical 400 ms later
  const c = async (id) => {
    let r = await p.evaluate((id) => {
      const r = $(id).getBoundingClientRect(),
        q = $("scroll").getBoundingClientRect();
      return [
        r.x + r.width / 2,
        r.y + r.height / 2,
        r.height &&
          r.y + r.height / 2 > q.top &&
          r.y + r.height / 2 < q.bottom &&
          r.y + r.height / 2 < innerHeight,
      ];
    }, id);
    if (!r[2]) {
      const g = await p.evaluate('$("go").hidden?"":$("go").textContent');
      if (!g) throw Error("no guide to " + id);
      await p.click("#go");
      await W(250);
      console.log("   guide:", g);
      r = await p.evaluate((id) => {
        const r = $(id).getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      }, id);
    }
    const A = await st();
    await p.mouse.click(r[0], r[1]);
    await W(400);
    const B = await st();
    if (A !== B) {
      moved++;
      console.log("MOVED", id, A, B);
    }
  };
  const act = async () => {
    const A = await st();
    await p.click("#act");
    await W(300);
    if (A !== (await st())) {
      moved++;
      console.log("MOVED act");
    }
  };
  try {
    await p.click("#fast");
    for (const k of ["bat1", "bat2", "ext", "fire", "apum", "apus"]) await c(k);
    await p.waitForFunction("apuOk()", null, { timeout: 30000 });
    await W(300);
    for (const k of ["ir1", "ir2", "ir3", "nav", "belt", "emer", "f1", "f2", "c1", "c2", "f3", "f4"])
      await c(k);
    await act();
    await act();
    await act();
    {
      const A = await st();
      const g = await p.evaluate('$("go").textContent');
      check("the guide button offers the MCDU", g === "Open the MCDU", g);
      await p.click("#go");
      for (let i = 0; i < 120; i++) {
        const q = await p.evaluate("nextMc()");
        if (!q) break;
        await p.click(`#mc [data-m="${q.k}"]`);
      }
      await p.click("#mcc");
      if (A !== (await st())) {
        moved++;
        console.log("MOVED mcdu");
      }
    }
    await c("fd");
    for (let i = 0; i < 16; i++) await p.evaluate("KN.alt(1);draw()");
    await c("wspd");
    await c("whdg");
    for (const k of ["bleed", "ext", "beacon"]) await c(k);
    await act();
    await c("park");
    await p.waitForFunction("t.push>=1", null, { timeout: 30000 });
    await W(300);
    await c("mode");
    await c("m2");
    await p.screenshot({ path: tag + "_go.png" });
    await p.waitForFunction("running(2)", null, { timeout: 30000 });
    await W(300);
    await c("m1");
    await p.waitForFunction("running(1)", null, { timeout: 30000 });
    await W(300);
    await c("park");
    await c("mode");
    await c("bleed");
    await c("apum");
    await p.keyboard.press("f");
    await W(300);
    for (const k of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", ",", "."]) {
      await p.keyboard.down(k);
      await W(500);
      if (k === ".") await p.screenshot({ path: tag + "_fc.png" });
      await p.keyboard.up(k);
    }
    {
      const q = await p.evaluate("a.fc");
      check(
        "control check sees stick and pedals",
        ["u", "d", "l", "r", "pl", "pr"].every((k) => q[k]),
        q,
      );
    }
    await p.waitForFunction('cur().id==="taxireq"', null, { timeout: 60000 });
    await act();
    await c("park");
    await p.evaluate("guide()");
    const g = await p.evaluate('$("go").hidden?"":$("go").textContent');
    check("cold start gets to taxi", (await p.evaluate("cur().id")) === "taxi", await p.textContent("#next"));
    if (g) await p.click("#go");
    await W(300);
    const L = [];
    for (const k of ["+", "+", "-", "7", "8", "9", "0", "PageUp", "x"]) {
      await p.keyboard.press(k);
      L.push(k + ":" + (await p.evaluate("a.lev")));
    }
    check(
      "thrust keys move the levers",
      L.join(" ") === "+:0.1 +:0.2 -:0.1 7:0.7 8:0.85 9:1 0:0 PageUp:0.1 x:0.1",
      L.join(" "),
    );
    await p.evaluate("setLev(0)");
    await p.keyboard.down("ArrowLeft");
    await W(600);
    {
      const q = await p.evaluate('$("tv").textContent');
      check("left arrow turns the tiller left", /^\d+° LEFT$/.test(q), q);
    }
    await p.keyboard.up("ArrowLeft");
    await p.evaluate('document.querySelectorAll("#scroll")[0].scrollTop');
    await p.screenshot({ path: tag + "_tx.png" });
  } catch (x) {
    check("the script got to the end", false, x.message.slice(0, 200));
    await p.screenshot({ path: tag + "_tx.png" });
  }
  check("the view never moves by itself", moved === 0, moved);
  noErrors(e);
  await b.close();
})();
