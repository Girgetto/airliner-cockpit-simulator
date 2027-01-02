/* Flight model: tick() moves the aircraft and its systems forward by d seconds */
"use strict";
function crash(m) {
  msg = m;
  a.crash = true;
  draw();
}
const CO = [
  [1000, "@1000"],
  [500, "@500"],
  [200, "@min"],
  [100, "@100"],
  [50, "@50"],
  [40, "@40"],
  [30, "@30"],
  [20, "@retard"],
];
function calls() {
  const r = a.y * 3.281;
  for (const [q, k] of CO)
    if (a.ra > q && r <= q) {
      if (k === "@retard" && thr() === "IDLE") continue;
      callout(k);
    }
  a.ra = r;
}
function tick(d) {
  if (a.crash || a.frz) return;
  if (a.y > 0) {
    a.ft += d;
    const e0 = a.el;
    a.el = elAt(a.x);
    a.y += (e0 - a.el) / 3.281;
  }
  if (s.apus && t.apu < 100) t.apu = Math.min(100, t.apu + d * 8);
  if (!s.apum) t.apu = Math.max(0, t.apu - d * 25);
  if (irs.every((k) => s[k]) && power()) t.ir = Math.min(100, t.ir + d * 2);
  else t.ir = 0;
  t.fireT = Math.max(0, t.fireT - d);
  {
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
  for (const n of [1, 2]) {
    const k = "e" + n;
    if (s["m" + n] && t[k] < 100 && (air() || t[k] >= 70)) t[k] = Math.min(100, t[k] + d * 8);
    if (!s["m" + n]) t[k] = Math.max(0, t[k] - d * 10);
  }
  const eng = running(1) && running(2),
    bk = brake.on || keyH.b,
    v0 = a.v,
    y0 = a.y;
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
  const takeoff = step >= ix.to,
    fly = a.y > 0;
  if (step >= ix.taxi && !takeoff) {
    taxi(d, eng, bk);
    if (a.crash) return;
  }
  a.fl += clamp(s.flaps - a.fl, -0.25 * d, 0.25 * d);
  if (a.landed && step >= ix.vac) {
    taxi(d, eng, bk);
    if (a.crash) return;
  } else if (takeoff) {
    const T = thr(),
      AR = arr(),
      il = ils(),
      tk = tas(),
      vms = Math.max(40, a.v * 0.514 * tk),
      auto = a.ap && a.gsC,
      mg = spdT();
    const tgt =
      !eng || T === "IDLE" || T === "REV" || (a.landed && !to()) || (auto && a.y < 8)
        ? 0
        : to()
          ? a.y < 300
            ? 190
            : mg > 190
              ? mg
              : 190
          : T === "CLB"
            ? a.athr
              ? mg
              : 320
            : (320 * a.lev) / 0.7;
    if (fly) {
      if (tgt)
        a.v +=
          clamp(tgt - a.v, -(0.9 + 0.25 * s.flaps + (a.gear ? 0.5 : 0)) * d, 3 * d) -
          Math.max(0, a.pitch - 12) * 0.5 * d;
      else a.v -= 1.7 * d;
      a.v -= s.spl * 1.5 * d;
    } else if (tgt > a.v) a.v += Math.min(5.5 * d, tgt - a.v);
    else {
      if (bk && a.landed) s.ab = 0;
      a.gsp = a.landed && (s.arm || T === "REV") && a.v > 20;
      const dec = 1.5 + (T === "REV" && a.v > 20 ? 2.5 : 0) + (a.gsp ? 1.5 : 0) + (bk || s.park ? 7 : 0);
      a.v = Math.max(0, a.v - d * Math.max(dec, a.landed && a.gsp ? [0, 3.3, 5.8, 9][s.ab] : 0));
    }
    if (bk && !fly && tgt) a.v = Math.max(0, a.v - d * 9);
    if (fly && !AR) {
      const w = WP[a.wp];
      if (w && (dist(w) < (alt() > 12000 ? 1.5 : 0.6) || (Math.abs(dif(brg(w), a.h)) > 100 && dist(w) < 5)))
        a.wp++;
    }
    if (AR) {
      a.wp = il.al > 6.2 * NM ? 0 : 1;
      if (a.appr && !a.locC && il.al > 1000 && Math.abs(il.loc) < 2.4 && Math.abs(dif(a.h, R32.h)) < 70) {
        a.locC = true;
        a.sHdg = null;
      }
      if (a.appr && !a.locOnly && a.locC && !a.gsC && il.al > 500 && Math.abs(il.gs) < 0.12) a.gsC = true;
      if (fly && to() && a.appr) {
        a.appr = a.locC = a.gsC = a.ap2 = false;
        a.sAlt = 3000;
        a.sHdg = RH;
        msg =
          (a.ap
            ? "Go-around: the autopilot climbs straight ahead. "
            : "Go-around: pull the nose up to 15°. ") + "Gear up, then choose 8 Approach to try again.";
      }
      if (fly && step > ix.app && !a.locC && il.al < 4.5 * NM && il.al > 0 && !msg)
        msg = "Too close to intercept the ILS. Press Restart to try again.";
    }
    const k1 = (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0),
      k2 = (keyH.ArrowDown ? 1 : 0) - (keyH.ArrowUp ? 1 : 0),
      low = AR && a.y < 300 ? 0.45 : 1,
      ex = (q) => q * (0.35 + 0.65 * Math.abs(q));
    const ix1 = k1 ? k1 * low : ex(a.sx),
      iy = k2 ? k2 * low : ex(a.sy),
      al0 = aoa();
    if (a.ap && fly) {
      const w = route()[a.wp],
        want = a.locC ? R32.h - clamp((il.c * 3.2) / vms, -25, 25) : (a.sHdg ?? (w ? brg(w) : a.h)),
        dh = dif(want, a.h);
      a.bank += clamp(clamp(dh * (a.locC ? 2.2 : 1.5), -25, 25) - a.bank, -6 * d, 6 * d);
      const e = a.sAlt - alt();
      let vs =
        a.sVs != null && Math.sign(a.sVs) === Math.sign(e) && Math.abs(e) > 200
          ? a.sVs
          : clamp(e * 5, alt() > 10500 ? -2500 : -1500, 3000 - (alt() / 29000) * 1300);
      if (a.gsC)
        vs =
          a.y < 14
            ? -(140 + a.y * 3.281 * 12)
            : -vms * Math.sin(3 * rad) * 196.85 + clamp((il.gh - a.y) * 12, -400, 400);
      const pt = Math.asin(clamp(vs / (Math.max(110, a.v) * tk * 101.3), -0.3, 0.3)) / rad + al0;
      a.pitch += clamp(pt - a.pitch, -3.5 * d, 3.5 * d);
    } else if (!fly) {
      if (!(iy > 0 && a.v < 110) && !a.landed) a.pitch += iy * 5 * d;
      if (a.v > 1) {
        if (a.ap && a.landed) a.h += clamp(dif(R32.h - clamp(il.c * 0.5, -8, 8), a.h), -3 * d, 3 * d);
        else {
          const e = dif(a.landed ? R32.h : 0, a.h);
          a.h +=
            Math.abs(a.pr) > 0.03
              ? a.pr * clamp(6 - a.v * 0.03, 1.5, 5) * d
              : Math.abs(e) < 8
                ? clamp(e, -0.8 * d, 0.8 * d)
                : 0;
        }
      }
    } else {
      a.pitch += iy * 5 * d + (al0 - a.aoa);
      a.bank += (ix1 * 15 + a.pr * 2.5) * d;
      a.h += a.pr * 1.3 * d;
      if (!ix1 && Math.abs(a.bank) < 2) a.bank *= 1 - d;
    }
    a.aoa = al0;
    a.bank = clamp(a.bank, -33, 33);
    a.pitch = clamp(a.pitch, fly ? -15 : 0, 20);
    const st = fly && a.v < vst(),
      path = fly ? (st ? -6 : a.pitch - al0) : a.v < 135 || a.landed ? 0 : a.pitch - al0;
    a.y += a.v * 0.514 * tk * Math.sin(path * rad) * d;
    if (fly) a.h = a.h + (a.bank / Math.max(60, a.v)) * 20 * d;
    a.h = (a.h + 360) % 360;
    const m = a.v * 0.514 * tk * d;
    a.x += Math.sin(a.h * rad) * m;
    a.z += Math.cos(a.h * rad) * m;
    if (st) msg = "STALL! Lower the nose and add thrust.";
    else if (msg.startsWith("STALL")) msg = "";
    if (AR && fly) calls();
    if (a.y <= 0) {
      a.y = 0;
      const q = ils(),
        on32 = Math.abs(q.c) < 31 && q.al < 400 && q.al > -LN - 10,
        on36 = Math.abs(a.x + 500) < 32 && a.z > 100 && a.z < 4330,
        fpm = -a.v * tk * 101.3 * Math.sin(path * rad);
      if (fly) {
        if (a.gp < 1) return crash("You touched down without the gear locked down.");
        if (fpm > 1000) return crash(`You hit the ground at ${Math.round(fpm)} ft/min.`);
        if (!on32 && !on36) return crash("You touched down off the runway.");
        if (AR && q.al > 0) return crash("You landed short of the runway 24R threshold.");
        if (AR) {
          a.landed = true;
          a.athr = false;
          const S0 = Math.round(-q.al),
            C0 = Math.abs(Math.round(q.c)),
            p = Math.round(
              clamp(
                100 -
                  clamp((fpm - 200) / 6, 0, 45) -
                  clamp((Math.abs(S0 - 400) - 250) / 12, 0, 35) -
                  clamp((C0 - 2) * 1.6, 0, 25),
                0,
                100,
              ),
            );
          a.score = `Touchdown at ${Math.round(fpm / 10) * 10} ft/min, ${S0} m past the threshold, ${C0} m ${q.c < 0 ? "left" : "right"} of the centreline. Score ${p}/100${a.ap ? " (autoland)" : ""}.`;
          msg = a.score;
        }
      } else if (!on32 && !on36) return crash("You ran off the runway.");
      a.pitch = Math.max(0, a.pitch - (iy > 0 && !a.landed ? 0 : 1.5 * d));
      a.bank = 0;
    }
  }
  a.gp = clamp(a.gp + ((a.gear ? 1 : -1) * d) / 5, 0, 1);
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
  a.vs += ((((a.y - y0) * 3.281) / d) * 60 - a.vs) * Math.min(1, d * 3);
  a.acc += ((a.v - v0) / d - a.acc) * Math.min(1, d * 2);
  t.fob = Math.max(0, t.fob - ((E(1).FF + E(2).FF) / 3600) * (a.y > 0 ? 0.84 : 1) * d);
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
