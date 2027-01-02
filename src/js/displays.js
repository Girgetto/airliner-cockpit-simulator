/* The cockpit screens (PFD, ND, engines, systems), drawn in 300x300 units */
"use strict";
const G = "#2fe36b",
  C = "#3fd3ff",
  A = "#ffa21f",
  W = "#fff",
  M = "#ff6bff",
  Y = "#ffe02e",
  RD = "#ff3b30";
function disp(id, fn, dark) {
  const c = $(id),
    r = c.clientWidth;
  if (!r) return;
  const k = Math.min(2.5, devicePixelRatio || 1),
    px = Math.round(r * k);
  if (c.width !== px) c.width = c.height = px;
  const g = c.getContext("2d");
  g.setTransform(px / 300, 0, 0, px / 300, 0, 0);
  g.fillStyle = "#020304";
  g.fillRect(0, 0, 300, 300);
  if (!power() || dark) return;
  g.lineWidth = 1.6;
  g.textBaseline = "middle";
  fn(g);
}
const tx = (g, s, x, y, col = W, sz = 12, al = "center", m) => {
  g.fillStyle = col;
  g.font = `${sz}px "B612${m ? " Mono" : ""}"`;
  g.textAlign = al;
  g.fillText(s, x, y);
};
const ln = (g, col, ...p) => {
  g.strokeStyle = col;
  g.beginPath();
  for (let i = 0; i < p.length; i += 2) g[i ? "lineTo" : "moveTo"](p[i], p[i + 1]);
  g.stroke();
};
const clip = (g, x, y, w, h, f) => {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  f();
  g.restore();
};
/* green diamond: where the aircraft is really going, next to where the nose points */
const drift = () => dif(overGround()[0], a.h);
const diamond = (g, x, y) => ln(g, G, x, y - 5, x + 4, y, x, y + 5, x - 4, y, x, y - 5);
function PFD(g) {
  const att = t.ir > 15,
    hok = t.ir >= 100,
    cx = 138,
    cy = 145,
    k = 3.7;
  /* FMA */
  for (const x of [58, 118, 178, 232]) ln(g, "#9aa4aa", x, 3, x, 40);
  const T = thr(),
    air1 = a.y > 0,
    on = thrust();
  if (on && step >= ix.to) {
    if (to()) {
      g.strokeStyle = W;
      g.strokeRect(6, 4, 46, 28);
      tx(g, "MAN", 29, 11, W, 11);
      tx(g, T === "TOGA" ? "TOGA" : "FLX 55", 29, 24, W, 11);
    } else if (T === "CLB" && a.athr)
      tx(
        g,
        a.ap && a.gsC && a.y < 9 ? "THR IDLE" : a.v < spdT() - 4 && !arr() ? "THR CLB" : "SPEED",
        29,
        11,
        G,
        11,
      );
    else if (T !== "IDLE") tx(g, "MAN THR", 29, 11, W, 10);
    else tx(g, "IDLE", 29, 11, W, 11);
    if (air1 || to()) {
      const e = a.sAlt - alt();
      if (a.landed || (a.gsC && a.y < 122)) {
        tx(g, a.landed ? "ROLL OUT" : a.y < 15 && a.ap ? "FLARE" : "LAND", 118, 11, G, 11);
      } else {
        tx(
          g,
          a.gsC
            ? "G/S"
            : Math.abs(e) < 60
              ? "ALT"
              : a.sVs != null
                ? "V/S"
                : a.y < 300 && !a.ap
                  ? "SRS"
                  : e > 0
                    ? "CLB"
                    : "DES",
          88,
          11,
          G,
          11,
        );
        if (a.appr && !a.gsC && !a.locOnly) tx(g, "G/S", 88, 25, C, 11);
        else if (Math.abs(e) >= 60 && !a.gsC) tx(g, "ALT", 88, 25, C, 11);
        tx(g, air1 ? (a.locC ? "LOC" : a.sHdg != null ? "HDG" : "NAV") : "RWY", 148, 11, G, 11);
        if (!air1) tx(g, "NAV", 148, 25, C, 11);
        else if (a.appr && !a.locC) tx(g, "LOC", 148, 25, C, 11);
      }
    }
    if (a.appr && !a.locOnly) {
      tx(g, a.ap ? "CAT 3" : "CAT 1", 205, 11, W, 10);
      if (a.ap) tx(g, a.ap2 ? "DUAL" : "SINGLE", 205, 23, W, 10);
    }
  }
  if (a.ap) tx(g, a.ap2 ? "AP1+2" : "AP1", 266, 8, W, 10);
  if (a.fd) tx(g, "1 FD 2", 266, 20, W, 10);
  if (a.athr && a.lev > 0.6) tx(g, "A/THR", 266, 32, to() ? C : W, 10);
  /* attitude */
  if (att) {
    g.save();
    g.beginPath();
    g.moveTo(cx - 44, cy - 68);
    g.quadraticCurveTo(cx, cy - 96, cx + 44, cy - 68);
    g.lineTo(cx + 60, cy - 40);
    g.lineTo(cx + 60, cy + 40);
    g.lineTo(cx + 44, cy + 68);
    g.quadraticCurveTo(cx, cy + 96, cx - 44, cy + 68);
    g.lineTo(cx - 60, cy + 40);
    g.lineTo(cx - 60, cy - 40);
    g.closePath();
    g.clip();
    g.translate(cx, cy);
    g.rotate(-a.bank * rad);
    g.translate(0, a.pitch * k);
    g.fillStyle = "#1f9ae0";
    g.fillRect(-200, -400, 400, 400);
    g.fillStyle = "#7a4a26";
    g.fillRect(-200, 0, 400, 400);
    ln(g, W, -200, 0, 200, 0);
    for (let p = -30; p <= 30; p += 2.5) {
      if (!p || Math.abs(p - a.pitch) > 17) continue;
      const w = p % 10 === 0 ? 24 : p % 5 === 0 ? 12 : 6;
      ln(g, W, -w, -p * k, w, -p * k);
      if (p % 10 === 0) {
        tx(g, Math.abs(p), -33, -p * k, W, 10);
        tx(g, Math.abs(p), 33, -p * k, W, 10);
      }
    }
    g.restore();
    g.save();
    g.translate(cx, cy);
    for (const b of [-45, -30, -20, -10, 10, 20, 30, 45]) {
      const q = b * rad,
        l = Math.abs(b) === 30 ? 9 : 5;
      ln(g, W, Math.sin(q) * 82, -Math.cos(q) * 82, Math.sin(q) * (82 + l), -Math.cos(q) * (82 + l));
    }
    ln(g, Y, -5, -91, 5, -91, 0, -83, -5, -91);
    g.rotate(-a.bank * rad);
    ln(g, Y, -5, -72, 5, -72, 0, -80, -5, -72);
    ln(
      g,
      Y,
      -7 - a.slip * 9,
      -65,
      7 - a.slip * 9,
      -65,
      5 - a.slip * 9,
      -70,
      -5 - a.slip * 9,
      -70,
      -7 - a.slip * 9,
      -65,
    );
    g.restore();
    if (a.fd && on && (air1 || (to() && !arr()))) {
      const il = ils(),
        dh = clamp(dif(steerTo(il, Math.max(40, a.v * 0.514)), a.h) * 1.8, -25, 25) - a.bank,
        e = a.sAlt - alt(),
        pp = a.gsC
          ? (a.y < 15 ? -1 : -3 + clamp((il.gh - a.y) * 0.06, -2, 2)) + aoa()
          : a.y < 400 && !arr()
            ? 15
            : clamp(e / 300, -6, 9) + aoa();
      const x = cx + clamp(dh, -20, 20) * 1.6,
        y = cy - clamp(pp - a.pitch, -10, 10) * k;
      if (a.v > 80) {
        g.lineWidth = 2.4;
        ln(g, G, x, cy - 38, x, cy + 38);
        ln(g, G, cx - 38, y, cx + 38, y);
        g.lineWidth = 1.6;
      }
    }
    for (const q of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + q * 54, cy - 3);
      g.lineTo(cx + q * 26, cy - 3);
      g.lineTo(cx + q * 26, cy + 11);
      g.lineTo(cx + q * 32, cy + 11);
      g.lineTo(cx + q * 32, cy + 3);
      g.lineTo(cx + q * 54, cy + 3);
      g.closePath();
      g.fillStyle = "#000";
      g.fill();
      g.strokeStyle = Y;
      g.stroke();
    }
    g.fillStyle = "#000";
    g.fillRect(cx - 3, cy - 3, 6, 6);
    g.strokeStyle = Y;
    g.strokeRect(cx - 3, cy - 3, 6, 6);
    const ra = a.y * 3.281;
    if (ra < 2500 && step >= ix.taxi)
      tx(
        g,
        ra < 50 ? Math.round(ra) : Math.round(ra / 10) * 10,
        cx,
        cy + (arr() ? 68 : 77),
        ra < 400 ? A : G,
        14,
      );
  } else tx(g, "ATT", cx, cy, RD, 22);
  if (arr() && !a.landed && att) {
    const il = ils(),
      D = (x, y) => {
        g.fillStyle = M;
        g.beginPath();
        g.moveTo(x - 5, y);
        g.lineTo(x, y - 6);
        g.lineTo(x + 5, y);
        g.lineTo(x, y + 6);
        g.fill();
      };
    g.strokeStyle = W;
    for (const q of [-2, -1, 1, 2]) {
      g.beginPath();
      g.arc(cx + q * 24, cy + 87, 2.2, 0, 7);
      g.stroke();
      g.beginPath();
      g.arc(204, cy + q * 28, 2.2, 0, 7);
      g.stroke();
    }
    ln(g, Y, cx, cy + 81, cx, cy + 93);
    ln(g, Y, 199, cy, 209, cy);
    D(cx - clamp(il.loc / 0.8, -2.2, 2.2) * 24, cy + 87);
    if (il.al > -250) D(204, cy + clamp(il.gs / 0.4, -2.2, 2.2) * 28);
    tx(g, "BCA", 6, 262, M, 11, "left");
    tx(g, "109.50", 6, 275, M, 11, "left");
    tx(g, il.dme.toFixed(1) + " NM", 6, 288, M, 11, "left");
  }
  /* speed */
  const vy = (v) => cy - (v - a.v) * 1.9,
    V = Math.max(30, a.v);
  clip(g, 8, 62, 54, 166, () => {
    g.fillStyle = "#4b555c";
    g.fillRect(12, 62, 36, 166);
    const y2 = (v) => cy - (v - V) * 1.9;
    for (let v = 30; v < 400; v += 10) {
      const y = y2(v);
      if (y < 55 || y > 235) continue;
      ln(g, W, 42, y, 48, y);
      if (v % 20 === 0) tx(g, String(v).padStart(3, "0"), 39, y, W, 12, "right");
    }
    const vm = vfe();
    for (let y = y2(vm); y > 55; y -= 9) {
      g.fillStyle = RD;
      g.fillRect(49, y - 5, 5, 5);
    }
    if (a.y > 0) {
      g.strokeStyle = A;
      g.strokeRect(49, y2(vst() * 1.07), 3, 90);
      g.fillStyle = RD;
      g.fillRect(49, y2(vst()), 4, 90);
    }
    if (step <= ix.to && fm.v1 && fm.vr) {
      tx(g, "1", 55, y2(135), C, 13);
      g.strokeStyle = C;
      g.beginPath();
      g.arc(54, y2(140), 3.4, 0, 7);
      g.stroke();
    }
    const tv = spdT();
    if (a.y > 0) {
      const y = clamp(y2(tv), 66, 224);
      g.fillStyle = a.sSpd != null ? C : M;
      g.beginPath();
      g.moveTo(48, y);
      g.lineTo(60, y - 6);
      g.lineTo(60, y + 6);
      g.fill();
    }
    if (Math.abs(a.acc) > 0.25 && a.v > 35) {
      const y = clamp(cy - a.acc * 19, 68, 222);
      ln(g, Y, 45, cy, 45, y);
      const q = a.acc > 0 ? 5 : -5;
      ln(g, Y, 42, y + q, 45, y, 48, y + q);
    }
  });
  ln(g, W, 12, 62, 54, 62);
  ln(g, W, 48, 62, 48, 228);
  if (V < 82) {
  } else ln(g, W, 12, 228, 54, 228);
  g.lineWidth = 2.6;
  ln(g, Y, 6, cy, 12, cy);
  ln(g, Y, 40, cy, 52, cy);
  g.lineWidth = 1.6;
  /* altitude */
  const al = alt();
  clip(g, 210, 62, 46, 166, () => {
    g.fillStyle = "#4b555c";
    g.fillRect(214, 62, 32, 166);
    for (let q = Math.floor(al / 100) * 100 - 700; q < al + 700; q += 100) {
      const y = cy - (q - al) * 0.15;
      ln(g, W, 241, y, 246, y);
      if (q % 500 === 0) tx(g, String(q / 100).padStart(3, "0"), 228, y, W, 12);
    }
    const y = cy - (a.sAlt - al) * 0.15;
    if (y > 62 && y < 228) {
      g.strokeStyle = C;
      g.strokeRect(212, y - 12, 8, 24);
    }
    const gy = cy + (al - a.el) * 0.15;
    if (gy < 228) {
      g.fillStyle = RD;
      g.fillRect(247, gy, 4, 200);
    }
  });
  ln(g, W, 214, 62, 250, 62);
  ln(g, W, 214, 228, 250, 228);
  ln(g, W, 246, 62, 246, 228);
  g.fillStyle = "#000";
  g.fillRect(212, cy - 10, 30, 20);
  g.fillRect(240, cy - 16, 19, 32);
  g.strokeStyle = Y;
  g.beginPath();
  g.moveTo(212, cy - 10);
  g.lineTo(240, cy - 10);
  g.lineTo(240, cy - 16);
  g.lineTo(259, cy - 16);
  g.lineTo(259, cy + 16);
  g.lineTo(240, cy + 16);
  g.lineTo(240, cy + 10);
  g.lineTo(212, cy + 10);
  g.stroke();
  tx(g, Math.floor(al / 100), 239, cy, G, 15, "right");
  clip(g, 240, cy - 15, 19, 30, () => {
    const r = al % 100,
      b = Math.floor(r / 20) * 20;
    for (let i = -1; i < 3; i++)
      tx(g, String((b + i * 20 + 100) % 100).padStart(2, "0"), 249.5, cy - (b + i * 20 - r) * 0.7, G, 12);
  });
  if (Math.abs(a.sAlt - al) > 540) tx(g, String(a.sAlt).padStart(5, "0"), 230, a.sAlt > al ? 54 : 236, C, 12);
  if (alt() > 13000) tx(g, "STD", 236, 250, C, 14, "left");
  else {
    tx(g, "QNH", 216, 250, W, 11, "left");
    tx(g, "1018", 244, 250, C, 12, "left");
  }
  /* V/S */
  g.fillStyle = "#4b555c";
  g.beginPath();
  g.moveTo(266, 72);
  g.lineTo(278, 72);
  g.lineTo(290, 105);
  g.lineTo(290, 185);
  g.lineTo(278, 218);
  g.lineTo(266, 218);
  g.fill();
  const vp = (v) => {
    const q = Math.abs(v),
      h = q < 1000 ? q * 0.036 : q < 2000 ? 36 + (q - 1000) * 0.018 : 54 + Math.min(4000, q - 2000) * 0.0035;
    return cy - Math.sign(v) * h;
  };
  for (const v of [-6000, -2000, -1000, 0, 1000, 2000, 6000]) {
    ln(g, W, 266, vp(v), 271, vp(v));
    if (v) tx(g, Math.abs(v) / 1000, 262, vp(v), W, 8);
  }
  g.lineWidth = 2.4;
  ln(g, G, 271, vp(a.vs), 296, cy + (vp(a.vs) - cy) * 0.6);
  g.lineWidth = 1.6;
  if (Math.abs(a.vs) > 200)
    tx(g, Math.round(Math.abs(a.vs) / 100), 286, vp(a.vs) + (a.vs > 0 ? -10 : 10), G, 10);
  /* heading */
  if (hok)
    clip(g, 74, 250, 128, 30, () => {
      g.fillStyle = "#4b555c";
      g.fillRect(74, 254, 128, 24);
      if (wx.cross && a.y > 0) diamond(g, cx + clamp(drift() * 3.6, -60, 60), 259);
      for (let h = -30; h <= 30; h++) {
        const q = Math.round(a.h) + h,
          x = cx + (q - a.h) * 3.6;
        if (q % 5 === 0) {
          ln(g, W, x, 254, x, q % 10 ? 258 : 261);
          if (q % 10 === 0) tx(g, ((q + 360) % 360) / 10, x, 269, W, q % 30 ? 10 : 13);
        }
      }
      if (a.sHdg != null) {
        const x = cx + clamp(dif(a.sHdg, a.h) * 3.6, -60, 60);
        ln(g, C, x - 5, 251, x + 5, 251, x, 256, x - 5, 251);
      }
    });
  else tx(g, "HDG", cx, 265, RD, 14);
  ln(g, W, 74, 278, 74, 254, 202, 254, 202, 278);
  g.lineWidth = 3;
  ln(g, Y, cx, 248, cx, 260);
  g.lineWidth = 1.6;
}
function ND(g) {
  const cx = 150,
    cy = 250,
    R0 = 188,
    hok = t.ir >= 100;
  tx(g, "GS", 8, 10, W, 11, "left");
  tx(
    g,
    String(Math.round(wx.cross && a.y > 0 ? overGround()[1] / 0.514 : a.v * (a.y > 0 ? tas() : 1))).padStart(
      3,
      "0",
    ),
    28,
    10,
    G,
    13,
    "left",
  );
  tx(g, "TAS", 60, 10, W, 11, "left");
  tx(g, a.v > 60 ? Math.round(a.v * tas()) : "---", 88, 10, G, 13, "left");
  if (a.v > 60) {
    const [from, kt] = wind();
    tx(g, kt ? from + "/" + kt : "---/--", 8, 26, G, 12, "left");
    g.save();
    g.globalAlpha = kt ? 1 : 0;
    g.translate(17, 42);
    g.rotate((from + 180 - a.h) * rad);
    ln(g, G, 0, 8, 0, -8, -3, -4);
    ln(g, G, 0, -8, 3, -4);
    g.restore();
  }
  if (!hok) {
    tx(g, "HDG", cx, 120, RD, 22);
    tx(g, "MAP NOT AVAIL", cx, 160, RD, 14);
    return;
  }
  const AR = arr(),
    RT = AR || fm.sid ? route() : [],
    w = RT[a.wp];
  if (w) {
    tx(g, w[0], 292, 10, W, 13, "right");
    tx(g, String(Math.round(brg(w)) % 360).padStart(3, "0") + "°", 292, 26, G, 12, "right");
    tx(g, dist(w).toFixed(1), 266, 42, G, 13, "right");
    tx(g, "NM", 292, 42, C, 11, "right");
  }
  clip(g, 0, 50, 300, 250, () => {
    g.strokeStyle = W;
    g.beginPath();
    g.arc(cx, cy, R0, Math.PI, 2 * Math.PI);
    g.stroke();
    g.setLineDash([5, 5]);
    for (const q of [0.25, 0.5, 0.75]) {
      g.beginPath();
      g.arc(cx, cy, R0 * q, Math.PI * 1.08, Math.PI * 1.92);
      g.strokeStyle = "#8d979d";
      g.stroke();
    }
    g.setLineDash([]);
    for (let h = 0; h < 360; h += 5) {
      const q = dif(h, a.h);
      if (Math.abs(q) > 75) continue;
      const r = q * rad,
        l = h % 10 ? 4 : 8;
      ln(
        g,
        W,
        cx + Math.sin(r) * R0,
        cy - Math.cos(r) * R0,
        cx + Math.sin(r) * (R0 + l),
        cy - Math.cos(r) * (R0 + l),
      );
      if (h % 10 === 0 && Math.abs(q) < 50) {
        g.save();
        g.translate(cx + Math.sin(r) * (R0 + 16), cy - Math.cos(r) * (R0 + 16));
        g.rotate(r);
        tx(g, h / 10, 0, 0, W, h % 30 ? 9 : 13);
        g.restore();
      }
    }
    for (const q of [0.5, 0.75]) {
      const x = cx - Math.sin(1.05) * R0 * q,
        y = cy - Math.cos(1.05) * R0 * q;
      tx(g, range * q, x - 6, y, C, 10);
    }
    const P = (x, z) => {
      const dx = (x - a.x) / NM,
        dz = (z - a.z) / NM,
        c = Math.cos(a.h * rad),
        n = Math.sin(a.h * rad),
        k = R0 / range;
      return [cx + (dx * c - dz * n) * k, cy - (dx * n + dz * c) * k];
    };
    g.save();
    g.beginPath();
    g.arc(cx, cy, R0 - 1, 0, 7);
    g.clip();
    g.lineWidth = 2;
    for (const x of [-72, 72])
      AR
        ? ln(g, W, ...P(...L32(0, x)), ...P(...L32(LN, x)))
        : ln(g, W, ...P(-500 + x, 140), ...P(-500 + x, 4320));
    const pts = [AR ? L32(-20 * NM, 0) : [-500, 4320], ...RT.map((q) => [q[1], q[2]])].map((q) => P(...q));
    const from =
      a.y > 0 && a.sHdg == null && w && !a.locC ? [[cx, cy], ...pts.slice(a.wp + 1)] : pts.slice(a.wp);
    if (a.sHdg != null) g.setLineDash([7, 5]);
    ln(g, G, ...from.flat());
    g.setLineDash([]);
    RT.forEach((q, i) => {
      const [x, y] = P(q[1], q[2]),
        c = i === a.wp ? W : G;
      ln(g, c, x, y - 5, x + 5, y, x, y + 5, x - 5, y, x, y - 5);
      tx(g, q[0], x + 9, y - 7, c, 11, "left");
    });
    if (!AR) tx(g, "LEMD36L", P(-500, 1500)[0] + 12, P(-500, 1500)[1], W, 10, "left");
    g.restore();
    if (wx.cross && a.y > 0)
      diamond(g, cx + Math.sin(drift() * rad) * (R0 - 6), cy - Math.cos(drift() * rad) * (R0 - 6));
    if (a.sHdg != null) {
      const r = dif(a.sHdg, a.h) * rad;
      ln(g, C, cx, cy, cx + Math.sin(r) * R0, cy - Math.cos(r) * R0);
    }
    g.lineWidth = 1.6;
  });
  g.lineWidth = 3;
  ln(g, Y, cx, cy - R0 - 8, cx, cy - R0 + 8);
  ln(g, Y, cx, cy - 10, cx, cy + 14);
  ln(g, Y, cx - 13, cy, cx + 13, cy);
  ln(g, Y, cx - 5, cy + 12, cx + 5, cy + 12);
  g.lineWidth = 1.6;
  tx(g, AR ? "ILS24R" : fm.sid && a.wp < 5 ? "PINAR4N" : "", 8, 290, G, 11, "left");
}
function gauge(g, x, y, r, f, col, red, txt, dec) {
  const a0 = Math.PI * 0.95,
    sp = Math.PI * 1.15;
  g.strokeStyle = W;
  g.beginPath();
  g.arc(x, y, r, a0, a0 + sp * red);
  g.stroke();
  g.strokeStyle = RD;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, r, a0 + sp * red, a0 + sp);
  g.stroke();
  for (let i = 0; i <= 5; i++) {
    const q = a0 + (sp * red * i) / 5;
    g.lineWidth = 1.4;
    ln(g, W, x + Math.cos(q) * r, y + Math.sin(q) * r, x + Math.cos(q) * (r - 5), y + Math.sin(q) * (r - 5));
  }
  const q = a0 + sp * clamp(f, 0, 1);
  g.lineWidth = 3;
  ln(
    g,
    col,
    x + Math.cos(q) * r * 0.35,
    y + Math.sin(q) * r * 0.35,
    x + Math.cos(q) * (r + 4),
    y + Math.sin(q) * (r + 4),
  );
  g.lineWidth = 1.4;
  if (dec) {
    g.fillStyle = "#020304";
    g.fillRect(x - 4, y + 3, 42, 17);
    g.strokeStyle = "#8d979d";
    g.strokeRect(x - 4, y + 3, 42, 17);
    tx(g, txt, x + 35, y + 12, col, 14, "right");
  } else tx(g, txt, x + 18, y + 10, col, 14, "right");
}
function EWD(g) {
  const e = [E(1), E(2)],
    X = [62, 182];
  e.forEach((q, i) => {
    const on = s["m" + (i + 1)] || q.v > 0,
      c = on ? G : A;
    gauge(g, X[i], 44, 33, q.N1 / 110, c, 0.93, on ? q.N1.toFixed(1) : "XX", 1);
    gauge(g, X[i], 108, 25, q.EGT / 1000, c, 0.92, on ? Math.round(q.EGT) : "XX");
    tx(g, on ? q.N2.toFixed(1) : "XX", X[i] + 18, 144, c, 14, "right");
    tx(g, on ? Math.round(q.FF / 10) * 10 : "XX", X[i] + 18, 163, c, 14, "right");
  });
  [
    ["N1", 40, "%"],
    ["EGT", 104, "°C"],
    ["N2", 144, "%"],
    ["FF", 163, "KG/H"],
  ].forEach(([n, y, u]) => {
    tx(g, n, 122, y - ((u === "%" && y < 50) || y === 104 ? 6 : 0), W, 12);
    tx(
      g,
      u,
      y > 150 ? 137 : y > 140 ? 142 : 122,
      y + (y < 110 ? 7 : 0),
      C,
      y > 150 ? 7 : 9,
      y > 140 ? "left" : "center",
    );
  });
  const T = thr();
  if (running(1) && step >= ix.taxi)
    tx(
      g,
      T === "FLX" ? "FLX" : T === "TOGA" ? "TOGA" : T === "CLB" ? "CL" : T === "REV" ? "REV" : "",
      262,
      20,
      C,
      14,
    );
  tx(g, "FOB :", 6, 184, W, 11, "left");
  tx(g, Math.round(t.fob / 10) * 10, 82, 184, G, 14, "right");
  tx(g, "KG", 86, 184, C, 10, "left");
  tx(g, "FLAP", 250, 184, s.flaps ? W : "#8d979d", 10);
  g.fillStyle = "#8d979d";
  const fx = (i) => 216 + i * 15;
  for (let i = 0; i < 5; i++) {
    g.fillRect(fx(i) - 2, 148 + i * 4, 4, 4);
  }
  g.fillStyle = G;
  g.beginPath();
  g.moveTo(fx(s.flaps) - 5, 140 + s.flaps * 4);
  g.lineTo(fx(s.flaps) + 5, 140 + s.flaps * 4);
  g.lineTo(fx(s.flaps), 149 + s.flaps * 4);
  g.fill();
  tx(g, ["", "1+F", "2", "3", "FULL"][s.flaps], 250, 128, G, 13);
  ln(g, W, 6, 198, 176, 198);
  ln(g, W, 192, 198, 294, 198);
  ln(g, W, 184, 204, 184, 294);
  const L = [],
    ok = (c, n, v) => L.push(c ? [n + " " + v, G] : [n + " .... " + v, C]);
  if (t.fireT > 0) L.push(["APU FIRE", RD]);
  if (a.y > 0 && a.v < vst()) L.push(["STALL", RD]);
  for (const q of alerts()) L.push([q[0], q[1] ? RD : A]);
  if (arr()) {
    if (a.y < 650 && !a.landed) {
      ok(a.gp >= 1, "LDG GEAR", "DN");
      ok(s.belt, "SIGNS", "ON");
      ok(s.arm, "SPLRS", "ARM");
      ok(s.flaps === 4, "FLAPS", "FULL");
    }
    if (s.ab && !a.landed) L.push(["AUTO BRK " + ["", "LO", "MED", "MAX"][s.ab], G]);
    if (thr() === "REV") L.push(["REV", G]);
  } else if (step >= ix.taxi && a.y <= 0) {
    ok(s.belt, "T.O SIGNS", "ON");
    ok(s.spl === 0, "SPLRS", "RET");
    ok(s.flaps === 1 || s.flaps === 2, "FLAPS", "T.O");
    ok(!s.park || step < ix.taxi + 1, "PARK BRK", "OFF");
    ok(s.strobe, "STROBE", "ON");
  } else if (a.y <= 0 && !running(1)) L.push([s.mode ? "ENG START" : "", G]);
  L.slice(0, 6).forEach((q, i) => tx(g, q[0], 6, 212 + i * 15, q[1], 12, "left"));
  const Rr = [];
  if (s.belt) Rr.push("SEAT BELTS");
  if (s.smoke) Rr.push("NO SMOKING");
  if (s.park) Rr.push("PARK BRK");
  if (apuOk()) Rr.push(s.bleed ? "APU BLEED" : "APU AVAIL");
  if (s.mode) Rr.push("IGNITION");
  if (irs.some((k) => s[k]) && t.ir < 100) Rr.push("IRS IN ALIGN");
  if (s.ext) Rr.push("EXT PWR");
  if (s.land) Rr.push("LDG LT");
  if (s.spl) Rr.push("SPEED BRK");
  if (a.gsp) Rr.push("GND SPLRS");
  Rr.slice(0, 6).forEach((q, i) => tx(g, q, 194, 212 + i * 15, G, 12, "left"));
}
function page() {
  if (ecp !== "AUTO") return ecp;
  if (step === ix.fctl) return "F/CTL";
  if (s.apum && (t.apu < 100 || (step < 7 && step > 2))) return "APU";
  if (s.mode || (s.m1 && !running(1))) return "ENG";
  if (step < 7) return "ELEC";
  if (step < ix.pushreq) return "FUEL";
  if (step < ix.to) return "WHEEL";
  return a.gear && a.y > 0 ? "WHEEL" : "ENG";
}
function SD(g) {
  const p = page(),
    bx = (x, y, w, h, n, on, u) => {
      g.strokeStyle = W;
      g.strokeRect(x, y, w, h);
      tx(g, n, x + w / 2, y + 11, W, 11);
      if (u) u.forEach((q, i) => tx(g, q, x + w / 2, y + 26 + i * 14, on ? G : A, 12));
    };
  tx(
    g,
    { ENG: "ENGINE", ELEC: "ELEC", FUEL: "FUEL", APU: "APU", WHEEL: "WHEEL", "F/CTL": "F/CTL" }[p],
    8,
    13,
    W,
    14,
    "left",
  );
  ln(g, W, 8, 22, 62, 22);
  const e = [E(1), E(2)];
  if (p === "ENG") {
    [
      ["F.USED", "KG", (i) => Math.round((7400 - t.fob) / 2)],
      ["OIL QT", "", (i) => (e[i].v > 0.1 ? "14.5" : "15.2")],
      ["OIL PSI", "", (i) => Math.round(e[i].N2 * 0.75)],
      ["OIL °C", "", (i) => Math.round(15 + e[i].v * 50)],
      ["VIB N1", "", (i) => (e[i].N1 / 130).toFixed(1)],
      ["VIB N2", "", (i) => (e[i].N2 / 190).toFixed(1)],
    ].forEach(([n, u, f], r) => {
      const y = 44 + r * 24;
      tx(g, n, 150, y, W, 11);
      tx(g, f(0), 80, y, G, 14);
      tx(g, f(1), 220, y, G, 14);
    });
    tx(g, "IGN", 150, 194, W, 11);
    [0, 1].forEach((i) => {
      const x = i ? 220 : 80;
      if (s.mode && e[i].v > 0.25 && e[i].v < 0.8) tx(g, "A", x, 194, G, 13);
      const op = e[i].v > 0 && e[i].v < 0.8;
      g.strokeStyle = op ? G : A;
      g.beginPath();
      g.arc(x, 218, 9, 0, 7);
      g.stroke();
      op ? ln(g, G, x, 209, x, 227) : ln(g, A, x - 9, 218, x + 9, 218);
      tx(g, (air() && !op ? 38 : op ? 30 : 0) + " PSI", x, 240, G, 12);
    });
  }
  if (p === "APU") {
    const on = apuOk();
    if (on) tx(g, "AVAIL", 150, 36, G, 14);
    bx(30, 56, 76, 56, "APU GEN", on && s.apug, [on ? "115 V" : "0 V", on ? "400 HZ" : "0 HZ"]);
    bx(200, 56, 70, 42, "BLEED", on && s.bleed, [on && s.bleed ? "35 PSI" : "0 PSI"]);
    ln(g, W, 20, 130, 280, 130);
    gauge(g, 90, 180, 32, t.apu / 110, G, 0.92, Math.round(t.apu));
    tx(g, "N %", 150, 172, W, 12);
    gauge(
      g,
      90,
      250,
      32,
      (t.apu > 5 ? 380 + Math.sin(t.apu / 32) * 250 : 20) / 1000,
      G,
      0.85,
      Math.round(t.apu > 5 ? 380 + Math.sin(t.apu / 32) * 250 : 20),
    );
    tx(g, "EGT °C", 150, 242, W, 12);
    tx(g, s.apum ? "FLAP OPEN" : "", 236, 212, G, 12);
  }
  if (p === "ELEC") {
    const g1 = running(1) && s.gen1,
      g2 = running(2) && s.gen2,
      ga = apuOk() && s.apug,
      ac = acPower();
    bx(30, 34, 62, 42, "BAT 1", s.bat1, [s.bat1 ? "27 V" : "OFF"]);
    bx(208, 34, 62, 42, "BAT 2", s.bat2, [s.bat2 ? "27 V" : "OFF"]);
    tx(g, "DC BAT", 150, 54, s.bat1 || s.bat2 || ac ? G : A, 13);
    tx(g, "DC 1", 60, 108, ac ? G : A, 13);
    tx(g, "DC 2", 240, 108, ac ? G : A, 13);
    tx(g, "DC ESS", 150, 108, power() ? G : A, 13);
    ln(g, ac ? G : A, 60, 118, 60, 140);
    ln(g, ac ? G : A, 240, 118, 240, 140);
    tx(g, "AC 1", 60, 152, ac ? G : A, 14);
    tx(g, "AC ESS", 150, 152, ac ? G : A, 13);
    tx(g, "AC 2", 240, 152, ac ? G : A, 14);
    if (ac) ln(g, G, 60, 164, 60, 186, 240, 186, 240, 164);
    bx(6, 212, 66, 56, "GEN 1", g1, g1 ? ["115 V", "400 HZ"] : ["OFF"]);
    bx(80, 212, 66, 56, "APU GEN", ga, ga ? ["115 V", "400 HZ"] : ["OFF"]);
    bx(154, 212, 66, 56, "EXT PWR", s.ext, s.ext ? ["115 V", "400 HZ"] : ["OFF"]);
    bx(228, 212, 66, 56, "GEN 2", g2, g2 ? ["115 V", "400 HZ"] : ["OFF"]);
    if (g1) ln(g, G, 39, 212, 39, 186, 60, 186);
    if (ga && !g1) ln(g, G, 113, 212, 113, 186);
    if (s.ext) ln(g, G, 187, 212, 187, 186);
    if (g2) ln(g, G, 261, 212, 261, 186, 240, 186);
  }
  if (p === "FUEL") {
    const q = Math.round(t.fob / 20) * 10;
    ln(g, W, 10, 130, 10, 250, 290, 250, 290, 130, 10, 130);
    ln(g, W, 104, 130, 104, 250);
    ln(g, W, 196, 130, 196, 250);
    tx(g, q, 57, 222, G, 15);
    tx(g, 0, 150, 222, G, 15);
    tx(g, q, 243, 222, G, 15);
    tx(g, "FOB", 96, 276, W, 12);
    tx(g, Math.round(t.fob / 10) * 10, 160, 276, G, 15);
    tx(g, "KG", 202, 276, C, 11);
    [
      ["f1", 38],
      ["f2", 76],
      ["c1", 132],
      ["c2", 168],
      ["f3", 224],
      ["f4", 262],
    ].forEach(([k, x]) => {
      const c = s[k] ? G : A;
      g.strokeStyle = c;
      g.strokeRect(x - 10, 142, 20, 20);
      s[k] ? ln(g, c, x, 162, x, 142, x, 100) : ln(g, c, x - 7, 152, x + 7, 152);
    });
    ln(g, running(1) ? G : W, 57, 100, 57, 60);
    ln(g, running(2) ? G : W, 243, 100, 243, 60);
    ln(g, G, 38, 100, 150, 100);
    ln(g, G, 168, 100, 262, 100);
    tx(g, "1", 57, 46, running(1) ? W : A, 15);
    tx(g, "2", 243, 46, running(2) ? W : A, 15);
  }
  if (p === "F/CTL") {
    const X = (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0) || a.sx,
      Y0 = (keyH.ArrowDown ? 1 : 0) - (keyH.ArrowUp ? 1 : 0) || a.sy,
      T = tillOn() ? 0 : 1,
      bar = (x, y, v, n, s2) => {
        ln(g, W, x, y - 26, x, y + 26);
        ln(g, W, x - 4, y - 26, x + 4, y - 26);
        ln(g, W, x - 4, y, x + 4, y);
        ln(g, W, x - 4, y + 26, x + 4, y + 26);
        const q = y + v * 24;
        g.fillStyle = G;
        g.beginPath();
        g.moveTo(x + s2 * 2, q);
        g.lineTo(x + s2 * 12, q - 6);
        g.lineTo(x + s2 * 12, q + 6);
        g.fill();
        tx(g, n, x + s2 * 4, y - 38, W, 11);
      };
    for (let i = 0; i < 5; i++)
      for (const q of [-1, 1]) {
        const x = 150 + q * (34 + i * 18),
          u = s.spl || a.gsp || (q * X * T > 0.3 && i > 0);
        ln(g, G, x - 6, 54, x + 6, 54);
        if (u) ln(g, G, x, 54, x, 42, x - 4, 47, x, 42, x + 4, 47);
      }
    tx(g, "SPD BRK", 150, 36, W, 11);
    bar(36, 112, X * T, "L AIL", 1);
    bar(264, 112, -X * T, "R AIL", -1);
    bar(84, 206, -Y0 * T, "L ELEV", 1);
    bar(216, 206, -Y0 * T, "R ELEV", -1);
    g.strokeStyle = W;
    g.beginPath();
    g.arc(150, 188, 46, Math.PI * 0.28, Math.PI * 0.72);
    g.stroke();
    const r = a.pr * 0.62;
    ln(g, G, 150, 186, 150 + Math.sin(r) * 44, 186 + Math.cos(r) * 44);
    g.lineWidth = 5;
    ln(g, G, 150 + Math.sin(r) * 18, 186 + Math.cos(r) * 18, 150 + Math.sin(r) * 40, 186 + Math.cos(r) * 40);
    g.lineWidth = 1.6;
    tx(g, "RUD", 150, 172, W, 12);
    tx(g, "HYD", 150, 104, W, 11);
    tx(g, running(1) || running(2) ? "NORMAL" : "LOW", 150, 120, running(1) || running(2) ? G : A, 12);
  }
  if (p === "WHEEL") {
    for (let i = 0; i < 5; i++) {
      const u = s.spl || bkOn() || a.gsp;
      for (const q of [-1, 1]) {
        const x = 150 + q * (40 + i * 20);
        ln(g, G, x - 7, 48, x + 7, 48);
        if ((u && a.y <= 0) || s.spl) ln(g, G, x, 48, x, 36, x - 4, 41);
      }
    }
    const c = a.gp >= 1 ? G : a.gp > 0 ? RD : null;
    [
      [150, 88],
      [60, 140],
      [240, 140],
    ].forEach(([x, y]) => {
      g.strokeStyle = W;
      ln(g, W, x - 24, y - 14, x + 24, y - 14);
      if (c) {
        g.strokeStyle = c;
        g.beginPath();
        g.moveTo(x - 11, y - 6);
        g.lineTo(x + 11, y - 6);
        g.lineTo(x, y + 11);
        g.closePath();
        g.stroke();
        ln(g, c, x - 4, y - 6, x - 4, y + 4);
        ln(g, c, x + 4, y - 6, x + 4, y + 4);
      } else tx(g, "UP", x, y + 2, W, 12);
    });
    [38, 82, 218, 262].forEach((x, i) => {
      g.strokeStyle = W;
      g.beginPath();
      g.arc(x, 206, 18, Math.PI * 1.2, Math.PI * 1.8);
      g.stroke();
      tx(g, 35 + i * 5 + Math.round(a.d / 60), x, 206, G, 14);
      tx(g, i + 1, x, 226, W, 12);
    });
    tx(g, "°C", 150, 206, C, 11);
    tx(g, "REL", 150, 226, W, 11);
    tx(g, "NORM BRK", 150, 166, G, 12);
    if (s.park) tx(g, "PARK BRK", 150, 186, G, 12);
  }
  ln(g, W, 0, 256 + 28, 300, 284);
  tx(
    g,
    ((q) => {
      const f = (v) => (v < 0 ? "-" : "+") + Math.abs(Math.round(v));
      return "TAT " + f(q + Math.pow((a.v * (a.y > 0 ? tas() : 1)) / 87, 2)) + "°C  SAT " + f(q) + "°C";
    })(9 - Math.max(0, alt() - 1985 * (a.x < 240000)) * 0.00198),
    6,
    293,
    G,
    9,
    "left",
  );
  tx(g, "GW " + Math.round(58200 + t.fob) + " KG", 294, 293, G, 9, "right");
}
