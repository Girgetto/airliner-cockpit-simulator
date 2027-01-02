/* Hover explanations, only while Hints is on */
"use strict";
const NOFX = " It lights up but does not affect this flight.";
const TIPS = {
  hint: [
    "Hints",
    "Turns the suggestions on or off: next step, yellow outlines and these explanations. With hints off you fly from memory.",
  ],
  phase: [
    "Starting point",
    "Start from any part of the flight. From there it continues without a break until you park.",
  ],
  wx: [
    "Conditions",
    "Day or night, calm air, a strong crosswind at both runways or fog down to 600 metres. You can change them in flight.",
  ],
  vo: ["Overhead", "Shows the panel above the pilots: electrics, fuel, APU, lights."],
  vm: ["Main panel", "Shows the window, the screens and the pedestal."],
  snd: ["Sound", "Engines, wind and cockpit sounds."],
  voice: ["Voice", "Reads the radio calls and height callouts aloud."],
  fast: [
    "Time",
    "Auto: speeds up little by little while the autopilot flies and you have nothing to do, up to ×90 in cruise. ×2 to ×32: your own speed, before taxi and while the autopilot flies. It drops to ×4 at most when you have something to do, and to ×1 while you taxi, fly by hand or touch down. ×1: real time.",
  ],
  mcb: ["MCDU", "Opens the flight computer, where the route, weights and speeds are entered."],
  tabb: ["Tablet", "Flight plan, airport maps and route charts."],
  chk: ["Checklist", "The full list of steps, with the finished ones in green."],
  kb: ["Keys", "All the keyboard shortcuts."],
  reset: ["Restart", "Starts the chosen phase again."],
  act: ["Radio", "Makes the next radio call, or listens to the controller."],
  go: ["Show me", "Moves the view to the next control."],
  ir1: [
    "IR 1",
    "Inertial reference unit. NAV starts the alignment that tells the aircraft where it is and which way is up.",
  ],
  ir2: [
    "IR 2",
    "Second inertial unit, a backup for the first. In the air one is enough; with none you lose the autopilot and the map.",
  ],
  ir3: ["IR 3", "Third inertial unit, a spare for the other two."],
  elac: ["Flight computer 1", "Turns stick movements into control surface movements." + NOFX],
  sec: ["Flight computer 2", "Backup for the flight controls." + NOFX],
  fac: ["Flight computer 3", "Rudder and stability." + NOFX],
  rcdr: ["Recorder ground control", "Runs the flight recorders while parked." + NOFX],
  oxy: ["Crew oxygen", "Supplies the pilots' masks." + NOFX],
  fire: ["APU fire test", "Checks that the fire warning works. Required before starting the APU."],
  firelt: ["APU fire", "Lights red during the test, or if the APU were on fire."],
  hy1: [
    "Engine 1 hydraulic pump",
    "Hydraulic pressure from engine 1. FAULT is normal while the engine is off." + NOFX,
  ],
  hye: ["Electric hydraulic pump", "Backup hydraulic pressure." + NOFX],
  hy2: [
    "Engine 2 hydraulic pump",
    "Hydraulic pressure from engine 2. FAULT is normal while the engine is off." + NOFX,
  ],
  f1: [
    "Left tank pump 1",
    "Sends fuel from the left wing to engine 1. No light means on. High up, an engine with no pumps stops in seconds.",
  ],
  f2: ["Left tank pump 2", "Second pump for the left wing tank."],
  c1: ["Centre tank pump 1", "Sends fuel from the centre tank to both engines."],
  c2: ["Centre tank pump 2", "Second pump for the centre tank."],
  f3: ["Right tank pump 1", "Sends fuel from the right wing to engine 2."],
  f4: ["Right tank pump 2", "Second pump for the right wing tank."],
  bat1: ["Battery 1", "The first power source of a cold aircraft. OFF lit means off; no light means on."],
  bat2: ["Battery 2", "Second battery, used together with battery 1."],
  v1: ["Battery 1 voltage", "Around 25.7 V on battery alone, 28.1 V when something is charging it."],
  v2: ["Battery 2 voltage", "Around 25.7 V on battery alone, 28.1 V when something is charging it."],
  gen1: [
    "Generator 1",
    "Electricity from engine 1. FAULT is normal while the engine is off. In the air the autopilot needs at least one generator.",
  ],
  gen2: ["Generator 2", "Electricity from engine 2. FAULT is normal while the engine is off."],
  apug: ["APU generator", "Electricity from the APU. It can replace both engine generators."],
  ext: ["External power", "Electricity from a ground unit. AVAIL: it is plugged in. ON: you are using it."],
  pk1: ["Pack 1", "Air conditioning." + NOFX],
  pk2: ["Pack 2", "Air conditioning." + NOFX],
  eb1: ["Engine 1 bleed", "Hot air taken from engine 1." + NOFX],
  eb2: ["Engine 2 bleed", "Hot air taken from engine 2." + NOFX],
  bleed: [
    "APU bleed",
    "Compressed air from the APU. It spins the engines during start; turn it off afterwards.",
  ],
  wai: ["Wing anti-ice", "Heats the front edge of the wings." + NOFX],
  ea1: ["Engine 1 anti-ice", "Heats the engine 1 intake." + NOFX],
  ea2: ["Engine 2 anti-ice", "Heats the engine 2 intake." + NOFX],
  prb: ["Probe heat", "Keeps the speed sensors free of ice." + NOFX],
  strobe: ["Strobe lights", "Bright white flashes on the wing tips, used on the runway and in flight."],
  beacon: [
    "Beacon",
    "Red flashing light. It warns people outside that the aircraft is about to move or start engines.",
  ],
  wing: ["Wing lights", "Light up the wings to check for ice." + NOFX],
  nav: [
    "Navigation and logo lights",
    "Red, green and white lights that show others which way you are facing.",
  ],
  rto: ["Runway turn-off lights", "Light up the sides when leaving the runway." + NOFX],
  land: ["Landing lights", "Main lights for takeoff and landing."],
  nose: ["Nose light", "Light on the nose gear for taxi and takeoff."],
  apum: [
    "APU master switch",
    "Powers up the APU, the small engine in the tail that gives electricity and air on the ground.",
  ],
  apus: ["APU start", "Starts the APU once the master switch is on. Wait for the green AVAIL."],
  belt: ["Seat belt sign", "Tells the passengers to buckle up."],
  smoke: ["No smoking sign", "Lights the cabin sign."],
  emer: ["Emergency exit lights", "ARM makes them come on by themselves if power is lost."],
  view: ["Cockpit window", "The view from the left seat."],
  spd: ["Speed", "Turn the knob to choose a speed. Press the window to let the computer manage it again."],
  hdg: [
    "Heading",
    "Turn the knob to choose a direction. Press the window to follow the programmed route again.",
  ],
  alt: ["Altitude", "The altitude at which the autopilot will level off."],
  vs: ["Vertical speed", "How fast to climb or descend, in feet per minute. Press the window to cancel it."],
  wr: ["Map range", "Distance shown on the navigation display: 10, 20, 40, 80 or 160 miles."],
  loc: ["LOC", "Follows only the runway axis, left and right."],
  appr: ["APPR", "Follows the full landing beam: the runway axis and the 3° descent."],
  ap: ["Autopilot 1", "Flies the aircraft. Only in the air. Moving the stick disconnects it."],
  ap2: ["Autopilot 2", "Second autopilot, added for an automatic landing once APPR is armed."],
  athr: ["Autothrust", "Adjusts engine power to hold the speed, with the thrust levers at CL."],
  fd: ["Flight director", "Green cross on the flight display that shows where to steer."],
  pfd: [
    "Primary flight display",
    "Speed on the left, horizon in the middle, altitude on the right, heading below. The top line shows what the autopilot is doing.",
  ],
  nd: ["Navigation display", "Map with your route in green. Press it to change the range."],
  ewd: ["Engine display", "Engine speed (N1, N2), temperature (EGT), fuel flow, flaps and reminders."],
  sd: ["System display", "Details of one system. It changes by itself, or choose a page below."],
  pad: [
    "Sidestick",
    "Pull down to raise the nose, push up to lower it, left and right to bank. Let go and the aircraft holds its attitude.",
  ],
  till: ["Tiller", "Turns the nose wheel on the ground. Slow down to about 12 kt before a turn."],
  pedl: [
    "Left pedal",
    "Turns the nose left with the rudder. On the runway it keeps you on the centreline; while taxiing it only makes small corrections.",
  ],
  pedr: [
    "Right pedal",
    "Turns the nose right with the rudder. On the runway it keeps you on the centreline; while taxiing it only makes small corrections.",
  ],
  brk: ["Brakes", "Hold to slow down on the ground."],
  tl: [
    "Thrust levers",
    "TOGA: full power. FLX: normal takeoff. CL: climb and autothrust. IDLE: minimum. REV: reverse, on the runway only.",
  ],
  gear: ["Landing gear", "Raises or lowers the wheels. Locked on the ground."],
  glt: ["Gear lights", "Green: down and locked. Red: moving. Dark: up."],
  m1: ["Engine 1 master", "Opens the fuel and starts engine 1, the left one. Start one engine at a time."],
  m2: ["Engine 2 master", "Opens the fuel and starts engine 2, the right one. It is usually started first."],
  mode: [
    "Engine mode",
    "IGN/START prepares the engines to start, also in the air. Back to NORM once both are running.",
  ],
  flaps: [
    "Flaps",
    "Extend the wings to fly slowly. 1 for takeoff, FULL for landing. Each position has a speed limit: stay above it too long and the flaps jam.",
  ],
  spl: ["Speed brake", "Panels on the wings that slow the aircraft in flight."],
  arm: ["Ground spoilers", "Once armed, the wing panels open by themselves at touchdown."],
  park: ["Parking brake", "Keeps the aircraft still on the ground."],
  ab1: ["Autobrake LO", "Gentle automatic braking after landing. Needs the ground spoilers armed."],
  ab2: ["Autobrake MED", "Medium automatic braking, the usual choice for landing."],
  ab3: ["Autobrake MAX", "Strongest automatic braking."],
  fa: ["Active frequency", "The radio frequency you are using now."],
  fs: ["Standby frequency", "The next frequency, ready to swap in."],
  xfr: ["Transfer", "Swaps to the standby frequency and makes the radio call."],
  radio: ["Radio log", "Everything said on the radio so far."],
  tpause: ["Pause", "Stops the aircraft while you read."],
  tx: ["Close", "Closes the tablet."],
  mcc: ["Close", "Closes the flight computer. The entries are kept."],
  scr: ["MCDU screen", "Boxes in amber must be filled in. What you type appears on the bottom line."],
};
const TIPP = {
  AUTO: "Shows the page that matters at each moment.",
  ENG: "Oil, vibration, ignition and start valves.",
  ELEC: "Batteries, generators and electrical buses.",
  FUEL: "Fuel in each tank and the pumps.",
  APU: "Speed and temperature of the APU.",
  WHEEL: "Landing gear, brakes and spoilers.",
  "F/CTL": "Ailerons, elevators and rudder moving as you move the controls.",
};
const TIPM = {
  DIR: "Fly straight to a point of the route.",
  PROG: "Progress of the flight.",
  PERF: "Takeoff and landing speeds.",
  INIT: "Start here: origin, destination, flight number and weights.",
  "F-PLN": "The route, point by point.",
  "RAD NAV": "Radio beacons and the landing system.",
  "FUEL PRED": "Fuel left on arrival.",
  DATA: "Not used in this game.",
  MENU: "Not used in this game.",
  "SEC F-PLN": "Not used in this game.",
  "ATC COMM": "Not used in this game.",
  AIRPORT: "Not used in this game.",
  CLR: "Deletes the last character or a message. On an empty line, writes CLR to delete an item.",
  OVFY: "Not used in this game.",
  SP: "Space.",
  "+/−": "Minus or plus sign.",
  "←": "Previous page.",
  "→": "Next page.",
  "↑": "Scroll up the list.",
  "↓": "Scroll back down.",
};
function tipOf(el) {
  for (; el && el !== document.body && el.nodeType === 1; el = el.parentNode) {
    const d = el.dataset || {};
    if (d.p && TIPP[d.p]) return [el, [d.p + " page", TIPP[d.p]]];
    if (d.f) return [el, TIPS[d.f]];
    if (d.m) {
      if (TIPM[d.m]) return [el, [d.m, TIPM[d.m]]];
      if (/^[1-6][LR]$/.test(d.m))
        return [
          el,
          ["Line key " + d.m, "Enters what you typed into this line, or opens what the line shows."],
        ];
      return null;
    }
    if (el.id) {
      if (/^w(spd|hdg|alt|vs)$/.test(el.id)) return [el, TIPS[el.id.slice(1)]];
      if (TIPS[el.id]) return [el, TIPS[el.id]];
    }
  }
  return null;
}
let tipT = 0,
  tipE = null;
function tipHide() {
  clearTimeout(tipT);
  tipE = null;
  $("tip").hidden = true;
}
function tipShow(el, c) {
  const b = $("tip");
  b.firstChild.textContent = c[0];
  b.lastChild.textContent = c[1];
  b.hidden = false;
  const r = el.getBoundingClientRect(),
    w = b.offsetWidth,
    q = b.offsetHeight,
    big = r.height > 160;
  let y = big ? r.top + 8 : r.bottom + 9;
  if (y + q > innerHeight - 6) y = r.top - q - 9;
  if (y < 6) y = 6;
  b.style.left = clamp(r.left + r.width / 2 - w / 2, 6, innerWidth - w - 6) + "px";
  b.style.top = y + "px";
}
function tipAt(target, wait) {
  if (!hint) return tipHide();
  const f = tipOf(target);
  if (!f) return tipHide();
  if (f[0] === tipE) return;
  tipHide();
  tipE = f[0];
  tipT = setTimeout(() => {
    if (hint && tipE === f[0] && f[0].isConnected) tipShow(...f);
  }, wait);
}
document.addEventListener("pointerover", (e) => {
  if (e.pointerType === "mouse" && !e.buttons) tipAt(e.target, 350);
});
document.addEventListener(
  "pointermove",
  (e) => {
    if (!tipE && e.pointerType === "mouse" && !e.buttons) tipAt(e.target, 350);
  },
  { passive: true },
);
document.addEventListener("pointerout", (e) => {
  if (e.pointerType === "mouse" && !e.relatedTarget) tipHide();
});
document.addEventListener("focusin", (e) => {
  if (e.target.matches(":focus-visible")) tipAt(e.target, 350);
});
document.addEventListener("focusout", tipHide);
/* touch: a long press explains a button without pressing it */
let lpT = 0,
  lpOn = false;
document.addEventListener(
  "pointerdown",
  (e) => {
    const keep = tipE;
    tipHide();
    if (e.pointerType === "mouse") {
      tipE = keep;
      return;
    }
    lpOn = false;
    clearTimeout(lpT);
    if (!hint || !e.target.closest(".pb,.tg,.rot,.ms,.key,#tools button,.lcd")) return;
    const f = tipOf(e.target);
    if (f)
      lpT = setTimeout(() => {
        lpOn = true;
        tipE = f[0];
        tipShow(...f);
      }, 500);
  },
  true,
);
for (const q of ["pointerup", "pointercancel"])
  document.addEventListener(
    q,
    (e) => {
      clearTimeout(lpT);
      if (lpOn && e.pointerType !== "mouse")
        setTimeout(() => {
          lpOn = false;
          tipHide();
        }, 2200);
    },
    true,
  );
document.addEventListener(
  "click",
  (e) => {
    if (lpOn) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true,
);
document.addEventListener("contextmenu", (e) => {
  if (lpOn) e.preventDefault();
});
$("scroll").addEventListener(
  "scroll",
  () => {
    clearTimeout(lpT);
    tipHide();
  },
  { passive: true },
);
