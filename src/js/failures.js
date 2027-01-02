/* Failures with consequences: fuel, electrics, IRs and flap overspeed. ALERTS is what the engine display and the bar at the top say about them */
"use strict";
const STARVE = 10,
  BAT = 600,
  GRAVITY = 15000; /* seconds an engine lasts without fuel, seconds the batteries last, and feet up to which fuel flows without pumps */
const VFE = [350, 230, 200, 185, 177],
  JAM = 300; /* speed limit for each flap position, and knots x seconds over it until they jam */
const PUMPS = [null, ["f1", "f2", "c1", "c2"], ["f3", "f4", "c1", "c2"]];
const flapNow = () => (t.jam ? Math.round(a.fl) : s.flaps),
  vfe = () => VFE[flapNow()],
  over = () => a.y > 0 && a.v > vfe() + 4;
const both = () => running(1) && running(2),
  any = () => running(1) || running(2),
  /* in the air, and to taxi in after landing, one engine is enough */
  thrust = () => (a.y > 0 || a.landed ? any() : both());
const pumped = (n) => PUMPS[n].some((k) => s[k]),
  fed = (n) => t.fob > 0 && (pumped(n) || alt() < GRAVITY),
  flameout = (n) => t["s" + n] >= STARVE,
  windmill = () => a.y > 0 && a.v > 150;
const apOk = () => acPower() && t.ir >= 100,
  emer = () => a.y > 0 && !acPower();
/* [text on the engine display, red, when, what to do] */
const engineOut = (n) => [
  `ENG ${n} FAIL`,
  false,
  () => any() && !running(n),
  () =>
    !s["m" + n]
      ? `Engine ${n} is off. With one engine you climb slowly and fly at 250 kt at most. To restart it: ENG MODE to IGN/START and ENG MASTER ${n} ON.`
      : !fed(n)
        ? `Engine ${n} has no fuel. Turn its fuel pumps ON, then ENG MODE to IGN/START.`
        : `Engine ${n} stopped. To restart it: ENG MODE to IGN/START, and keep above 150 kt.`,
];
const lowPressure = (n, side) => [
  `FUEL ${side} PUMPS LO PR`,
  false,
  () => running(n) && t.fob > 0 && !fed(n),
  () =>
    fed(3 - n)
      ? `No fuel pump feeds engine ${n}: it will stop in seconds. Fuel pumps ON.`
      : "No fuel pumps are on: both engines will stop in seconds. Fuel pumps ON.",
];
const ALERTS = [
  [
    "ALL ENGINES FAIL",
    true,
    () => !any(),
    () =>
      t.fob <= 0
        ? "No fuel left: both engines stopped. Lower the nose and glide at about 220 kt."
        : "Both engines stopped. Lower the nose and glide at about 220 kt. Fuel pumps and engine masters ON, then ENG MODE to IGN/START.",
  ],
  [
    "OVERSPEED",
    true,
    over,
    () =>
      flapNow()
        ? `Too fast for this flap position: the limit is ${vfe()} kt. Slow down or raise the flaps, or they will jam.`
        : `Too fast: the limit is ${vfe()} kt. Slow down.`,
  ],
  [
    "ELEC EMER CONFIG",
    true,
    emer,
    () =>
      power()
        ? `No generator: autopilot, autothrust and two screens are lost. Batteries last ${Math.ceil(t.bat / 60)} min. GEN 1 or GEN 2 ON, or start the APU.`
        : "No electricity at all. Turn on GEN 1, GEN 2 or a battery.",
  ],
  lowPressure(1, "L"),
  lowPressure(2, "R"),
  engineOut(1),
  engineOut(2),
  [
    "NAV IR FAULT",
    false,
    () => power() && t.ir < 100,
    () =>
      irs.some((k) => s[k])
        ? "The IRs are aligning again: no autopilot, heading or map until they finish. Keep the wings level."
        : "No IR: the autopilot, attitude, heading and map are lost. Turn an IR selector to NAV.",
  ],
  [
    "FLAPS LOCKED",
    false,
    () => t.jam,
    () =>
      `The flaps jammed at ${["0", "1", "2", "3", "FULL"][flapNow()]} after the overspeed. Land faster: about ${APP[flapNow()]} kt.`,
  ],
  [
    "AUTO FLT A/THR OFF",
    false,
    () => !a.athr && thr() === "CLB" && any() && acPower(),
    () => "Autothrust is off: with the levers in CL the aircraft speeds up to 320 kt. Press A/THR.",
  ],
  ["FUEL LO LVL", false, () => t.fob < 1500, () => "Less than 1,500 kg of fuel left: land soon."],
];
const alerts = () => (a.y > 0 && !a.crash ? ALERTS.filter((q) => q[2]()) : []);
/* what the bar at the top says: the most serious failure */
function alertText() {
  if (a.landed && !a.crash && !any() && step <= ix.tin)
    return "You landed without engines and are safe. A tug will take the aircraft from here: press Restart to fly again.";
  const q = alerts()[0];
  return !q ? "" : hint ? q[3]() : q[0];
}
function failures(d) {
  const flying = a.y > 0;
  for (const n of [1, 2]) t["s" + n] = fed(n) ? 0 : Math.min(STARVE, t["s" + n] + d);
  if (acPower()) t.bat = Math.min(BAT, t.bat + d);
  else if (flying && (s.bat1 || s.bat2)) t.bat = Math.max(0, t.bat - d);
  if (flying) {
    if (a.ap && !apOk()) a.ap = a.ap2 = false;
    if (a.athr && !acPower()) a.athr = false;
    if (over() && flapNow() && !t.jam) {
      t.fs += (a.v - vfe()) * d;
      if (t.fs >= JAM) t.jam = true;
    }
  }
  /* a new failure slows time down to normal, so that there is time to react */
  t.hold = Math.max(0, t.hold - d);
  const now = alerts().map((q) => q[0]);
  if (now.some((q) => !t.al.includes(q))) {
    t.hold = 15;
    t.ding = true;
    if (!msg.startsWith("STALL")) msg = "";
  }
  t.al = now;
}
