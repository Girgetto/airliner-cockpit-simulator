const { PAGE, check, noErrors } = require("./setup");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 860 } });
  const e = [];
  p.on("pageerror", (x) => e.push(x.message));
  await p.goto(PAGE);
  await p.selectOption("#phase", "2");
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    a.frz = true;
    let bad = 0,
      pairs = 0,
      n = 0,
      ex = [],
      ms = 0;
    const seg = (p, q, r, t) => {
      const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      return o(p, q, r) * o(p, q, t) < 0 && o(r, t, p) * o(r, t, q) < 0;
    };
    for (const L of [OM, OB]) {
      const order = [];
      const sv = L.map((o) => o.d);
      L.forEach((o, i) => (o.d = () => order.push(i)));
      for (let k = 0; k < 4000; k++) {
        let x, z;
        if (L === OM) {
          x = -520 + Math.random() * 700;
          z = -150 + Math.random() * 900;
          if (x > -175 && x < -85 && z < 290) continue;
        } else {
          [x, z] = L32(1500 + Math.random() * 1500, -GCx());
        }
        function GCx() {
          return 20 + Math.random() * 640;
        }
        const h = Math.random() * 6.283;
        cam = { x, y: 5.5, z, c: Math.cos(h), s: Math.sin(h), cp: 1, sp: 0 };
        a.x = x;
        a.z = z;
        order.length = 0;
        const t = performance.now();
        scene(L);
        ms += performance.now() - t;
        n++;
        const pos = new Map(order.map((v, i) => [v, i]));
        L.forEach((o, i) => {
          if (!pos.has(i)) return;
          L.forEach((B, j) => {
            if (i === j || !pos.has(j) || B.q.length < 4) return;
            for (const t of o.q) {
              const hit = B.q.some((v, m) => seg([x, z], t, v, B.q[(m + 1) % 4]));
              if (hit) {
                const cr = B.q.filter((v, m) => seg([x, z], t, v, B.q[(m + 1) % 4])).length;
                if (cr < 2) continue;
                if (L === OM && i > 8 && i < 12 && j > 8 && j < 12) continue;
                pairs++;
                if (pos.get(j) < pos.get(i)) {
                  bad++;
                  if (ex.length < 6) ex.push([L === OM ? "M" : "B", i, j, o.q.length]);
                }
              }
            }
          });
        });
      }
      L.forEach((o, i) => (o.d = sv[i]));
    }
    return { n, pairs, bad, ex, ms: ms / n };
  });
  console.log(r);
  check("enough buildings overlap to mean something", r.pairs > 50000, r.pairs);
  check("nothing far away is drawn over something near", r.bad === 0, r.ex);
  for (const [i, x, z, h] of [
    [1, 0, 0, 270],
    [2, -60, 300, 200],
    [3, 0, 100, 250],
    [4, 120, 120, 330],
  ]) {
    await p.evaluate(`a.frz=true;a.x=${x};a.z=${z};a.h=${h}`);
    await p.waitForTimeout(250);
    await p.screenshot({ path: "o" + i + ".png", clip: { x: 0, y: 110, width: 1000, height: 210 } });
  }
  noErrors(e);
  await b.close();
})();
