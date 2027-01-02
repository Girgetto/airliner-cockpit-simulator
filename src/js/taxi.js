/* Ground handling: taxiways, the way to the stand and steering */
"use strict";
/* free taxi: the player steers. Pavement is a set of rectangles plus the two runway 32L exits */
const PV = [
  [-200, -250, 260, 330],
  [-505, 278, 150, 322],
  [-532, 138, -468, 4322],
  [-470, 262, -425, 345],
  [-404, 320, -371, 4000],
  [-470, 600, -372, 640],
];
const EXITS = EX.map((e) => [
  [e - 40, 0],
  [e, 0],
  [e + 50, -9],
  [e + 110, -42],
  [e + 250, -147],
  [e + 310, -192],
]);
/* route from the exits to stand 24, in runway metres: parallel taxiway, left to the apron, right along the stands, left into the stand */
const GS = 2640,
  GC = -728,
  rnd = (P, r) => {
    const o = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const [A, B, C] = [P[i - 1], P[i], P[i + 1]],
        u = Math.hypot(A[0] - B[0], A[1] - B[1]),
        v = Math.hypot(C[0] - B[0], C[1] - B[1]),
        e = [(A[0] - B[0]) / u, (A[1] - B[1]) / u],
        f = [(C[0] - B[0]) / v, (C[1] - B[1]) / v],
        an = Math.acos(clamp(e[0] * f[0] + e[1] * f[1], -1, 1)),
        T = Math.min(r / Math.tan(an / 2), u / 2, v / 2);
      for (let j = 0; j <= 8; j++) {
        const q = j / 8,
          k = 1 - q;
        o.push([0, 1].map((n) => k * k * (B[n] + e[n] * T) + 2 * k * q * B[n] + q * q * (B[n] + f[n] * T)));
      }
    }
    o.push(P[P.length - 1]);
    return o;
  };
const INS = EX.map((e) =>
  rnd(
    [
      [e + 250, -147],
      [e + 310, -192],
      [2480, -192],
      [2480, -570],
      [GS, -570],
      [GS, GC],
    ],
    38,
  ),
);
const segD = (p, q, x, y) => {
  const u = q[0] - p[0],
    v = q[1] - p[1],
    f = clamp(((x - p[0]) * u + (y - p[1]) * v) / (u * u + v * v), 0, 1);
  return Math.hypot(x - p[0] - u * f, y - p[1] - v * f);
};
const exitD = (s1, c) =>
  Math.min(...EXITS.map((E) => Math.min(...E.slice(1).map((q, i) => segD(E[i], q, s1, c)))));
const TAXI = [
  [120, -60],
  [120, 265],
  [110, 290],
  [85, 300],
  [-465, 300],
  [-490, 310],
  [-500, 335],
  [-500, 4300],
];
const INL = INS[0].map((p, i, A) =>
  A.slice(i + 1).reduce((m, q, j) => m + Math.hypot(q[0] - A[i + j][0], q[1] - A[i + j][1]), 0),
);
/* metres left along the line to the stand */
function toGate() {
  const q = ils(),
    s1 = -q.al,
    R = INS[0];
  let b = 1e9,
    o = 0;
  for (let i = 0; i < R.length - 1; i++) {
    const D = segD(R[i], R[i + 1], s1, q.c);
    if (D < b) {
      b = D;
      o = INL[i + 1] + Math.min(Math.hypot(R[i + 1][0] - s1, R[i + 1][1] - q.c), INL[i] - INL[i + 1]);
    }
  }
  return o;
}
const inD = (s1, c) =>
  Math.min(...INS.map((I) => Math.min(...I.slice(1).map((q, i) => segD(I[i], q, s1, c)))));
function paved() {
  if (a.landed) {
    const q = ils(),
      s1 = -q.al,
      c = q.c;
    if (
      step >= ix.tin - 3 &&
      ((c < -176 && c > -209 && s1 > -100 && s1 < 3400) ||
        (s1 > 1500 && s1 < 3000 && c < -420 && c > -760) ||
        inD(s1, c) < 23)
    )
      return true;
    return (s1 > -60 && s1 < LN + 10 && Math.abs(q.c) < 32) || exitD(s1, q.c) < 23;
  }
  return PV.some((r) => a.x > r[0] - 5 && a.x < r[2] + 5 && a.z > r[1] - 5 && a.z < r[3] + 5);
}
function taxi(d, eng, bk) {
  if (a.landed && !a.tx) {
    a.tx = true;
    a.ap = a.ap2 = a.appr = a.locC = a.gsC = a.gsp = false;
    s.ab = 0;
  }
  a.v = Math.max(
    0,
    a.v + d * ((!s.park && eng ? Math.max(0, a.lev) * 9 : 0) - (bk || s.park ? 8 : 0) - 0.45 - a.v * 0.03),
  );
  const k = (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0),
    w = clamp((k || a.sx * (0.4 + 0.6 * Math.abs(a.sx))) + a.pr * 0.13, -1, 1);
  a.st += clamp(w - a.st, -2.2 * d, 2.2 * d);
  const u = a.v * 0.514,
    e = d * 1.5;
  a.h = (a.h + ((a.st * Math.min(u / 22, 1.7 / Math.max(1, u))) / rad) * e + 360) % 360;
  a.x += Math.sin(a.h * rad) * u * e;
  a.z += Math.cos(a.h * rad) * u * e;
  a.d += u * e;
  a.pitch = a.bank = 0;
  if (!paved())
    return crash("You rolled off the pavement and got stuck in the grass. Slow down before turns.");
  if (!a.landed) {
    if (a.x > -170 && a.x < -92 && a.z > -280 && a.z < 276) return crash("You hit the terminal.");
    if (step < ix.lights && a.x < -423)
      return crash("You passed Z4 without tower clearance: runway incursion.");
  } else {
    const q = ils(),
      s1 = -q.al,
      c = q.c;
    if (step > ix.gnd + 1) {
      if (c < -742 && s1 > 1699 && s1 < 2801) return crash("You hit the terminal.");
      if (c < -672 && Math.abs(s1 - GS) > 19) return crash("You hit an aircraft parked at the next stand.");
    } else if (c < -163)
      return crash("You crossed the holding point onto the parallel taxiway without clearance.");
  }
  const IQ = a.landed ? ils() : 0,
    is = -IQ.al,
    ic = IQ.c,
    off = a.landed
      ? step === ix.tin
        ? Math.min(inD(is, ic), exitD(is, ic))
        : 0
      : Math.min(...TAXI.slice(1).map((q, i) => segD(TAXI[i], q, a.x, a.z))),
    turn = Math.abs(a.st) > 0.35;
  let m = "";
  if (a.v > 32 || (a.v > 17 && turn)) m = "Too fast: brake.";
  else if (off > 11 && a.v > 1) m = "You are drifting off the yellow line.";
  else if (hint && !a.landed && a.x > 100 && a.z > 120 && a.z < 270 && a.v > 1)
    m = "Left turn onto R1 ahead. Slow to about 12 kt.";
  else if (hint && !a.landed && step === ix.taxi && a.x < -290 && a.x > -400 && a.v > 1)
    m = "Holding point Z4 ahead. Brake.";
  else if (hint && step === ix.tin && a.v > 1) {
    if (ic > -215 && is > 2330 && is < 2450) m = "Left turn ahead, towards Terminal 1. Slow to about 12 kt.";
    else if (is < 2500 && ic < -420 && ic > -535)
      m = "Right turn ahead, along the stands. Slow to about 12 kt.";
    else if (ic < -535 && is > 2500 && is < 2612) m = "Left turn into stand 24 ahead. Slow to about 10 kt.";
    else if (ic < -640 && a.v > 6) m = "Slow down: follow the screen on the terminal.";
  }
  if (m) msg = m;
  else if (/^(Too fast: b|You are dr|Left turn|Right turn|Slow down: f|Holding p)/.test(msg)) msg = "";
}
