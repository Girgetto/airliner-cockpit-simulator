/* The state of the game and the values worked out from it.
   s: switches and levers · t: systems (engines, APU, IRs, fuel) · a: the aircraft (position, speed, autopilot) · fm: what was typed in the MCDU */
"use strict";
let fm = {},
  s,
  t,
  a,
  hint = true,
  speed = 0,
  voice = false,
  msg = "",
  step = 0,
  view = "",
  ecp = "AUTO",
  range = 10,
  capT = 0,
  lastStep = -1,
  freq = "";
const keyH = {},
  brake = { on: false };
const running = (n) => t["e" + n] >= 100,
  apuOk = () => t.apu >= 100,
  air = () => apuOk() && s.bleed;
/* acPower: a generator or the stand feeds the aircraft. power: that, or the batteries while they last */
const acPower = () => !!(s.ext || (apuOk() && s.apug) || (running(1) && s.gen1) || (running(2) && s.gen2)),
  power = () => acPower() || !!((s.bat1 || s.bat2) && t.bat > 0);
const alt = () => a.el + a.y * 3.281;
/* Barcelona 24R, at its real distance from Madrid 36L. s = metres past the threshold, c = metres right of the centreline */
const LN = 3352,
  RH = 244,
  EX = [1703, 2053],
  R32 = { x: 477300, z: 90440, h: RH, s: Math.sin(RH * rad), c: Math.cos(RH * rad) };
const L32 = (s, c) => [R32.x + s * R32.s + c * R32.c, R32.z + s * R32.c - c * R32.s];
const elAt = (x) => 1985 - 1975 * clamp((x - 60000) / 300000, 0, 1),
  tas = () => 1 + Math.max(0, alt() - 3000) / 50000;
const ils = () => {
  const x = a.x - R32.x,
    z = a.z - R32.z,
    al = -(x * R32.s + z * R32.c),
    c = x * R32.c - z * R32.s;
  return {
    al,
    c,
    loc: Math.atan2(c, al + 3400) / rad,
    gs: al > -250 ? Math.atan2(a.y, al + 317) / rad - 3 : 0,
    gh: (al + 317) * Math.tan(3 * rad),
    dme: Math.hypot(x, z) / 1852,
  };
};
const lerp = (t, v) => {
  const i = Math.min(3, Math.floor(v));
  return t[i] + (t[i + 1] - t[i]) * (v - i);
};
const aoa = () => 2.5 + clamp((lerp([230, 170, 165, 163, 162], a.fl) - a.v) * 0.12, 0, 8),
  vst = () => lerp([150, 128, 118, 112, 108], a.fl);
const DWN = 17500,
  DWC = -7600; /* end of the downwind leg: metres before the threshold, and offset over the sea */
const APP = [210, 185, 165, 150, 137]; /* approach speed for each flap position */
const arr = () => step >= ix.app,
  spdT = () =>
    a.sSpd ??
    (arr() ? APP[flapNow()] : Math.min(vfe() - 5, alt() < (a.vs < -500 ? 11500 : 10000) ? 250 : 290));
const thr = () =>
  a.lev < -0.05
    ? "REV"
    : a.lev < 0.03
      ? "IDLE"
      : Math.abs(a.lev - 0.7) < 0.02
        ? "CLB"
        : a.lev > 0.95
          ? "TOGA"
          : a.lev > 0.8
            ? "FLX"
            : "MAN";
const to = () => thr() === "TOGA" || thr() === "FLX";
const bkOn = () => brake.on || keyH.brake;
