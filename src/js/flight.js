/* Flight model: tick() moves the aircraft forward by d seconds, and flyStep() is the part from takeoff to landing. Engines and systems are in systems.js */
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
/* What the parts of flyStep() share during one tick, measured before the aircraft moves */
const flightNow = (eng, bk) => {
  const tk = tas();
  return {
    eng,
    bk,
    fly: a.y > 0,
    T: thr(),
    AR: arr(),
    il: ils(),
    tk /* true airspeed for each knot indicated */,
    one: !both() /* at most one engine */,
    vms: Math.max(40, a.v * 0.514 * tk) /* speed over the ground, m/s */,
    al0: 0,
  };
};
/* Speed the thrust is pushing towards, in knots; 0 when there is no thrust */
function targetSpeed({ eng, one, fly, T }) {
  const auto = a.ap && a.gsC,
    mg = spdT();
  const v =
    !eng || T === "IDLE" || T === "REV" || (a.landed && !to()) || (auto && a.y < 8)
      ? 0
      : to()
        ? a.y < 300
          ? Math.min(190, vfe() - 5)
          : Math.max(mg, Math.min(190, vfe() - 5))
        : T === "CLB"
          ? a.athr
            ? mg
            : 320
          : (320 * a.lev) / 0.7;
  /* one engine: 250 kt at most, and less the higher you are */
  return fly && one ? Math.min(v, 250 - Math.max(0, alt() - 20000) / 180) : v;
}
/* Without engines: drag as the slope that keeps the speed. A steeper descent speeds the aircraft up */
const glideDrag = () => (1.1 + 0.25 * flapNow() + (a.gear ? 0.5 : 0)) / 19.1;
/* Airspeed: thrust, drag, brakes and reverse */
function speedStep(d, f) {
  const { bk, fly, T, eng, one, tk } = f,
    tgt = targetSpeed(f);
  if (fly) {
    if (tgt)
      a.v +=
        clamp(tgt - a.v, -(0.9 + 0.25 * flapNow() + (a.gear ? 0.5 : 0)) * d, (one ? 1.2 : 3) * d) -
        Math.max(0, a.pitch - 12) * 0.5 * d;
    else if (eng) a.v -= 1.7 * d;
    else a.v -= 19.1 * (glideDrag() + a.vs / (Math.max(60, a.v) * tk * 101.3)) * d;
    a.v -= s.spl * 1.5 * d;
  } else if (tgt > a.v) a.v += Math.min(5.5 * d, tgt - a.v);
  else {
    if (bk && a.landed) s.ab = 0;
    a.gsp = a.landed && (s.arm || T === "REV") && a.v > 20;
    const dec = 1.5 + (T === "REV" && a.v > 20 ? 2.5 : 0) + (a.gsp ? 1.5 : 0) + (bk || s.park ? 7 : 0);
    a.v = Math.max(0, a.v - d * Math.max(dec, a.landed && a.gsp ? [0, 3.3, 5.8, 9][s.ab] : 0));
  }
  if (bk && !fly && tgt) a.v = Math.max(0, a.v - d * 9);
}
/* Next waypoint, capture of the ILS and go-around */
function navigation({ fly, AR, il }) {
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
    const late = step > ix.app && !a.locC && il.al < 4.5 * NM;
    if (fly && !a.landed && to() && a.ga == null && (a.appr || late)) goAround();
    else if (fly && late && il.al > 0 && !msg)
      msg = "Too close to intercept the ILS. Thrust levers to TOGA to go around and try again.";
  }
}
/* Stick and arrow keys as roll and pitch, from -1 to 1 */
function stick(AR) {
  const k1 = (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0),
    k2 = (keyH.ArrowDown ? 1 : 0) - (keyH.ArrowUp ? 1 : 0),
    low = AR && a.y < 300 ? 0.45 : 1,
    ex = (q) => q * (0.35 + 0.65 * Math.abs(q));
  return { roll: k1 ? k1 * low : ex(a.sx), pitch: k2 ? k2 * low : ex(a.sy) };
}
/* Turns the nose with the rudder by q degrees. The aircraft keeps its path at first, so it flies a little sideways */
function yaw(q) {
  a.h += q;
  a.side -= q;
}
const SIDE_T = 8; /* seconds the path takes to follow the nose after the rudder */
/* Autoland in a crosswind: the rudder lines the nose up with the runway and the bank stops the drift */
function straighten(d, il, vms) {
  const turn = (a.bank / Math.max(60, a.v)) * 20,
    bank = ((a.side / SIDE_T) * a.v) / 20 - clamp(il.c * 0.3, -2, 2);
  a.bank += clamp(bank - a.bank, -6 * d, 6 * d);
  yaw(clamp(dif(R32.h, a.h) - turn * d, -3 * d, 3 * d));
}
/* The autopilot banks and pitches to follow the route, the knobs or the ILS */
function autopilot(d, { eng, one, il, tk, vms, al0 }) {
  const dh = dif(steerTo(il, vms), a.h);
  if (a.gsC && a.y < 10 && wx.cross) straighten(d, il, vms);
  else a.bank += clamp(clamp(dh * (a.locC ? 2.2 : 1.5), -25, 25) - a.bank, -6 * d, 6 * d);
  const e = a.sAlt - alt();
  let vs =
    a.sVs != null && Math.sign(a.sVs) === Math.sign(e) && Math.abs(e) > 200
      ? a.sVs
      : clamp(e * 5, alt() > 10500 ? -2500 : -1500, 3000 - (alt() / 29000) * 1300);
  if (!eng) vs = Math.min(vs, -glideDrag() * a.v * tk * 101.3 + (a.v - (arr() ? spdT() : 220)) * 60);
  else if (one) vs = Math.min(vs, Math.max(0, (33000 - alt()) / 9));
  if (a.gsC && eng)
    vs =
      a.y < 14
        ? -(140 + a.y * 3.281 * 12)
        : -vms * Math.sin(3 * rad) * 196.85 + clamp((il.gh - a.y) * 12, -400, 400);
  const pt = Math.asin(clamp(vs / (Math.max(110, a.v) * tk * 101.3), -0.3, 0.3)) / rad + al0;
  a.pitch += clamp(pt - a.pitch, -3.5 * d, 3.5 * d);
}
/* On the runway: the nose lifts with the stick and the pedals steer */
function runwayRoll(d, il, iy) {
  if (!(iy > 0 && a.v < 110) && !a.landed) a.pitch += iy * 5 * d;
  if (a.v > 1) {
    /* the tyres pull the nose back to where the aircraft is going */
    const back = a.side * Math.min(1, 3 * d);
    a.h += back;
    a.side -= back;
    /* the wind on the tail swings the nose into it */
    if (wx.cross) a.h += windAngle(a.landed ? R32.h : 0, 70) * 0.14 * Math.min(1, a.v / 60) * d;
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
}
/* Flying by hand with the stick and pedals */
function handFly(d, ix1, iy, al0) {
  a.pitch += iy * 5 * d + (al0 - a.aoa);
  a.bank += (ix1 * 15 + a.pr * 2.5) * d;
  yaw(a.pr * (wx.cross ? 2.5 : 1.3) * d);
  if (!ix1 && Math.abs(a.bank) < 2) a.bank *= 1 - d;
}
/* Moves the aircraft along its path. Returns the angle of that path in degrees */
function move(d, { fly, AR, tk, al0 }) {
  a.aoa = al0;
  a.bank = clamp(a.bank, -33, 33);
  a.pitch = clamp(a.pitch, fly ? -15 : 0, 20);
  const st = fly && a.v < vst(),
    path = fly ? (st ? -6 : a.pitch - al0) : a.v < 135 || a.landed ? 0 : a.pitch - al0;
  a.y += a.v * 0.514 * tk * Math.sin(path * rad) * d;
  if (fly) {
    a.h += (a.bank / Math.max(60, a.v)) * 20 * d;
    a.side -= (a.side / SIDE_T) * d;
  }
  a.h = (a.h + 360) % 360;
  const m = a.v * 0.514 * tk * d,
    [wX, wZ] = fly ? windPush() : [0, 0];
  a.x += Math.sin((a.h + a.side) * rad) * m + wX * d;
  a.z += Math.cos((a.h + a.side) * rad) * m + wZ * d;
  /* leaving the ground: it was rolling straight, so at first the wind does not carry it */
  if (!fly && a.y > 0) a.side = windAngle(a.h, Math.max(40, a.v * 0.514 * tk));
  if (st) msg = "STALL! Lower the nose and add thrust.";
  else if (msg.startsWith("STALL")) msg = "";
  if (AR && fly) calls();
  return path;
}
/* First contact with the ground: a crash or a scored landing */
function touchdown(q, fpm, onRunway, AR) {
  if (a.gp < 1) return crash("You touched down without the gear locked down.");
  if (fpm > 1000) return crash(`You hit the ground at ${Math.round(fpm)} ft/min.`);
  if (!onRunway) return crash("You touched down off the runway.");
  if (AR && q.al > 0) return crash("You landed short of the runway 24R threshold.");
  if (AR) {
    a.landed = true;
    if (a.ga != null) {
      a.ga = null;
      step = ix.land;
    }
    a.athr = false;
    /* nose not in line with the movement: the tyres take the blow */
    a.side = dif(overGround(true)[0], a.h);
    const crab = Math.abs(a.side);
    const S0 = Math.round(-q.al),
      C0 = Math.abs(Math.round(q.c)),
      p = Math.round(
        clamp(
          100 -
            clamp((fpm - 200) / 6, 0, 45) -
            clamp((Math.abs(S0 - 400) - 250) / 12, 0, 35) -
            clamp((C0 - 2) * 1.6, 0, 25) -
            clamp((crab - 3) * 4, 0, 25),
          0,
          100,
        ),
      );
    a.score = `Touchdown at ${Math.round(fpm / 10) * 10} ft/min, ${S0} m past the threshold, ${C0} m ${q.c < 0 ? "left" : "right"} of the centreline${crab > 3 ? `, nose ${Math.round(crab)}° off the runway heading` : ""}. Score ${p}/100${a.ap ? " (autoland)" : ""}.`;
    msg = a.score;
  }
}
/* On the ground: touchdown, and staying on a runway */
function ground(d, { fly, AR, tk }, path, iy) {
  a.y = 0;
  const q = ils(),
    on32 = Math.abs(q.c) < 31 && q.al < 400 && q.al > -LN - 10,
    on36 = Math.abs(a.x + 500) < 32 && a.z > 100 && a.z < 4330,
    fpm = -a.v * tk * 101.3 * Math.sin(path * rad);
  if (fly) touchdown(q, fpm, on32 || on36, AR);
  else if (!on32 && !on36) crash("You ran off the runway.");
  if (a.crash) return;
  a.pitch = Math.max(0, a.pitch - (iy > 0 && !a.landed ? 0 : 1.5 * d));
  a.bank = 0;
}
/* From the takeoff run to the end of the landing roll */
function flyStep(d, eng, bk) {
  const f = flightNow(eng, bk);
  speedStep(d, f);
  navigation(f);
  const { roll, pitch } = stick(f.AR);
  f.al0 = aoa();
  if (a.ap && f.fly) autopilot(d, f);
  else if (!f.fly) runwayRoll(d, f.il, pitch);
  else handFly(d, roll, pitch, f.al0);
  const path = move(d, f);
  if (a.y <= 0) ground(d, f, path, pitch);
}
/* Height of the ground under the aircraft */
function terrain(d) {
  if (a.y > 0) {
    a.ft += d;
    const e0 = a.el;
    a.el = elAt(a.x);
    a.y += (e0 - a.el) / 3.281;
  }
}
function tick(d) {
  if (a.crash || a.frz) return;
  terrain(d);
  apuAndIrs(d);
  pedals(d);
  engineStart(d);
  failures(d);
  const eng = thrust(),
    bk = bkOn(),
    v0 = a.v,
    y0 = a.y,
    takeoff = step >= ix.to;
  pushback(d);
  if (step >= ix.taxi && !takeoff) taxi(d, eng, bk);
  if (a.crash) return;
  if (!t.jam) a.fl += clamp(s.flaps - a.fl, -0.25 * d, 0.25 * d);
  if (a.landed && step >= ix.vac) taxi(d, eng, bk);
  else if (takeoff) flyStep(d, eng, bk);
  if (a.crash) return;
  a.gp = clamp(a.gp + ((a.gear ? 1 : -1) * d) / 5, 0, 1);
  fanSpeed(d, eng);
  a.vs += ((((a.y - y0) * 3.281) / d) * 60 - a.vs) * Math.min(1, d * 3);
  a.acc += ((a.v - v0) / d - a.acc) * Math.min(1, d * 2);
  t.fob = Math.max(0, t.fob - ((E(1).FF + E(2).FF) / 3600) * (a.y > 0 ? 0.84 : 1) * d);
}
