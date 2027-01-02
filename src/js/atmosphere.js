/* Outside view: what night and fog do to the sky, the ground and everything that stands on it */
"use strict";
const FOG_TOP = 120, // metres above the ground
  VIS = 600;
/* how much fog there is up to a point d metres away. Above the layer only part of the way goes through it */
const fogDepth = (d) => ((3 * d) / VIS) * Math.min(1, FOG_TOP / Math.max(1, cam.y));
/* part of a light that gets through: lights are seen further than anything else */
const lightLeft = (d) => (wx.fog ? Math.exp(-0.2 * fogDepth(d)) : 1);
const fogRGB = () => (wx.night ? [30, 36, 43] : [182, 190, 195]),
  rgba = (c, o) => `rgba(${c.join()},${o})`;
const RGB = {};
const rgb = (h) =>
  (RGB[h] ??= (h.length === 4 ? [...h.slice(1)].map((q) => q + q) : h.slice(1).match(/../g)).map((q) =>
    parseInt(q, 16),
  ));
/* tinted: on while drawing things that stand up. The ground is drawn in plain colours and covered by haze().
   The mountains are higher than the fog: only the night changes them */
let tinted = false,
  hazed = false;
/* the colour of something d metres away. glow: it has its own light */
function tone(col, d, glow) {
  if (!tinted || (!wx.night && !wx.fog)) return col;
  let c = rgb(col);
  if (wx.night && !glow) c = [c[0] * 0.24, c[1] * 0.26, c[2] * 0.34];
  if (wx.fog && tinted !== "mountains") {
    const k = Math.exp(-(glow ? 0.2 : 1) * fogDepth(d));
    c = fogRGB().map((q, i) => q + (c[i] - q) * k);
  }
  return `rgb(${c.map(Math.round).join()})`;
}
function sky(hz, B) {
  const q = g.createLinearGradient(0, hz - VH, 0, hz);
  (wx.night
    ? [
        [0, "#050914"],
        [0.7, "#0c1628"],
        [1, "#1d2a3d"],
      ]
    : [
        [0, "#2f6fbd"],
        [0.7, "#8fc0e8"],
        [1, "#dcebf4"],
      ]
  ).forEach((p) => q.addColorStop(...p));
  g.fillStyle = q;
  g.fillRect(-B, -B * 2, B * 2, B * 2 + hz);
  if (wx.night) stars();
}
/* [heading, height above the horizon, size], all in degrees but the size */
const STARS = Array.from({ length: 220 }, (_, i) => [
  (i * 137.508) % 360,
  3 + ((i * 53) % 71),
  0.5 + ((i * 7) % 5) * 0.16,
]);
function stars() {
  const at = (h, e) =>
    toCam([
      cam.x + Math.sin(h * rad) * Math.cos(e * rad) * 1000,
      cam.y + Math.sin(e * rad) * 1000,
      cam.z + Math.cos(h * rad) * Math.cos(e * rad) * 1000,
    ]);
  const disc = (p, r, col) => {
    if (p[2] < 50) return;
    g.fillStyle = col;
    g.beginPath();
    g.arc((F * p[0]) / p[2], (-F * p[1]) / p[2], r, 0, 7);
    g.fill();
  };
  for (const [h, e, r] of STARS) disc(at(h, e), r, r > 1 ? "#ffffff" : "#aebbd0");
  disc(at(318, 13), 9, "#f1ecd9");
}
/* covers the ground with the dark and the fog. Called once per frame, after the ground and before the lights */
function haze() {
  if (hazed) return;
  hazed = tinted = true;
  if (!wx.night && !wx.fog) return;
  const hz = F * (cam.sp / cam.cp),
    B = VW * 2,
    span = VH * 1.5;
  /* where a point of the ground f metres ahead is on the screen */
  const row = (f) => {
    const z = f * cam.cp - cam.y * cam.sp;
    return z > 0 ? (F * (cam.y * cam.cp + f * cam.sp)) / z : 1e9;
  };
  if (wx.night) {
    /* the aircraft's own lights open a pool in the dark */
    const lit = power()
        ? clamp((s.land ? 0.5 : 0) + (s.nose ? 0.35 : 0), 0, 0.7) * clamp(1.4 - a.y / 90, 0, 1)
        : 0,
      W = 2.2,
      r = VH * 0.42,
      y = Math.min(row(38 + a.y * 9), hz + VH),
      q = g.createRadialGradient(0, y, 0, 0, y, r),
      dark = [5, 9, 19];
    q.addColorStop(0, rgba(dark, 0.84 - lit));
    q.addColorStop(0.45, rgba(dark, 0.84 - lit * 0.7));
    q.addColorStop(1, rgba(dark, 0.84));
    g.save();
    g.beginPath();
    g.rect(-B, hz - 2, B * 2, B * 2);
    g.clip();
    g.scale(W, 1);
    g.fillStyle = q;
    g.fillRect(-B, hz - 2, B * 2, B * 2);
    g.restore();
    towns();
  }
  if (wx.fog) {
    const c = fogRGB(),
      gd = g.createLinearGradient(0, hz, 0, hz + span);
    gd.addColorStop(0, rgba(c, 1));
    for (const f of [9000, 4000, 2200, 1400, 900, 600, 400, 260, 160, 90, 45, 15, 0]) {
      const o = (row(f) - hz) / span;
      if (o > 0 && o < 1) gd.addColorStop(o, rgba(c, 1 - Math.exp(-fogDepth(Math.hypot(f, cam.y)))));
    }
    gd.addColorStop(1, rgba(c, 1 - Math.exp(-fogDepth(cam.y))));
    g.fillStyle = gd;
    g.fillRect(-B, hz - 2, B * 2, B * 2);
    const up = FOG_TOP - cam.y;
    if (up > 0) {
      const sk = g.createLinearGradient(0, hz, 0, hz - VH * 2);
      sk.addColorStop(0, rgba(c, 1));
      for (const e of [1, 3, 7, 14, 25, 40]) {
        const o = (hz - F * Math.tan(clamp(a.pitch - e, -80, 80) * rad)) / (VH * 2);
        if (o > 0 && o < 1) sk.addColorStop(o, rgba(c, 1 - Math.exp((-3 * up) / VIS / Math.sin(e * rad))));
      }
      g.fillStyle = sk;
      g.fillRect(-B, hz - B * 2, B * 2, B * 2);
    }
  }
}
/* at night the towns are groups of lights, and Barcelona a carpet of them */
function towns() {
  const C = 7000,
    gx = Math.round(a.x / C),
    gz = Math.round(a.z / C);
  for (let i = gx - 8; i <= gx + 8; i++)
    for (let j = gz - 8; j <= gz + 8; j++) {
      const n = (((i * 73 + j * 151 + i * j * 7) % 11) + 11) % 11,
        x = i * C,
        z = j * C;
      if (toCam([x, 0, z])[2] < -2500) continue;
      const X = x - R32.x,
        Z = z - R32.z,
        s1 = X * R32.s + Z * R32.c,
        c1 = X * R32.c - Z * R32.s,
        d = Math.hypot(X, Z),
        city = d < 24000;
      if (d < 140000 && c1 < -500) continue; /* the sea */
      if (!city && n > 5) continue;
      for (let k = 0, m = city ? 34 : 10 + n * 2; k < m; k++) {
        const an = k * 2.4 + n,
          r = (city ? 3900 : 1100) * Math.sqrt((k + 0.5) / m),
          px = x + Math.sin(an) * r,
          pz = z + Math.cos(an) * r;
        if (px > -1100 && px < 1500 && pz > -900 && pz < 5000) continue;
        if (city && s1 > -5500 && s1 < 8700) {
          const u = px - R32.x,
            v = pz - R32.z,
            c = u * R32.c - v * R32.s;
          if (c < 1100) continue;
        }
        const p = toCam([px, 4, pz]);
        if (p[2] < 200) continue;
        g.globalAlpha = clamp(1.15 - p[2] / 52000, 0, 0.95);
        g.fillStyle = k % 4 ? "#ffc56e" : "#ffe9c4";
        g.fillRect((F * p[0]) / p[2], (-F * p[1]) / p[2], 1.6, 1.3);
      }
    }
  g.globalAlpha = 1;
}
/* windsocks beside both runways: [x, z] */
const SOCKS = [[-574, 640], [-574, 1900], L32(330, 78), L32(1500, 78)];
function windsocks() {
  const [from, kt] = wind(),
    up = Math.min(1, kt / 20),
    n = (from + 180) * rad,
    ux = Math.sin(n) * (0.25 + 0.75 * up),
    uz = Math.cos(n) * (0.25 + 0.75 * up),
    H = 8;
  for (const [x, z] of SOCKS) {
    if (Math.hypot(x - cam.x, z - cam.z) > 1800) continue;
    /* seen from any side: widths go across the line of sight */
    const sx = cam.c,
      sz = -cam.s,
      at = (l, r, k) => [
        x + ux * l + sx * r * k * 0.3,
        H - l * (1 - up) * 0.8 - l * 0.06 + r * k,
        z + uz * l + sz * r * k * 0.3,
      ];
    poly(
      [
        [x - sx * 0.12, 0, z - sz * 0.12],
        [x + sx * 0.12, 0, z + sz * 0.12],
        [x + sx * 0.12, H + 0.8, z + sz * 0.12],
        [x - sx * 0.12, H + 0.8, z - sz * 0.12],
      ],
      "#d5dade",
    );
    for (let i = 0; i < 5; i++) {
      const l = i * 1.5,
        r0 = 0.85 - i * 0.1,
        r1 = r0 - 0.1;
      poly(
        [at(l, r0, 1), at(l + 1.5, r1, 1), at(l + 1.5, r1, -1), at(l, r0, -1)],
        i % 2 ? "#f4f4f4" : "#ff6a1f",
        true,
      );
    }
  }
}
