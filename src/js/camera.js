/* Outside view: camera and basic 3D shapes */
"use strict";
const cv = $("view"),
  g = cv.getContext("2d");
let VW,
  VH,
  F,
  cam,
  zm = 1;
const toCam = ([x, y, z]) => {
  const dx = x - cam.x,
    dy = y - cam.y,
    dz = z - cam.z,
    rx = dx * cam.c - dz * cam.s,
    fz = dx * cam.s + dz * cam.c;
  return [rx, dy * cam.cp - fz * cam.sp, fz * cam.cp + dy * cam.sp];
};
/* glow: it has its own light, so the night does not darken it */
function poly(pts, col, glow) {
  const c = pts.map(toCam),
    o = [];
  for (let i = 0; i < c.length; i++) {
    const p = c[i],
      q = c[(i + 1) % c.length],
      a1 = p[2] > 1,
      b1 = q[2] > 1;
    if (a1) o.push(p);
    if (a1 !== b1) {
      const f = (1 - p[2]) / (q[2] - p[2]);
      o.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 1]);
    }
  }
  if (o.length < 3) return;
  g.fillStyle = tone(col, o.reduce((m, p) => m + p[2], 0) / o.length, glow);
  g.beginPath();
  o.forEach((p, i) => g[i ? "lineTo" : "moveTo"]((F * p[0]) / p[2], (-F * p[1]) / p[2]));
  g.fill();
}
const flat = (x1, z1, x2, z2, col) =>
  poly(
    [
      [x1, 0, z1],
      [x2, 0, z1],
      [x2, 0, z2],
      [x1, 0, z2],
    ],
    col,
  );
function dot(x, y, z, col, r = 0.35, far = 3500) {
  const p = toCam([x, y, z]);
  if (p[2] < 2 || p[2] > far * (wx.night ? 2.5 : 1)) return;
  g.globalAlpha = lightLeft(p[2]);
  g.fillStyle = col;
  g.beginPath();
  g.arc((F * p[0]) / p[2], (-F * p[1]) / p[2], clamp((F * r) / p[2], p[2] > 3500 ? 0.55 : 0.8, 4), 0, 7);
  g.fill();
  g.globalAlpha = 1;
}
function box(x, z, w, dp, y0, y1, c1, c2) {
  const X = x + w,
    Z = z + dp,
    fs = [
      [
        [x, y0, z],
        [X, y0, z],
        [X, y1, z],
        [x, y1, z],
      ],
      [
        [x, y0, Z],
        [X, y0, Z],
        [X, y1, Z],
        [x, y1, Z],
      ],
      [
        [x, y0, z],
        [x, y0, Z],
        [x, y1, Z],
        [x, y1, z],
      ],
      [
        [X, y0, z],
        [X, y0, Z],
        [X, y1, Z],
        [X, y1, z],
      ],
    ];
  const far = (f) => f.reduce((m, p) => m + Math.hypot(p[0] - cam.x, p[2] - cam.z), 0);
  fs.map((f, i) => [f, i, far(f)])
    .sort((p, q) => q[2] - p[2])
    .forEach(([f, i]) => poly(f, i < 2 ? c1 : c2));
  if (cam.y > y1)
    poly(
      [
        [x, y1, z],
        [X, y1, z],
        [X, y1, Z],
        [x, y1, Z],
      ],
      c1,
    );
}
