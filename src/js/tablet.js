/* Cockpit tablet: fictional documents, drawn from the game's own geometry */
"use strict";
let tabOn = false,
  tabPause = false,
  docId = "plan",
  sub = { plan: "out", apt: "out", rte: "all" },
  ownP = null;
const FIC = '<div class="fic">FICTIONAL · FOR THIS GAME ONLY · NOT FOR NAVIGATION</div>',
  SRC =
    '<p class="src">Original drawing made for this game. Names, frequencies and procedure data adapted and simplified from AIP España (ENAIRE), January 2027. Not official and not endorsed by ENAIRE.</p>';
/* enroute fixes east of PINAR and south of Madrid are invented. Coordinates in NM from the game origin */
const nmP = ([n, x, z]) => [n, x / NM, z / NM];
const OUT = [["LEMD 36L", -500 / NM, 2200 / NM], ...WP.map(nmP), ["LEBL 24R", R32.x / NM, R32.z / NM]];
const legs = (F, fob, burn, gs) => {
  let D = 0;
  const L = F.map((f, i) => {
    const d = i ? Math.hypot(f[1] - F[i - 1][1], f[2] - F[i - 1][2]) : 0;
    D += d;
    return {
      n: f[0],
      d,
      D,
      tr: i ? (Math.atan2(f[1] - F[i - 1][1], f[2] - F[i - 1][2]) / rad + 360) % 360 : null,
    };
  });
  L.forEach((l) => {
    l.t = Math.round((l.D / gs) * 60 + (l.D > 12 ? 4 : l.D / 3));
    l.f = Math.round((fob - burn * Math.pow(l.D / D, 0.85)) / 10) * 10;
  });
  return { L, D };
};
const row = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`,
  kg = (v) => v.toLocaleString("en-GB") + " kg";
function planDoc() {
  const tk = 7200,
    bn = 2500,
    { L, D } = legs(OUT, tk, bn, 400),
    T = L[L.length - 1].t,
    act = arr() ? "LEBL 24R" : step >= ix.to && WP[a.wp] ? WP[a.wp][0] : "";
  const fuel = [
      ["Taxi", 200],
      ["Trip", 2500],
      ["Contingency 5%", 125],
      ["Alternate", 1100],
      ["Final reserve", 1150],
      ["Extra", 2325],
    ],
    tot = fuel.reduce((m, q) => m + q[1], 0);
  return `<h3>Flight plan · Student 123</h3>${FIC}<table>${row("From / to", "Madrid (LEMD) to Barcelona (LEBL)")}${row("Aircraft", "Twin-engine airliner, 2 pilots")}${row("Off blocks", "10:00")}${row("Flight time", `${T} min · ${Math.round(D)} NM`)}${row("Cruise", "FL290 (29,000 ft)")}${row("Departure", "Runway 36L from Z4 · PINAR4N")}${row("Arrival", "ILS runway 24R")}${row("Squawk", "3254")}${row("First climb", "13,000 ft · set it on the FCU before takeoff")}</table>
 <h4>Weather</h4><table>${row("Madrid (Kilo)", weatherText("madrid") + ", +9 °C, QNH 1018")}${row("Barcelona (Lima)", weatherText("barcelona") + ", +13 °C, QNH 1018")}</table>
 <h4>Route</h4><table><tr><th>Point</th><th class="n">Track</th><th class="n">NM</th><th class="n">Time</th><th class="n">Fuel</th></tr>${L.map((l) => `<tr class="${l.n === act ? "on" : ""}"><td>${l.n}</td><td class="n">${l.tr == null ? "" : String(Math.round(l.tr) % 360).padStart(3, "0") + "°"}</td><td class="n">${l.tr == null ? "" : l.d.toFixed(l.d < 10 ? 1 : 0)}</td><td class="n">+${l.t}</td><td class="n">${l.f}</td></tr>`).join("")}</table><p>Start of descent: ${TOD} NM before BRISA.</p>
 <h4>Fuel</h4><table>${fuel.map((q) => `<tr><td>${q[0]}</td><td class="n">${kg(q[1])}</td></tr>`).join("")}<tr class="sum"><td>On board at the stand</td><td class="n">${kg(tot)}</td></tr></table>
 <h4>Weights</h4><table><tr><td>Zero fuel</td><td class="n">${kg(58200)}</td></tr><tr><td>Takeoff</td><td class="n">${kg(58200 + tot - 200)}</td></tr><tr><td>Landing</td><td class="n">${kg(58200 + tot - 200 - bn)}</td></tr></table>
 <h4>MCDU entries</h4><table>${row("FROM/TO", "LEMD/LEBL")}${row("Flight number", "STU123")}${row("Cost index", "35")}${row("Cruise level", "290")}${row("Runway · departure", "36L · PINAR4N")}${row("ZFW/ZFWCG", "58.2/28.0")}${row("Block fuel", "7.4")}${row("V1 · VR · V2", "135 · 140 · 145")}${row("Flaps/THS", "1/UP0.5")}${row("FLEX temperature", "55")}</table>
 <h4>Takeoff data</h4><table>${row("Flaps / thrust", "1+F / FLX 55")}${row("V1 · VR · V2", "135 · 140 · 145 kt")}${row("Thrust to CL", "Passing 3,500 ft")}${row("Flaps 0", "Above 200 kt")}${row("Runway from Z4", "4,013 m")}</table>
 <h4>Landing data</h4><table>${row("Flaps", "FULL")}${row("Approach speed", "137 kt")}${row("Auto brake", "MED")}${row("Runway available", "3,352 m")}${row("Exit", "R5 (1,703 m), then R6 (2,053 m)")}</table><p class="src">Times, fuel, weights and the points from TORVA to BRISA are invented. Airport names and runway data adapted from AIP España (ENAIRE), January 2027; not official.</p>`;
}
/* svg helpers: world metres or NM, north up */
const P2 = (x, z) => x.toFixed(2) + "," + (-z).toFixed(2);
const own = (u) =>
  `<g class="own" data-u="${u}"><path d="M0 -9 L2 -3 L9 2 L9 4 L2 2 L1.5 6 L4 8 L4 9 L0 8 L-4 9 L-4 8 L-1.5 6 L-2 2 L-9 4 L-9 2 L-2 -3Z" fill="#c4161c" stroke="#fff" stroke-width=".8"/></g>`;
function svg(x0, x1, z0, z1, body, k) {
  const w = x1 - x0,
    hh = z1 - z0,
    u = w / 360;
  ownP = { x0, x1, z0, z1, u, k };
  return `<svg viewBox="${x0} ${-z1} ${w} ${hh}" role="img" aria-label="Chart" font-family="B612" font-size="${11 * u}">${body(u)}${own(u)}<g transform="translate(${x1 - 18 * u} ${-z1 + 26 * u}) scale(${u})"><path d="M0 -16 L5 4 L0 0 L-5 4Z" fill="#1a2228"/><text y="15" text-anchor="middle" font-size="10" fill="#1a2228">N</text></g></svg>`;
}
const poly2 = (pts, fill, st = "", sw = 0) =>
    `<polygon points="${pts.map((p) => P2(...p)).join(" ")}" fill="${fill}" ${st ? `stroke="${st}" stroke-width="${sw}"` : ""}/>`,
  rc = (x1, z1, x2, z2, f) =>
    poly2(
      [
        [x1, z1],
        [x2, z1],
        [x2, z2],
        [x1, z2],
      ],
      f,
    ),
  pl = (pts, c, w, d = "") =>
    `<polyline points="${pts.map((p) => P2(...p)).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${d ? `stroke-dasharray="${d}"` : ""}/>`,
  tx2 = (s, x, z, u, o = "") =>
    `<text x="${x}" y="${-z}" fill="#1a2228" paint-order="stroke" stroke="#f3f1e9" stroke-width="${3 * u}" stroke-linejoin="round" ${o}>${s}</text>`,
  tag = (s, x, z, u, bg = "#1a2228", fg = "#ffd21f") =>
    `<g transform="translate(${x} ${-z}) scale(${u})"><rect x="${-5 - s.length * 3.7}" y="-8.5" width="${10 + s.length * 7.4}" height="17" rx="2" fill="${bg}"/><text y="4" text-anchor="middle" font-weight="700" font-size="11" fill="${fg}">${s}</text></g>`;
function aptDoc(m) {
  const IN = [
      [-500, 500],
      [-500, -2500],
      [3900, -2500],
      [3900, 500],
    ].map((q) => L32(...q)),
    mm = (i, f) => f(...IN.map((q) => q[i])),
    V = {
      out: [-640, 330, -330, 740],
      in: [mm(0, Math.min), mm(0, Math.max), mm(1, Math.min), mm(1, Math.max)],
      all: [-1900, 2600, -700, 4900],
    }[m];
  const body = (u) => {
    const E = EXITS.map((e) =>
        pl(
          e.slice(1).map((q) => L32(...q)),
          "#a9adaa",
          Math.max(26, 5 * u),
        ),
      ).join(""),
      r32 = (s1, c1, s2, c2, f) => poly2([L32(s1, c1), L32(s1, c2), L32(s2, c2), L32(s2, c1)], f),
      W = (g) => Math.max(g, 7 * u) / 2,
      q = W(60);
    let o =
      rc(-200, -250, 260, 330, "#c4c8c4") +
      rc(-505, 285, 150, 315, "#a9adaa") +
      rc(105, -90, 135, 315, "#a9adaa") +
      rc(-400, 315, -375, 4000, "#a9adaa") +
      rc(-470, 605, -380, 635, "#a9adaa") +
      (m === "in"
        ? r32(-3000, -2150, 6000, -9000, "#a8cfe0") +
          r32(-100, -205, 3400, -180, "#a9adaa") +
          r32(660, -1332 - q, 3350, -1332 + q, "#30373b") +
          r32(1500, -1000, 3000, -420, "#c4c8c4") +
          r32(2466, -425, 2494, -200, "#a9adaa") +
          r32(1700, -820, 2800, -750, "#d9a441") +
          E
        : "") +
      rc(-500 - q, 140, -500 + q, 4320, "#30373b") +
      rc(1210 - q, 300, 1210 + q, 3800, "#30373b") +
      (m === "in" ? r32(0, -q, LN, q, "#30373b") : "");
    o +=
      pl(
        [
          [-500, 160],
          [-500, 4300],
        ],
        "#f3f1e9",
        1.2 * u,
        `${8 * u} ${8 * u}`,
      ) +
      pl([L32(0, 0), L32(LN - 20, 0)], "#f3f1e9", 1.2 * u, `${8 * u} ${8 * u}`) +
      pl([L32(0, -q), L32(0, q)], "#f3f1e9", 2.5 * u);
    if (m !== "in")
      o +=
        rc(-170, -280, -92, 276, "#d9a441") +
        `<circle cx="235" cy="-475" r="${5 * u}" fill="#1f3b52"/>` +
        tx2("TWR", 235 + 8 * u, 475 - 4 * u, u);
    if (m === "out")
      o +=
        pl(TAXI.slice(0, 7), "#14a05a", 4 * u) +
        pl(
          [
            [0, 0],
            [120, 0],
            [120, -60],
          ],
          "#14a05a",
          3 * u,
          `${5 * u} ${5 * u}`,
        ) +
        `<line x1="-420" x2="-420" y1="-282" y2="-318" stroke="#c8171e" stroke-width="${4 * u}"/>` +
        tag("R3", 120, 120, u) +
        tag("R1", -60, 300, u) +
        tag("Z4", -395, 258, u) +
        tag("Z6", -425, 662, u) +
        tag("36L-18R", -500, 200, u, "#c8171e", "#fff") +
        `<text transform="translate(-131 0) rotate(-90)" text-anchor="middle" font-weight="700" fill="#1a2228">TERMINAL 4</text>` +
        tx2("Stand", 12, -28, u) +
        `<circle r="${4 * u}" fill="#1a2228"/>` +
        tx2("Pushback", 30, 18, u) +
        tx2("↑ 4,013 m from Z4", -362, 420, u);
    if (m === "in") {
      const X = (s, c) => L32(s, c);
      o +=
        pl(
          [X(0, 0), X(EX[0], 0), ...EXITS[0].slice(2, 5).map((p) => X(...p)), ...INS[0].map((p) => X(...p))],
          "#14a05a",
          4 * u,
        ) +
        tag("24", ...X(GS + 130, -690), u) +
        tag("24R", ...X(-260, 0), u, "#1a2228", "#fff") +
        tag("06L", ...X(LN + 260, 0), u, "#1a2228", "#fff") +
        tag("24L", ...X(400, -1332), u, "#1a2228", "#fff") +
        tag("06R", ...X(3620, -1332), u, "#1a2228", "#fff") +
        tag("R5", ...X(EX[0] + 130, -330), u) +
        tag("R6", ...X(EX[1] + 190, -330), u) +
        tx2("Terminal 1", ...X(2250, -960), u, 'text-anchor="middle" font-weight="700"') +
        tx2("Sea", ...X(1700, -2350), u, 'text-anchor="middle"') +
        tx2("1,703 m", ...X(EX[0], 130), u, 'text-anchor="middle"') +
        [EXITS[0], EXITS[1]]
          .map((e) => pl([X(e[1][0] + 228, -148), X(e[1][0] + 248, -128)], "#c8171e", 4 * u))
          .join("");
    }
    if (m === "all")
      o +=
        tag("36L", -500, -60, u, "#1a2228", "#fff") +
        tag("18R", -500, 4520, u, "#1a2228", "#fff") +
        tag("36R", 1210, 110, u, "#1a2228", "#fff") +
        tag("18L", 1210, 4000, u, "#1a2228", "#fff") +
        tx2("Takeoffs ↑", -420, 2300, u) +
        tx2("T4", -60, 60, u);
    const bar = m === "all" ? 1000 : m === "in" ? 500 : 200;
    return (
      o +
      `<g transform="translate(${V[0] + 14 * u} ${-V[2] - 14 * u})"><path d="M0 ${-4 * u} V0 H${bar} V${-4 * u}" fill="none" stroke="#1a2228" stroke-width="${1.5 * u}"/><text x="${bar / 2}" y="${-6 * u}" text-anchor="middle" fill="#1a2228">${bar} m</text></g>`
    );
  };
  const T = {
    out: [
      "Taxi out: T4 to runway 36L",
      `<ul><li>After pushback you face north on R3.</li><li>Follow R3, turn left onto R1 and stop at Z4, before the red line.</li><li><b>Never cross Z4 without tower clearance.</b></li><li>Once cleared, turn right onto the runway, heading 360°.</li><li>Maximum 25 kt straight, about 12 kt in turns.</li></ul>`,
    ],
    in: [
      "Barcelona: runway 24R and taxi in",
      `<ul><li>Aim to touch down about 400 m past the threshold.</li><li>Leave by R5 on the left. If you roll past it, use R6.</li><li>Slow below 30 kt before the exit.</li><li><b>Stop before the parallel taxiway</b>, at the red line, and call Ground.</li><li>Right onto the parallel taxiway, left towards Terminal 1, right along the stands and left into stand 24.</li><li>The screen on the terminal counts down the metres. An arrow tells you which way to steer.</li></ul>`,
    ],
    all: [
      "Airport overview",
      `<table><tr><th>Runway</th><th class="n">Length</th><th class="n">Heading</th><th>Used for</th></tr><tr><td>36L</td><td class="n">4,179 m</td><td class="n">360°</td><td>Takeoff</td></tr><tr><td>36R</td><td class="n">3,500 m</td><td class="n">360°</td><td>Not used here</td></tr></table><p>The other runways are left out.</p>`,
    ],
  }[m];
  return `<h3>Airport · ${m === "in" ? "Barcelona (LEBL)" : "Madrid (LEMD)"}</h3>${FIC}<h4>${T[0]}</h4>${svg(...V, body, 1)}${T[1]}<h4>Radio</h4><table>${(m ===
  "in"
    ? [
        ["Arrival ATIS", "118.655"],
        ["Approach", "126.505, then 119.105"],
        ["Tower", "118.105"],
        ["Ground", "121.655"],
        ["ILS 24R", "BCA 109.50 · 244°"],
      ]
    : [
        ["Departure ATIS", "130.855"],
        ["Clearance", "130.355"],
        ["Apron", "123.255"],
        ["Ground", "123.155"],
        ["Tower 36L", "118.080"],
      ]
  )
    .map((q) => row(...q))
    .join("")}</table>${SRC}`;
}
const fix = (f, u, t, dx = 8, dz = -4, anc = "start") =>
  `<path d="M${f[1]} ${-f[2] - 4.5 * u} l${4.5 * u} ${4.5 * u} l${-4.5 * u} ${4.5 * u} l${-4.5 * u} ${-4.5 * u}z" fill="#1a2228"/>` +
  `<text x="${f[1] + dx * u}" y="${-f[2] + dz * u}" text-anchor="${anc}" font-weight="700" fill="#1a2228">${f[0]}</text>` +
  (t
    ? `<text x="${f[1] + dx * u}" y="${-f[2] + (dz + 12) * u}" text-anchor="${anc}" font-size="${10 * u}" fill="#1f5fa8">${t}</text>`
    : "");
const leg = (p, q, s, u, o = -7) => {
  let r = Math.atan2(-(q[2] - p[2]), q[1] - p[1]) / rad;
  if (r > 90 || r < -90) r += 180;
  return `<text transform="translate(${(p[1] + q[1]) / 2} ${-(p[2] + q[2]) / 2}) rotate(${r})" y="${o * u}" text-anchor="middle" font-size="${10 * u}" fill="#1a2228">${s}</text>`;
};
function rteDoc(m) {
  const O = OUT;
  let t, body, V, ex;
  if (m === "all") {
    V = [-22, 292, -55, 100];
    t = "Madrid to Barcelona";
    const Q = O[11];
    body = (u) =>
      pl(
        O.map((f) => [f[1], f[2]]),
        "#14a05a",
        2.5 * u,
      ) +
      [4, 5, 6, 7].map((i) => fix(O[i], u, "", 0, -9, "middle")).join("") +
      fix(O[8], u, "", -4, -9, "middle") +
      `<circle cx="${Q[1]}" cy="${-Q[2]}" r="${6 * u}" fill="#1a2228"/><circle r="${6 * u}" fill="#1a2228"/>` +
      tx2("Barcelona", 288, 32, u, 'text-anchor="end" font-weight="700"') +
      tx2("Madrid", -16, -14, u, 'font-weight="700"');
    ex = `<p><b>LEMD PINAR4N PINAR TORVA LUMEN KESTA MARLO BRISA LEBL</b></p><p>The points from TORVA to BRISA are invented.</p><table>${row("Cruise", "FL290")}${row("Descent", TOD + " NM before BRISA, to 4,000 ft")}</table>`;
  }
  if (m === "dep") {
    V = [-13, 51, -3.5, 35];
    t = "Departure PINAR4N · runway 36L";
    const K = O.slice(0, 6);
    body = (u) =>
      pl(
        K.map((f) => [f[1], f[2]]),
        "#14a05a",
        3 * u,
      ) +
      pl(
        [
          [-500 / NM, 140 / NM],
          [-500 / NM, 4320 / NM],
        ],
        "#30373b",
        5 * u,
      ) +
      fix(K[1], u, "2,400 ft +", -8, 9, "end") +
      fix(K[2], u, "", -8, -3, "end") +
      fix(K[3], u, "", -8, -4, "end") +
      fix(K[4], u, "8,000 ft +", -4, -20, "middle") +
      fix(K[5], u, "13,000 ft", 0, 20, "middle") +
      leg(K[3], K[4], "056° · 16 NM", u, 14) +
      leg(K[4], K[5], "076° · 30.4 NM", u) +
      tx2("004° · 4 NM", 1.6, 6.9, u, `font-size="${10 * u}"`) +
      tx2("36L", 1.1, -1.2, u, 'font-weight="700"');
    ex = `<table>${row("Initial climb", "13,000 ft")}${row("Up to 3,500 ft", "FLX or TOGA, about 15° nose up")}${row("Passing 3,500 ft", "Thrust to CL, call Departure 131.175")}${row("Speed", "Maximum 250 kt below 10,000 ft")}${row("Turn", "After MD902, right to 056°")}</table>`;
  }
  if (m === "app") {
    const K = nmP(WA[0]),
      H = ["", R32.x / NM, R32.z / NM],
      far = L32(-14 * NM, 0).map((v) => v / NM),
      al = L32(-9.6 * NM, 0).map((v) => v / NM);
    V = [241, 281, 33, 64];
    t = "Approach · ILS runway 24R Barcelona";
    const W0 = O[9],
      W1 = O[10],
      arc = [];
    for (let i = 0; i <= 12; i++) {
      const q = (64 - i * 12.83) * rad,
        r0 = 1.6;
      arc.push([
        W1[1] + r0 * (Math.cos(q) - Math.cos(64 * rad)),
        W1[2] - r0 * (Math.sin(q) - Math.sin(64 * rad)),
      ]);
    }
    const e1 = arc[12],
      ce = (e1[0] - H[1]) * R32.c - (e1[1] - H[2]) * R32.s,
      jn = [e1[0] - Math.abs(ce / R32.c), e1[1]],
      se = (a1, c1) => L32(a1 * NM, c1 * NM).map((v) => v / NM);
    body = (u) =>
      poly2([se(-40, -1.15), se(40, -1.15), se(40, -40), se(-40, -40)], "#a8cfe0") +
      poly2(
        [[H[1], H[2]], L32(-14 * NM, -700).map((v) => v / NM), L32(-14 * NM, 700).map((v) => v / NM)],
        "#bcd9c5",
      ) +
      pl([far, [H[1], H[2]]], "#14a05a", 2.5 * u) +
      pl(
        [[O[8][1] + 37, O[8][2] - 2.6], [W0[1], W0[2]], [W1[1], W1[2]], ...arc, jn],
        "#1f5fa8",
        2.5 * u,
        `${6 * u} ${4 * u}`,
      ) +
      pl([[H[1], H[2]], L32(LN, 0).map((v) => v / NM)], "#30373b", 6 * u) +
      fix(K, u, "2,000 ft", -8, -6, "end") +
      fix(W0, u, "", 8, 14) +
      fix(W1, u, "4,000 ft", 9, 8) +
      tx2("24R", H[1] - 1, H[2] + 1.1, u, 'text-anchor="end" font-weight="700"') +
      tx2("Heading 270°", 270.5, 50.5, u) +
      tx2("ILS 244°", far[0] - 2.5, far[1] + 3.2, u, 'text-anchor="end"') +
      tx2("Sea", 256, 36, u, 'text-anchor="middle"');
    const ga = (d) => Math.round((10 + (d * 1852 + 317) * Math.tan(3 * rad) * 3.281) / 10) * 10,
      X = (d) => 340 - d * 36,
      Yy = (al2) => 150 - (al2 - 10) * 0.048;
    ex = `<svg viewBox="0 0 360 185" role="img" aria-label="Vertical profile" font-family="B612" font-size="10"><rect y="150" width="360" height="35" fill="#c9cbb8"/><path d="M0 ${Yy(2000)} H${X(6.2)} L${X(0)} ${Yy(62)}" fill="none" stroke="#14a05a" stroke-width="3"/><path d="M${X(0)} 150 H360" stroke="#30373b" stroke-width="6"/>${[6, 5, 4, 3, 2, 1].map((d) => `<path d="M${X(d)} 150 v5" stroke="#1a2228"/><text x="${X(d)}" y="166" text-anchor="middle">${d}</text>`).join("")}<text x="${X(0) - 4}" y="166" text-anchor="end"></text><text x="8" y="180">NM to threshold</text><text x="8" y="${Yy(2000) - 7}" font-weight="700">2,000 ft</text><text x="${X(6.2)}" y="${Yy(2000) - 7}" text-anchor="middle" font-weight="700">FI24R</text><text x="${X(2.6)}" y="${Yy(ga(2.6)) - 12}" font-weight="700">3°</text><text x="352" y="180" text-anchor="end">Threshold 10 ft</text></svg>
   <table><tr><th>NM</th>${[6, 5, 4, 3, 2, 1].map((d) => `<th class="n">${d}</th>`).join("")}</tr><tr><td>Altitude, ft</td>${[6, 5, 4, 3, 2, 1].map((d) => `<td class="n">${ga(d)}</td>`).join("")}</tr></table>
   <table class="spaced">${row("ILS", "BCA 109.50 · course 244°")}${row("Radio", "Approach 119.105 · Tower 118.105")}${row("Downwind", "Over the sea, heading 064°, 4,000 ft")}${row("Intercept", "Heading 270°, descend to 2,000 ft, press APPR")}${row("Speeds", "Flaps 1: 185 · 2: 165 · 3: 150 · FULL: 137 kt")}${row("Decide at", "210 ft: no runway in sight, go around")}${row("Go-around", "TOGA, straight ahead on 244° to 3,000 ft, then a left circuit over the sea at 4,000 ft")}</table>`;
  }
  return `<h3>Routes</h3>${FIC}<h4>${t}</h4>${svg(...V, body, NM)}${ex}${SRC}`;
}
const DOCS = {
  plan: ["Flight plan", [], () => planDoc()],
  apt: [
    "Airport",
    [
      ["out", "Madrid taxi"],
      ["all", "Madrid"],
      ["in", "Barcelona"],
    ],
    aptDoc,
  ],
  rte: [
    "Routes",
    [
      ["all", "Overview"],
      ["dep", "Departure"],
      ["app", "Approach"],
    ],
    rteDoc,
  ],
};
const btns = (el, L, on, f) => {
  el.innerHTML = "";
  L.forEach(([k, n]) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.setAttribute("aria-pressed", k === on);
    b.onclick = () => f(k);
    el.append(b);
  });
};
function showDoc(id = docId, m) {
  docId = id;
  if (m) sub[id] = m;
  ownP = null;
  btns(
    $("tt"),
    Object.entries(DOCS).map(([k, v]) => [k, v[0]]),
    docId,
    (k) => showDoc(k),
  );
  btns($("tsub"), DOCS[id][1], sub[id], (k) => showDoc(id, k));
  $("doc").innerHTML = DOCS[id][2](sub[id]);
  $("doc").scrollTop = 0;
  ownship();
}
function ownship() {
  const o = document.querySelector("#doc .own");
  if (!o) return;
  const k = ownP.k,
    x = a.x / k,
    z = a.z / k,
    inr = x > ownP.x0 && x < ownP.x1 && z > ownP.z0 && z < ownP.z1;
  o.style.display = inr ? "" : "none";
  o.setAttribute("transform", `translate(${x} ${-z}) rotate(${a.h}) scale(${ownP.u * 1.15})`);
}
/* open on the page that matters now */
function bestDoc() {
  if (step < ix.pushreq) return ["plan", "out"];
  if (step < ix.to) return ["apt", "out"];
  if (step >= ix.crz && !a.landed) return ["rte", "app"];
  if (!arr()) return ["rte", step >= ix.clmb ? "all" : "dep"];
  if (a.landed) return ["apt", "in"];
  return ["rte", "app"];
}
let lastBest = "";
function toggleTab(v = !tabOn) {
  tabOn = v;
  if (v && innerWidth < 760 && mcOn) toggleMc(false);
  $("tab").hidden = !v;
  document.body.classList.toggle("tabon", v);
  $("tabb").setAttribute("aria-pressed", v);
  if (v) {
    const b = bestDoc();
    if (b.join() !== lastBest) {
      lastBest = b.join();
      showDoc(...b);
    } else showDoc();
  }
}
const setPause = (v) => {
  tabPause = v;
  $("tpause").setAttribute("aria-pressed", v);
  $("tpause").textContent = v ? "Paused" : "Pause";
};
$("tabb").onclick = () => toggleTab();
$("tx").onclick = () => toggleTab(false);
$("tpause").onclick = () => setPause(!tabPause);
setPause(innerWidth < 720);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && tabOn && !mcOn) toggleTab(false);
});
badge($("tabb"), "C");
$("tabb").lastChild.className = "il";
badge($("mcb"), "K");
$("mcb").lastChild.className = "il";
setInterval(() => {
  if (tabOn && !document.hidden) ownship();
}, 250);
