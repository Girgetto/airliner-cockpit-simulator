/* Outside view: buildings, signs, parked aircraft, clouds and the Barcelona runway */
"use strict";
const COL = ["#8d8a58", "#74804a", "#9c9468", "#667645"],
  BX = [];
for (let i = 0; i < 9; i++)
  BX.push([
    -150,
    -260 + i * 58,
    40,
    54,
    0,
    16 + (i % 2) * 4,
    ["#d9a441", "#ccc06a", "#a9bf7c"][i % 3],
    "#93a4b0",
  ]);
BX.push(
  [230, 470, 10, 10, 0, 62, "#dcdcdc", "#b9b9b9"],
  [222, 462, 26, 26, 62, 72, "#1f3b52", "#2b5573"],
  [226, 466, 18, 18, 72, 76, "#e8e8e8", "#ccc"],
);
for (let i = 0; i < 14; i++)
  BX.push([300 + (i % 3) * 80, 900 + i * 330, 50, 90, 0, 12 + ((i * 7) % 13), "#c9b9a2", "#a8957c"]);
/* airport signs: [x, z, travel heading they face, panel height m, [[text, kind]...]]  L location, D direction, M mandatory */
const KIND = { L: ["#0c0d0e", "#ffd21f"], D: ["#ffd21f", "#0c0d0e"], M: ["#c8171e", "#ffffff"] };
const SIGNS = [
  [144, 35, 0, 3, [["R3", "L"]]],
  [
    97,
    225,
    0,
    3,
    [
      ["← R1", "D"],
      ["R3", "L"],
    ],
  ],
  [50, 324, 270, 3, [["R1", "L"]]],
  [
    -230,
    276,
    270,
    3,
    [
      ["R1", "L"],
      ["Z4 ↑", "D"],
    ],
  ],
  [-345, 324, 270, 3, [["4013m →", "D"]]],
  [
    -437,
    279,
    270,
    3.6,
    [
      ["36L-18R", "M"],
      ["Z4", "L"],
    ],
  ],
  [
    -437,
    321,
    270,
    3.6,
    [
      ["Z4", "L"],
      ["36L-18R", "M"],
    ],
  ],
  [-446, 585, 0, 3.2, [["Z6 →", "D"]]],
  [-446, 655, 180, 3.2, [["← Z6", "D"]]],
  [...L32(EX[0] - 102, -46), RH, 3.2, [["← R5", "D"]]],
  [...L32(EX[1] - 102, -46), RH, 3.2, [["← R6", "D"]]],
  [...L32(EX[0] + 198, -152), RH - 37, 3, [["R5", "L"]]],
  [...L32(2425, -166), RH, 3, [["← 20-30", "D"]]],
  [...L32(2455, -500), RH - 90, 3, [["24 →", "D"]]],
].map(([x, z, hd, H, ps]) => {
  const c = document.createElement("canvas"),
    q = c.getContext("2d"),
    f = 'bold 76px "B612",Arial,sans-serif';
  q.font = f;
  const ws = ps.map((p) => q.measureText(p[0]).width + 44);
  c.width = ws.reduce((m, n) => m + n) + 12;
  c.height = 112;
  q.fillStyle = "#22262a";
  q.fillRect(0, 0, c.width, c.height);
  let u = 6;
  ps.forEach(([tt, k], i) => {
    q.fillStyle = KIND[k][0];
    q.fillRect(u, 6, ws[i], 100);
    if (k === "L") {
      q.strokeStyle = KIND.L[1];
      q.lineWidth = 4;
      q.strokeRect(u + 7, 13, ws[i] - 14, 86);
    }
    q.fillStyle = KIND[k][1];
    q.font = f;
    q.textAlign = "center";
    q.textBaseline = "middle";
    q.fillText(tt, u + ws[i] / 2, 59);
    u += ws[i];
  });
  return {
    x,
    z,
    H,
    c,
    w: (H * c.width) / c.height,
    rx: Math.cos(hd * rad),
    rz: -Math.sin(hd * rad),
    fx: Math.sin(hd * rad),
    fz: Math.cos(hd * rad),
  };
});
function drawSign(o) {
  const X = (o.rx * o.w) / 2,
    Z = (o.rz * o.w) / 2,
    b = 0.9,
    front = (o.x - cam.x) * o.fx + (o.z - cam.z) * o.fz > 0;
  for (const k of [-0.7, 0.7])
    poly(
      [
        [o.x + X * k - o.rx * 0.12, 0, o.z + Z * k - o.rz * 0.12],
        [o.x + X * k + o.rx * 0.12, 0, o.z + Z * k + o.rz * 0.12],
        [o.x + X * k + o.rx * 0.12, b, o.z + Z * k + o.rz * 0.12],
        [o.x + X * k - o.rx * 0.12, b, o.z + Z * k - o.rz * 0.12],
      ],
      "#e0902a",
    );
  if (!front)
    return poly(
      [
        [o.x - X, b, o.z - Z],
        [o.x + X, b, o.z + Z],
        [o.x + X, b + o.H, o.z + Z],
        [o.x - X, b + o.H, o.z - Z],
      ],
      "#3b4146",
    );
  const P = [
    [o.x - X, b + o.H, o.z - Z],
    [o.x + X, b + o.H, o.z + Z],
    [o.x - X, b, o.z - Z],
  ].map(toCam);
  if (P.some((p) => p[2] < 2)) return;
  const [A0, B0, C0] = P.map((p) => [(F * p[0]) / p[2], (-F * p[1]) / p[2]]),
    W0 = o.c.width,
    H0 = o.c.height;
  g.save();
  g.globalAlpha = lightLeft(P[0][2]);
  g.transform(
    (B0[0] - A0[0]) / W0,
    (B0[1] - A0[1]) / W0,
    (C0[0] - A0[0]) / H0,
    (C0[1] - A0[1]) / H0,
    A0[0],
    A0[1],
  );
  g.imageSmoothingQuality = "high";
  g.drawImage(o.c, 0, 0);
  g.restore();
}
/* painted characters on the ground, 3x5 cells */
const GL = {
  3: "111001111001111",
  6: "111100111101111",
  1: "010110010010111",
  2: "111001111100111",
  8: "111101111101111",
  4: "101101111001001",
  L: "100100100100111",
  R: "110101110101101",
};
function paint(str, cx, cz, hd, cw, ch, col) {
  const c = Math.cos(hd * rad),
    n = Math.sin(hd * rad),
    T = (u, v) => [cx + u * c + v * n, 0, cz - u * n + v * c],
    w0 = (str.length * 4 - 1) * cw;
  [...str].forEach((k, i) => {
    for (let j = 0; j < 15; j++)
      if (GL[k][j] === "1") {
        const u = -w0 / 2 + (i * 4 + (j % 3)) * cw,
          v = (4 - ((j / 3) | 0)) * ch - 2.5 * ch;
        poly(
          [
            T(u - 0.02, v - 0.02),
            T(u + cw + 0.02, v - 0.02),
            T(u + cw + 0.02, v + ch + 0.02),
            T(u - 0.02, v + ch + 0.02),
          ],
          col,
        );
      }
  });
}
function boxL(s0, c0, ls, lc, y0, H, c1, c2) {
  const K = [
      [s0, c0],
      [s0 + ls, c0],
      [s0 + ls, c0 + lc],
      [s0, c0 + lc],
    ].map((q) => L32(...q)),
    f = K.map((p, i) => {
      const q = K[(i + 1) % 4];
      return [
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], H, q[1]],
        [p[0], H, p[1]],
      ];
    });
  f.map((v, i) => [v, i, Math.hypot((v[0][0] + v[1][0]) / 2 - cam.x, (v[0][2] + v[1][2]) / 2 - cam.z)])
    .sort((p, q) => q[2] - p[2])
    .forEach(([v, i]) => poly(v, i % 2 ? c2 : c1));
  if (cam.y > H)
    poly(
      K.map((p) => [p[0], H, p[1]]),
      c1,
    );
}
/* parked airliner, nose towards the terminal */
const RG = [
  [0, 0.3, 3.2],
  [1.6, 1.2, 3.4],
  [4.5, 1.95, 3.7],
  [26, 1.95, 3.7],
  [35.5, 0.35, 4.7],
];
function jet(s0) {
  const P = (r, u, y) => {
      const q = L32(s0 + u, GC + r);
      return [q[0], y, q[1]];
    },
    near = -ils().al > s0 ? 1 : -1,
    wing = (k) => {
      poly([P(12, k * 1.9, 2.6), P(19, k * 17, 3.6), P(20.8, k * 17, 3.6), P(18.5, k * 1.9, 2.6)], "#b9c2c8");
      poly([P(11, k * 4.9, 1), P(11, k * 6.6, 1), P(11, k * 6.6, 2.7), P(11, k * 4.9, 2.7)], "#33414a");
      poly([P(11, k * 6.6, 1), P(14.6, k * 6.4, 1.2), P(14.6, k * 6.4, 2.6), P(11, k * 6.6, 2.7)], "#dfe5e8");
      poly(
        [P(14.6, k * 5, 1.2), P(14.6, k * 6.4, 1.2), P(14.6, k * 6.4, 2.6), P(14.6, k * 5, 2.6)],
        "#4c5962",
      );
    };
  wing(-near);
  const Q = [];
  for (let i = 0; i < RG.length - 1; i++)
    for (let j = 0; j < 8; j++) {
      const p = (m, n) => {
          const [r, w, y] = RG[m],
            t0 = (n * 45 + 22.5) * rad;
          return P(r, Math.cos(t0) * w, y + Math.sin(t0) * w);
        },
        v = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)];
      Q.push([
        v,
        Math.hypot(
          (v[0][0] + v[2][0]) / 2 - cam.x,
          (v[0][1] + v[2][1]) / 2 - cam.y,
          (v[0][2] + v[2][2]) / 2 - cam.z,
        ),
        j,
      ]);
    }
  Q.sort((m, n) => n[1] - m[1]).forEach(([v, , j]) =>
    poly(v, ["#dbe1e5", "#f4f6f7", "#ffffff", "#f4f6f7", "#dbe1e5", "#b4bdc3", "#a3adb4", "#b4bdc3"][j]),
  );
  poly([P(29, 0, 5.2), P(35, 0, 11.8), P(37.3, 0, 11.8), P(35.6, 0, 5.2)], "#1d7f86");
  for (const k of [-1, 1])
    poly([P(31.5, k * 0.5, 5), P(35.5, k * 6, 5.3), P(37, k * 6, 5.3), P(35.2, k * 0.5, 5)], "#b9c2c8");
  wing(near);
}
/* docking screen on the terminal: distance to go and which way to steer */
const DK = document.createElement("canvas");
DK.width = 300;
DK.height = 190;
let dkT = "";
function dock() {
  if (a.landed) {
    const q = ils(),
      e = -q.al - GS,
      d = q.c - GC,
      near = step >= ix.tin && Math.abs(e) < 14 && d < 75,
      v = near
        ? d < -5
          ? "TOO FAR"
          : a.v < 0.3 && d < 2.5 && Math.abs(e) < 3.5
            ? "OK"
            : d < 1.5
              ? "STOP"
              : Math.round(d) + " m"
        : "",
      w = near && d >= 1.5 && Math.abs(e) > 0.8 ? (e > 0 ? 1 : -1) : 0,
      T = v + w;
    if (T !== dkT) {
      dkT = T;
      const c = DK.getContext("2d");
      c.fillStyle = "#0b0d0f";
      c.fillRect(0, 0, 300, 190);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#ffd21f";
      c.font = 'bold 62px "B612",Arial,sans-serif';
      c.fillText("24", 150, 46);
      c.fillStyle = v === "STOP" || v === "TOO FAR" ? "#ff4a3c" : v === "OK" ? "#3dff7a" : "#ffb020";
      c.font = `bold ${v === "TOO FAR" ? 52 : 72}px "B612",Arial,sans-serif`;
      c.fillText(v, 150, 132);
      c.fillStyle = "#ff4a3c";
      if (w) {
        const x = w > 0 ? 34 : 266;
        c.beginPath();
        c.moveTo(x - w * 24, 46);
        c.lineTo(x + w * 18, 20);
        c.lineTo(x + w * 18, 72);
        c.fill();
      }
    }
  }
  pic(
    DK,
    ...[
      [-3.4, 10.6],
      [3.4, 10.6],
      [-3.4, 6.3],
    ].map(([u, y]) => {
      const q = L32(GS + u, -749.8);
      return [q[0], y, q[1]];
    }),
  );
}
function pic(c, ...P3) {
  const P = P3.map(toCam);
  if (P.some((p) => p[2] < 2)) return;
  const [A0, B0, C0] = P.map((p) => [(F * p[0]) / p[2], (-F * p[1]) / p[2]]),
    W0 = c.width,
    H0 = c.height;
  g.save();
  g.globalAlpha = lightLeft(P[0][2]);
  g.transform(
    (B0[0] - A0[0]) / W0,
    (B0[1] - A0[1]) / W0,
    (C0[0] - A0[0]) / H0,
    (C0[1] - A0[1]) / H0,
    A0[0],
    A0[1],
  );
  g.imageSmoothingQuality = "high";
  g.drawImage(c, 0, 0);
  g.restore();
}
const qL = (s0, c0, ls, lc) =>
    [
      [s0, c0],
      [s0 + ls, c0],
      [s0 + ls, c0 + lc],
      [s0, c0 + lc],
    ].map((q) => L32(...q)),
  qS = (o) => [-1, 1].map((k) => [o.x + (k * o.rx * o.w) / 2, o.z + (k * o.rz * o.w) / 2]);
const bl = (...b) => ({ q: qL(...b), y: b[4], d: () => boxL(...b) }),
  OB = [
    {
      q: qL(1700, -820, 1100, 70),
      y: 0,
      d: () => {
        boxL(1700, -820, 1100, 70, 0, 26, "#dfe4e6", "#a9b6bd");
        if (ils().c > -750) {
          const W = (s1, y1, s2, y2, c, glow) => {
            const p = L32(s1, -749.9),
              q = L32(s2, -749.9);
            poly(
              [
                [p[0], y1, p[1]],
                [q[0], y1, q[1]],
                [q[0], y2, q[1]],
                [p[0], y2, p[1]],
              ],
              c,
              glow,
            );
          };
          W(1703, 11.5, 2797, 18, wx.night ? "#e8c98c" : "#5f7f90", wx.night);
          W(1703, 0, 2797, 3, "#8d9aa2");
          const s1 = -ils().al;
          if (a.y < 60)
            for (
              let x = Math.max(1710, Math.round((s1 - 250) / 10) * 10);
              x < Math.min(2797, s1 + 250);
              x += 10
            )
              W(x - 0.25, 11.5, x + 0.25, 18, "#dfe4e6");
          dock();
        }
      },
    },
    bl(1950, -960, 120, 140, 0, 20, "#d3dadd", "#9fadb5"),
    bl(2450, -960, 120, 140, 0, 20, "#d3dadd", "#9fadb5"),
    bl(1560, -700, 14, 14, 0, 62, "#e2e2e2", "#bcbcbc"),
    bl(1900, 900, 500, 60, 0, 18, "#c9b9a2", "#a8957c"),
    bl(2700, 1000, 400, 60, 0, 24, "#cfc3b0", "#a8957c"),
    ...[2585, 2695, 2750, 2400, 2345].map((x) => ({
      q: qL(x - 17, GC, 34, 37),
      y: 0,
      far: 2500,
      d: () => jet(x),
    })),
    ...[2585, GS, 2695, 2750, 2400, 2345].map((x) =>
      bl(x - (x === GS ? 15 : 8), -749.5, 4, x === GS ? 17 : 21, 3.4, 6.4, "#c3ccd1", "#9aa7ae"),
    ),
  ];
const OM = BX.map((b) => ({
  q: [
    [b[0], b[1]],
    [b[0] + b[2], b[1]],
    [b[0] + b[2], b[1] + b[3]],
    [b[0], b[1] + b[3]],
  ],
  y: b[4],
  d: () => {
    box(...b);
    /* lit windows of the Madrid terminal, on the side of the stands */
    if (wx.night && b[0] === -150 && cam.x > -110)
      for (const y of [5, 11])
        poly(
          [
            [-109.9, y, b[1] + 3],
            [-109.9, y + 2.6, b[1] + 3],
            [-109.9, y + 2.6, b[1] + b[3] - 3],
            [-109.9, y, b[1] + b[3] - 3],
          ],
          "#e8c98c",
          true,
        );
  },
}));
for (const o of SIGNS) (o.x > 2e5 ? OB : OM).push({ q: qS(o), y: 0, far: 1500, d: () => drawSign(o) });
for (const o of [...OB, ...OM]) {
  const n = o.q.length,
    m = [0, 1].map((i) => o.q.reduce((v, p) => v + p[i], 0) / n);
  o.m = m;
  o.e = o.q.map((p, i) => {
    const r = o.q[(i + 1) % n];
    let A = r[1] - p[1],
      B = p[0] - r[0];
    const C = -(A * p[0] + B * p[1]),
      k = A * m[0] + B * m[1] + C > 1e-6 ? -1 : 1,
      l = Math.hypot(A, B);
    return [(A * k) / l, (B * k) / l, (C * k) / l];
  });
}
/* true if p can never hide q from the camera: a side of one of them separates the two */
const under = (p, q) => {
  for (const [A, B, C] of p.e)
    if (A * cam.x + B * cam.z + C >= 0 && q.q.every((v) => A * v[0] + B * v[1] + C >= -0.02)) return true;
  for (const [A, B, C] of q.e)
    if (A * cam.x + B * cam.z + C <= 0 && p.q.every((v) => A * v[0] + B * v[1] + C >= -0.02)) return true;
  return false;
};
function scene(L) {
  let o = L.filter(
    (p) =>
      p.q.some((v) => (v[0] - cam.x) * cam.s + (v[1] - cam.z) * cam.c > 0) &&
      (!p.far || (Math.hypot(p.m[0] - cam.x, p.m[1] - cam.z) < p.far && a.y < 500)),
  )
    .map((p) => [p, Math.hypot(p.m[0] - cam.x, p.m[1] - cam.z) - p.y * 0.01])
    .sort((m, n) => n[1] - m[1])
    .map((p) => p[0]);
  while (o.length) {
    let i = o.findIndex((p, k) =>
      o.every(
        (q, j) =>
          j === k ||
          under(p, q) ||
          (p.m[0] === q.m[0] && p.y < q.y) ||
          (Math.abs(p.m[0] - q.m[0]) < 9 && Math.abs(p.m[1] - q.m[1]) < 9 && p.y < q.y),
      ),
    );
    if (i < 0) i = 0;
    o.splice(i, 1)[0].d();
  }
}
/* scattered cumulus, so the cruise has something moving below */
function clouds() {
  if (a.y < 500 || a.y > 11000) return;
  const C = 6500,
    gx = Math.round(a.x / C),
    gz = Math.round(a.z / C),
    L = [];
  for (let i = gx - 9; i <= gx + 9; i++)
    for (let j = gz - 9; j <= gz + 9; j++) {
      const n = (((i * 37 + j * 91 + i * j * 13) % 17) + 17) % 17;
      if (n > 6) continue;
      const p = toCam([i * C + n * 500, 2300 + n * 60, j * C - n * 430]);
      if (p[2] > 1500 && p[2] < 56000) L.push([p, n]);
    }
  L.sort((m, n) => n[0][2] - m[0][2]).forEach(([p, n]) => {
    const x = (F * p[0]) / p[2],
      y = (-F * p[1]) / p[2],
      r = (F * (900 + n * 130)) / p[2];
    g.fillStyle = `rgba(${wx.night ? "58,68,86" : "255,255,255"},${clamp(1.05 - p[2] / 60000, 0.12, 0.8) * clamp((a.y - 500) / 1500, 0, 1)})`;
    for (const [u, v, w] of [
      [0, 0, 1],
      [-0.75, 0.12, 0.6],
      [0.8, 0.1, 0.65],
      [0.25, -0.18, 0.6],
    ]) {
      g.beginPath();
      g.ellipse(x + u * r, y + v * r, r * w, r * w * 0.32, 0, 0, 7);
      g.fill();
    }
  });
}
const Q32 = (s1, c1, s2, c2, col) =>
  poly(
    [L32(s1, c1), L32(s1, c2), L32(s2, c2), L32(s2, c1)].map((p) => [p[0], 0, p[1]]),
    col,
  );
function runway32() {
  const il0 = ils().al,
    E = Q32,
    w = "#f2f2f2";
  E(-150000, -90000, 150000, -2150, "#3f7fa6");
  E(-150000, -2150, 150000, -2090, "#d9cba0");
  E(-900, -1700, 4100, 420, "#84875a");
  E(0, -30, LN, 30, "#3a3d41");
  E(660, -1362, 3350, -1302, "#3a3d41");
  E(-100, -205, 3400, -180, "#5c6064");
  E(1500, -1000, 3000, -420, "#9a9d9f");
  for (const e of EX) {
    const P = [
      [e, 0],
      [e + 50, -9],
      [e + 110, -42],
      [e + 250, -147],
      [e + 310, -192],
    ];
    for (let i = 0; i < 4; i++) {
      const [s1, c1] = P[i],
        [s2, c2] = P[i + 1],
        l = Math.hypot(s2 - s1, c2 - c1),
        q = -(c2 - c1) / l,
        r = (s2 - s1) / l,
        f = (s, c) => {
          const p = L32(s, c);
          return [p[0], 0, p[1]];
        };
      poly(
        [
          f(s1 - q * 13, c1 - r * 13),
          f(s1 + q * 13, c1 + r * 13),
          f(s2 + q * 13, c2 + r * 13),
          f(s2 - q * 13, c2 - r * 13),
        ],
        "#5c6064",
      );
      poly(
        [
          f(s1 - q * 0.4, c1 - r * 0.4),
          f(s1 + q * 0.4, c1 + r * 0.4),
          f(s2 + q * 0.4, c2 + r * 0.4),
          f(s2 - q * 0.4, c2 - r * 0.4),
        ],
        "#f2c200",
      );
    }
  }
  if (il0 < 9000) {
    E(2466, -425, 2494, -204, "#5c6064");
    for (const k of [-1, 1])
      poly(
        [L32(2480 + k * 14, -204), L32(2480 + k * 44, -204), L32(2480 + k * 14, -234)].map((p) => [
          p[0],
          0,
          p[1],
        ]),
        "#5c6064",
      );
    E(-90, -192.4, 3390, -191.6, "#f2c200");
    for (const R of INS)
      for (let i = 0; i < R.length - 1; i++) {
        const [p, q] = [R[i], R[i + 1]],
          l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          u = (-(q[1] - p[1]) / l) * 0.4,
          v = ((q[0] - p[0]) / l) * 0.4,
          f = (s, c) => {
            const r = L32(s, c);
            return [r[0], 0, r[1]];
          };
        poly(
          [f(p[0] - u, p[1] - v), f(p[0] + u, p[1] + v), f(q[0] + u, q[1] + v), f(q[0] - u, q[1] - v)],
          "#f2c200",
        );
      }
    E(1560, -570.4, 2960, -569.6, "#f2c200");
    for (const x of [2345, 2400, 2585, 2695, 2750]) E(x - 0.3, GC, x + 0.3, -570, "#f2c200");
    for (let x = 2317; x < 2790; x += 55) E(x - 0.2, -742, x + 0.2, -672, "#d8dcde");
    const [x1, z1] = L32(GS - 7, -655);
    if (a.y < 300) paint("24", x1, z1, RH - 90, 0.9, 1.4, "#f2c200");
  }
  for (const e of EX)
    for (const o of [0, 3]) {
      const m = [e + 238 + o * 0.8, -138 - o * 0.6],
        n = [0.6, 0.8],
        f = (u, v) => {
          const p = L32(m[0] + n[0] * u + 0.8 * v, m[1] + n[1] * u - 0.6 * v);
          return [p[0], 0, p[1]];
        };
      poly([f(-13, 0), f(13, 0), f(13, 1.3), f(-13, 1.3)], "#f2c200");
    }
  const il = ils();
  if (il.al < 9000) {
    E(0, -29, LN, -28, w);
    E(0, 28, LN, 29, w);
    E(0, -30, 1.8, 30, w);
    for (let s1 = 120; s1 < LN - 60; s1 += 60) E(s1, -0.6, s1 + 30, 0.6, w);
    if (il.al < 5000) {
      for (let c = -27; c < 27; c += 5.5) if (Math.abs(c + 1.3) > 3) E(8, c, 40, c + 2.6, w);
      for (const q of [-1, 1]) {
        E(400, q * 9, 460, q * 18, w);
        for (const s1 of [150, 300, 600, 750]) E(s1, q * 9, s1 + 23, q * 15, w);
      }
      const [x1, z1] = L32(64, 0),
        [x2, z2] = L32(94, 0);
      paint("R", x1, z1, RH, 2.4, 5, w);
      paint("24", x2, z2, RH, 2.4, 5, w);
    }
  }
  haze();
  if (a.y < 1500) {
    const lt = (s1, c, col, r) => {
      const p = L32(s1, c);
      dot(p[0], 0.4, p[1], col, r, 16000);
    };
    for (let s1 = 0; s1 <= LN; s1 += 60) {
      lt(s1, -31, s1 > LN - 600 ? "#ffc04a" : "#fff6d8");
      lt(s1, 31, s1 > LN - 600 ? "#ffc04a" : "#fff6d8");
    }
    for (let c = -28; c <= 28; c += 4) {
      lt(-2, c, "#3dff7a");
      lt(LN + 2, c, "#ff4438");
    }
    for (let s1 = -900; s1 < 0; s1 += 30) {
      lt(s1, 0, "#fff", 0.45);
      if (s1 > -300) for (const c of [-9, 9]) lt(s1, c, "#ff5a4a");
    }
    for (const s1 of [-300, -150]) for (let c = -15; c <= 15; c += 3) lt(s1, c, "#fff", 0.45);
    const an = Math.atan2(a.y + 5, il.al + 317) / rad;
    [2.5, 2.83, 3.17, 3.5].forEach((q, i) =>
      lt(317, -72 + i * 9, an > [2.5, 2.83, 3.17, 3.5][i] ? "#ffffff" : "#ff2a1f", 1.1),
    );
  }
  if (a.y < 300 && a.landed && step >= ix.tin - 3 && step <= ix.tin) {
    const R = INS[-il.al > 1703 + 330 && step < ix.tin - 2 ? 1 : 0];
    let k = 0;
    for (let i = 0; i < R.length - 1; i++) {
      const l = Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]);
      for (; k < l; k += 15) {
        const q = L32(
          R[i][0] + ((R[i + 1][0] - R[i][0]) * k) / l,
          R[i][1] + ((R[i + 1][1] - R[i][1]) * k) / l,
        );
        dot(q[0], 0.15, q[1], "#2dff6e", 0.3);
      }
      k -= l;
    }
  }
  if (il.al < 20000) {
    windsocks();
    scene(OB);
  }
}
