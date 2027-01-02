const path = require("path"),
  PAGE = require("url").pathToFileURL(path.join(__dirname, "../dist/index.html")).href,
  OUT = path.join(__dirname, "lines.json");
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto(PAGE);
  const raw = await p.evaluate(() => {
    const o = [[CHECK, 0]];
    [...STEPS, ...GA].forEach((x) => {
      if (x.radio) {
        if (x.radio[2]) o.push([x.radio[2], 1]);
        if (x.radio[3]) {
          /* once for each weather that changes its words */
          for (const q of new Set(Object.values(CONDITIONS).map((c) => radioLine(x.radio[3], c.air))))
            o.push([q, 0]);
          if (x.id === "vacreq") o.push([x.radio[3].replace("R5", "R6"), 0]);
        }
      }
    });
    return o;
  });
  const DG = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "niner"],
    dg = (q) => [...q].map((c) => DG[+c]).join(" "),
    PH = { Z: "Zulu", R: "Romeo", N: "November", L: "Lima" };
  const phon = (q) =>
    q
      .replace(/PINAR(\d)N/g, (m, d) => "Pinar " + DG[d] + " November")
      .replace(/\bT4\b/g, "Terminal Four")
      .replace(/taxiway A\b/, "taxiway Alpha")
      .replace(/\b([ZRNL])(\d)\b/g, (m, l, d) => PH[l] + " " + DG[d])
      .replace(/(\d+),000/g, (m, d) => dg(d) + " thousand")
      .replace(/\d+/g, dg)
      .replace(/CAVOK/g, "cav okay")
      .replace(/QNH/g, "Q N H")
      .replace(/ILS/g, "I L S")
      .replace(/ATIS/g, "ay-tiss")
      .replace(/Barajas/g, "Barahas");
  const l = raw.map((q) => [q[0], q[1], phon(q[0])]);
  for (const [k, s] of [
    ["@1000", "One thousand."],
    ["@500", "Five hundred."],
    ["@min", "Minimum."],
    ["@100", "One hundred."],
    ["@50", "Fifty."],
    ["@40", "Forty."],
    ["@30", "Thirty."],
    ["@retard", "Retard. Retard."],
  ])
    l.push([k, 2, s]);
  require("fs").writeFileSync(OUT, JSON.stringify(l));
  console.log(l.length);
  await b.close();
})();
