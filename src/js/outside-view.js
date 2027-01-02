/* Outside view: render() draws everything seen through the window, and its frame */
"use strict";
function render() {
  const r = cv.getBoundingClientRect(),
    k = Math.min(2, devicePixelRatio || 1);
  if (!r.width) return;
  if (cv.width !== Math.round(r.width * k) || cv.height !== Math.round(r.height * k)) {
    cv.width = Math.round(r.width * k);
    cv.height = Math.round(r.height * k);
  }
  g.setTransform(k, 0, 0, k, 0, 0);
  VW = r.width;
  VH = r.height;
  zm += ((arr() && !a.landed ? 1.4 : 1) - zm) * 0.03;
  F = Math.min(VW * 0.8, VH * 1.75) * zm;
  const h = a.h * rad,
    p = a.pitch * rad;
  cam = { x: a.x, y: 5.5 + a.y, z: a.z, c: Math.cos(h), s: Math.sin(h), cp: Math.cos(p), sp: Math.sin(p) };
  g.save();
  g.translate(VW / 2, VH * 0.5);
  g.rotate(-a.bank * rad);
  const hz = F * Math.tan(p),
    B = VW * 2;
  const sky = g.createLinearGradient(0, hz - VH, 0, hz);
  sky.addColorStop(0, "#2f6fbd");
  sky.addColorStop(0.7, "#8fc0e8");
  sky.addColorStop(1, "#dcebf4");
  g.fillStyle = sky;
  g.fillRect(-B, -B * 2, B * 2, B * 2 + hz);
  const gd = g.createLinearGradient(0, hz, 0, hz + VH * 0.7);
  gd.addColorStop(0, "#b3b49a");
  gd.addColorStop(0.25, "#8e8c60");
  gd.addColorStop(1, "#7b7a4b");
  g.fillStyle = gd;
  g.fillRect(-B, hz - 1, B * 2, B * 2);
  for (let i = 0; i < 60; i++) {
    if (a.x > 380000 && i > 9 && i < 40) continue;
    const z = i * 6 * rad,
      q = (i + 0.9) * 6 * rad,
      m = (i + 2) * 6 * rad,
      H = (700 + ((i * 37) % 11) * 95) * (Math.cos(z - 0.1) > 0.2 ? 1 : 0.35) - a.y * 0.35;
    if (H < 60) continue;
    const D = 30000;
    poly(
      [
        [a.x + Math.sin(z) * D, a.y - 60, a.z + Math.cos(z) * D],
        [a.x + Math.sin(q) * D, a.y + H, a.z + Math.cos(q) * D],
        [a.x + Math.sin(m) * D, a.y - 60, a.z + Math.cos(m) * D],
      ],
      i % 2 ? "#8fa3bd" : "#9db0c6",
    );
  }
  const nearB = Math.hypot(a.x - R32.x, a.z - R32.z) < 140000,
    q = 420,
    gx = Math.round(a.x / q),
    gz = Math.round(a.z / q),
    N = Math.min(20, 9 + Math.round(a.y / 80));
  for (let i = gx - N; i <= gx + N; i++)
    for (let j = gz - N; j <= gz + N; j++) {
      const n = (((i * 73 + j * 151 + i * j * 7) % 11) + 11) % 11;
      if (n > 3) continue;
      const x = i * q,
        z = j * q;
      if (x > -1100 && x < 1500 && z > -900 && z < 5000) continue;
      if (nearB) {
        const X = x - R32.x,
          Z = z - R32.z,
          s1 = X * R32.s + Z * R32.c,
          c1 = X * R32.c - Z * R32.s;
        if (c1 < -1500 || (s1 > -1500 && s1 < 4700 && c1 < 1000)) continue;
      }
      if ((x - a.x) * cam.s + (z - a.z) * cam.c < -500) continue;
      flat(x, z, x + 370, z + 370, COL[n]);
    }
  if (nearB) runway32();
  if (Math.hypot(a.x, a.z) < 36000) {
    flat(-200, -250, 260, 330, "#8f9294");
    flat(-505, 274, -200, 326, "#7c7f78");
    poly(
      [
        [-470, 0, 326],
        [-430, 0, 326],
        [-470, 0, 366],
      ],
      "#5c6064",
    );
    poly(
      [
        [-470, 0, 274],
        [-430, 0, 274],
        [-470, 0, 234],
      ],
      "#5c6064",
    );
    flat(-530, 140, -470, 4320, "#3a3d41");
    flat(1180, 300, 1240, 3800, "#3a3d41");
    flat(-470, 605, -380, 635, "#5c6064");
    flat(-400, 330, -375, 4000, "#5c6064");
    for (let z = 290; z < 4200; z += 60) flat(-500.6, z, -499.4, z + 30, "#f2f2f2");
    flat(-529, 140, -528, 4320, "#e6e6e6");
    flat(-472, 140, -471, 4320, "#e6e6e6");
    for (let x = -525; x < -476; x += 5.5) if (Math.abs(x + 500) > 3) flat(x, 170, x + 2.6, 205, "#f2f2f2");
    for (const z of [560, 700, 850]) for (const x of [-515, -491]) flat(x, z, x + 6, z + 45, "#f2f2f2");
    flat(105, -90, 135, 315, "#5c6064");
    flat(-500, 285, 135, 315, "#5c6064");
    flat(119.6, -70, 120.4, 301, "#f2c200");
    flat(-500, 299.6, 120, 300.4, "#f2c200");
    flat(0, -0.4, 120, 0.4, "#f2c200");
    for (const [x0, z0, t0] of [
      [85, 265, 0],
      [-465, 335, 180],
    ])
      for (let i = 0; i < 8; i++) {
        const f = (j, r) => {
          const t = (t0 + j * 11.25) * rad;
          return [x0 + Math.cos(t) * r, 0, z0 + Math.sin(t) * r];
        };
        poly([f(i, 34.6), f(i, 35.4), f(i + 1, 35.4), f(i + 1, 34.6)], "#f2c200");
      }
    for (let i = 0; i < 2; i++) flat(-420 - i * 3, 285, -418.6 - i * 3, 315, "#f2c200");
    if (a.y < 700) {
      paint("36", -500, 258, 0, 2.4, 5, "#f2f2f2");
      paint("L", -500, 226, 0, 2.4, 5, "#f2f2f2");
      paint("18", -500, 4258, 180, 2.4, 5, "#f2f2f2");
      paint("R", -500, 4290, 180, 2.4, 5, "#f2f2f2");
      flat(-415, 290.5, -409, 298.5, "#c8171e");
      paint("36L", -412, 294.5, 270, 0.62, 0.95, "#fff");
      flat(-415, 301.5, -409, 309.5, "#c8171e");
      paint("36L", -412, 305.5, 270, 0.62, 0.95, "#fff");
    }
    if (a.y < 900) {
      for (let z = 140; z < 4320; z += 60) {
        dot(-532, 0.5, z, "#fff6d8");
        dot(-468, 0.5, z, "#fff6d8");
      }
      for (let x = -400; x < 100; x += 30) {
        dot(x, 0.5, 283, "#5b8cff");
        dot(x, 0.5, 317, "#5b8cff");
      }
      for (let x = -528; x < -470; x += 6) dot(x, 0.5, 138, "#3dff7a");
      dot(-419, 0.8, 283, "#ffb020", 0.8);
      dot(-419, 0.8, 317, "#ffb020", 0.8);
    }
    scene(OM);
  }
  clouds();
  g.restore();
  frame();
}
function shape(c, ...p) {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g[i ? "lineTo" : "moveTo"](p[i] * VW, p[i + 1] * VH);
  g.closePath();
  g.fill();
}
function frame() {
  const fr = g.createLinearGradient(0, 0, 0, VH);
  fr.addColorStop(0, "#59636a");
  fr.addColorStop(1, "#353d43");
  shape(fr, 0, 0, 1, 0, 1, 0.07, 0.72, 0.055, 0.5, 0.05, 0.28, 0.055, 0, 0.07);
  shape(fr, 0.135, 0.05, 0.165, 0.05, 0.055, 1, 0.01, 1);
  shape(fr, 0.865, 0.05, 0.835, 0.05, 0.945, 1, 0.99, 1); /* side posts */
  shape(fr, 0.625, 0.045, 0.648, 0.045, 0.668, 1, 0.636, 1); /* centre post seen from the left seat */
  g.strokeStyle = "#15191c";
  g.lineWidth = 2;
  for (const p of [
    [0.165, 0.06, 0.055, 1],
    [0.835, 0.06, 0.945, 1],
    [0.625, 0.05, 0.636, 1],
    [0.648, 0.05, 0.668, 1],
  ]) {
    g.beginPath();
    g.moveTo(p[0] * VW, p[1] * VH);
    g.lineTo(p[2] * VW, p[3] * VH);
    g.stroke();
  }
  g.strokeStyle = "#1a1e21";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(VW * 0.6, VH * 0.95);
  g.lineTo(VW * 0.47, VH * 0.8);
  g.moveTo(VW * 0.7, VH * 0.95);
  g.lineTo(VW * 0.79, VH * 0.8);
  g.stroke();
  const y = VH * 0.87;
  g.fillStyle = "#1a1e21";
  g.beginPath();
  g.moveTo(0, VH);
  g.lineTo(0, y + VH * 0.06);
  g.quadraticCurveTo(VW * 0.5, y - VH * 0.06, VW, y + VH * 0.06);
  g.lineTo(VW, VH);
  g.fill();
  g.fillStyle = "#2c3236";
  g.fillRect(VW * 0.618, 0, VW * 0.036, VH * 0.1);
}
