/* Aircraft systems that tick() runs every moment: APU, IRs, controls check, engines and pushback */
"use strict";
function apuAndIrs(d) {
  if (s.apus && t.apu < 100 && t.fob > 0) t.apu = Math.min(100, t.apu + d * 8);
  if (!s.apum || t.fob <= 0) t.apu = Math.max(0, t.apu - d * 25);
  /* in the air one IR is enough: the others are spares */
  if ((a.y > 0 ? irs.some((k) => s[k]) : irs.every((k) => s[k])) && power())
    t.ir = Math.min(100, t.ir + d * 2);
  else t.ir = 0;
  t.fireT = Math.max(0, t.fireT - d);
}
function pedals(d) {
  const k =
    (keyH["."] ? 1 : 0) - (keyH[","] ? 1 : 0) ||
    a.pd ||
    (a.y <= 0 && step >= ix.to ? (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0) : 0);
  a.pr += clamp(k - a.pr, -4 * d, 4 * d);
  a.slip += ((a.y > 0 ? a.pr : 0) - a.slip) * Math.min(1, d * 2);
  if (step === ix.fctl) {
    const X = (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0) || a.sx,
      Y = (keyH.ArrowDown ? 1 : 0) - (keyH.ArrowUp ? 1 : 0) || a.sy;
    if (Y < -0.85) a.fc.u = 1;
    if (Y > 0.85) a.fc.d = 1;
    if (X < -0.85) a.fc.l = 1;
    if (X > 0.85) a.fc.r = 1;
    if (a.pr < -0.85) a.fc.pl = 1;
    if (a.pr > 0.85) a.fc.pr = 1;
  }
}
function engineStart(d) {
  for (const n of [1, 2]) {
    const k = "e" + n,
      on = s["m" + n] && !flameout(n);
    if (on && t[k] < 100 && (air() || t[k] >= 70 || (windmill() && s.mode)))
      t[k] = Math.min(100, t[k] + d * 8);
    if (!on) t[k] = Math.max(0, t[k] - d * 10);
  }
}
function pushback(d) {
  if (step >= ix.push && t.push < 1 && !s.park) {
    t.push = Math.min(1, t.push + d / 14);
    const f = t.push;
    a.x = 120 * Math.min(1, f * 1.3);
    a.z = -60 * Math.max(0, (f - 0.4) / 0.6);
    a.h = 270 + 90 * Math.max(0, (f - 0.4) / 0.6);
    if (f === 1) {
      a.h = 0;
      msg = "Pushback complete.";
    }
  }
}
/* Fan speed the engines settle at, from the levers and the autothrust */
function fanSpeed(d, eng) {
  const T = thr(),
    n = !eng
      ? 19.5
      : T === "REV"
        ? 70
        : a.landed && T === "CLB"
          ? 25
          : T === "TOGA"
            ? 91
            : T === "FLX"
              ? 86
              : T === "IDLE"
                ? a.y > 0
                  ? 28
                  : 19.5
                : T === "CLB" && a.y > 0 && a.athr && a.v > spdT() - 4
                  ? a.vs > 800 || (alt() > 15000 && a.vs > -400)
                    ? 82
                    : a.v > spdT() + 4
                      ? 30
                      : a.vs < -400
                        ? 44
                        : 55
                  : 19.5 + a.lev * 94;
  a.n1 += clamp(n - a.n1, -14 * d, 14 * d);
}
const E = (n) => {
  const v = t["e" + n] / 100,
    f = v < 1 ? 0 : Math.max(0, (a.n1 - 19.5) / 71.5);
  return {
    v,
    N1: 19.5 * v * v + f * 71.5,
    N2: 58 * v + f * 38,
    EGT: v < 0.01 ? 15 : (v < 0.4 ? 40 : v < 0.8 ? 40 + (v - 0.4) * 1380 : 592 - (v - 0.8) * 850) + f * 420,
    FF: v < 0.35 ? 0 : 290 * Math.min(1, (v - 0.35) / 0.4) + f * 2400,
  };
};
