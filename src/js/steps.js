/* STEPS: everything the player does, in order. Each step has an id, a text, the controls to highlight and a test that says when it is done */
"use strict";
const R = (b, f, me, atc, txt) => ({ txt, radio: [b, f, me, atc], keys: ["xfr"] }),
  S = (id, txt, keys, ok) => ({ id, txt, keys, ok });
const STEPS = [
  S(
    "",
    "Batteries 1 and 2 ON: press both so the white OFF goes out",
    ["bat1", "bat2"],
    () => s.bat1 && s.bat2,
  ),
  S("", "External power: press EXT PWR, AVAIL changes to ON", ["ext"], () => s.ext),
  S("", "APU fire test", ["fire"], () => t.fire),
  S("", "APU MASTER SW, then APU START. Wait for AVAIL", ["apum", "apus"], () => apuOk()),
  S("", "Turn the three IR selectors to NAV", irs, () => irs.every((k) => s[k])),
  S(
    "",
    "NAV & LOGO lights, SEAT BELTS, and EMER EXIT LT to ARM",
    ["nav", "belt", "emer"],
    () => s.nav && s.belt && s.emer,
  ),
  S("", "All six fuel pumps ON: every OFF light out", fuel, () => fuel.every((k) => s[k])),
  R(
    "Listen to ATIS",
    "130.855",
    null,
    "Barajas ATIS, information Kilo. Departure runway 36 left. Wind 360 degrees 8 knots. CAVOK. QNH 1018.",
    "Listen to the ATIS (weather and runway in use)",
  ),
  R(
    "Request clearance",
    "130.355",
    "Barajas Delivery, " + CS + ", at T4, information Kilo, request clearance to Barcelona.",
    CS + ", cleared to Barcelona, PINAR4N departure, runway 36 left, initial climb 13,000 feet, squawk 3254.",
    "Request the flight clearance",
  ),
  R(
    "Read back",
    "130.355",
    "Cleared to Barcelona, PINAR4N, 36 left, 13,000 feet, 3254, " + CS + ".",
    CS + ", readback correct.",
    "Read back (repeat) the clearance",
  ),
  S(
    "fmc",
    "MCDU · INIT page: FROM/TO, flight number, cost index and cruise level. The values are in the tablet's flight plan",
    ["mcdu"],
    () => fm.ft && fm.flt && fm.ci && fm.crz,
  ),
  S(
    "",
    "MCDU · F-PLN page: insert runway 36L with departure PINAR4N, then clear the discontinuity",
    ["mcdu"],
    () => fm.sid && !fm.disc,
  ),
  S(
    "",
    "MCDU · INIT page B: zero fuel weight with its centre of gravity, and block fuel",
    ["mcdu"],
    () => fm.zfw && fm.block,
  ),
  S(
    "",
    "MCDU · PERF page: V1, VR, V2, flaps and FLEX temperature",
    ["mcdu"],
    () => fm.v1 && fm.vr && fm.v2 && fm.flp && fm.flx,
  ),
  S("fcu", "Autopilot panel (FCU): press FD to turn the flight director on", ["fd"], () => a.fd),
  S(
    "",
    "FCU: turn the ALT knob to 13000, the altitude you were cleared to",
    ["kalt"],
    () => a.sAlt === 13000,
  ),
  S(
    "",
    "FCU: press the SPD and HDG windows. Dashes and a dot mean the flight computer controls them",
    ["wspd", "whdg"],
    () => a.sSpd == null && a.sHdg == null,
  ),
  S("", "APU BLEED ON (air for engine start)", ["bleed"], () => s.bleed),
  S("", "Disconnect external power", ["ext"], () => !s.ext),
  S("", "BEACON ON (warns that you are about to move)", ["beacon"], () => s.beacon),
  {
    ...R(
      "Request pushback",
      "123.255",
      "Barajas Apron, " + CS + ", stand at T4, request pushback and start.",
      CS + ", pushback and start approved, face south.",
      "Request pushback",
    ),
    id: "pushreq",
  },
  S("push", "Release the parking brake: the tug pushes you back", ["park"], () => t.push >= 1),
  S("", "ENG MODE selector to IGN/START", ["mode"], () => s.mode),
  S("", "ENG MASTER 2 ON. Watch N2, EGT and N1 rise on the engine display", ["m2"], () => running(2)),
  S("", "ENG MASTER 1 ON and wait for it to stabilise", ["m1"], () => running(1)),
  S("", "Set the parking brake", ["park"], () => s.park),
  S("", "ENG MODE selector back to NORM", ["mode"], () => !s.mode),
  S("", "APU BLEED OFF, then APU MASTER SW OFF", ["bleed", "apum"], () => !s.bleed && !s.apum),
  S("", "Flaps lever to 1 (1+F) for takeoff", ["flaps"], () => s.flaps === 1),
  S(
    "fctl",
    "Control check: move the stick fully up, down, left and right, then push each pedal",
    ["stk", "pedl", "pedr"],
    () => ["u", "d", "l", "r", "pl", "pr"].every((k) => a.fc[k]),
  ),
  S("", "Wait for the IRs to finish aligning", [], () => t.ir >= 100),
  {
    ...R(
      "Request taxi",
      "123.155",
      CS + ", ready to taxi.",
      CS + ", taxi to holding point Z4, runway 36 left, via R3, R1.",
      "Request taxi clearance",
    ),
    id: "taxireq",
  },
  S(
    "taxi",
    "Release the brake, add thrust and follow the yellow line with the tiller: left onto R1, stop at Z4",
    ["park", "tl", "stk"],
    () => a.x < -382 && a.x > -421 && Math.abs(a.z - 300) < 16 && a.v < 1,
  ),
  R(
    "Ready for departure",
    "118.080",
    "Barajas Tower, " + CS + ", holding point Z4, ready for departure.",
    CS + ", line up and wait runway 36 left.",
    "Tell the tower you are ready",
  ),
  S("lights", "Entering the runway: STROBE and LAND lights ON", ["strobe", "land"], () => s.strobe && s.land),
  S(
    "line",
    "Enter the runway and turn the tiller right onto the centreline, heading 360. Then stop",
    ["tl", "stk", "brk"],
    () => Math.abs(a.x + 500) < 9 && a.z > 315 && Math.abs(dif(a.h, 0)) < 7 && a.v < 1,
  ),
  {
    ...R(
      "Await clearance",
      "118.080",
      null,
      CS + ", wind 360 degrees 8 knots, runway 36 left, cleared for takeoff.",
      "Wait for takeoff clearance",
    ),
    id: "clr",
  },
  R(
    "Read back",
    "118.080",
    "Cleared for takeoff 36 left, " + CS + ".",
    "Have a good flight.",
    "Read back the takeoff clearance",
  ),
  S(
    "to",
    "Thrust levers to FLX or TOGA. At 140 kt pull the stick (drag down) to 15° on the PFD",
    ["tl", "stk"],
    () => a.y > 30,
  ),
  S("", "Positive climb: gear up", ["gear"], () => !a.gear),
  S(
    "",
    "Above 200 ft: press AP1. It follows what you set on the FCU and in the MCDU",
    ["ap"],
    () => a.ap || alt() > 6500,
  ),
  S("clb", "Passing 3500 ft: thrust levers back to CL", ["tl"], () => thr() === "CLB" && alt() > 3500),
  R(
    "Call Departure",
    "131.175",
    "Madrid Departure, " + CS + ", passing three thousand five hundred feet.",
    CS + ", radar contact, continue PINAR4N, climb to 13,000 feet.",
    "Switch to Departure",
  ),
  S("", "Accelerate to 200 kt and bring the flaps lever to 0", ["flaps"], () => !s.flaps && a.v >= 195),
  R(
    "Listen to Madrid",
    "131.175",
    null,
    CS + ", continue climb flight level 290, proceed on course to Barcelona.",
    "Madrid has a new altitude for you: listen",
  ),
  R(
    "Read back",
    "131.175",
    "Climb flight level 290, on course to Barcelona, " + CS + ".",
    null,
    "Read back the climb clearance",
  ),
  S("", "Turn the ALT knob right to 29000, your cruise level", ["kalt"], () => a.sAlt === 29000),
  S(
    "clmb",
    "Climbing to FL290. The flight computer follows the route and time speeds up little by little",
    [],
    () => alt() > 28800,
  ),
  {
    ...R(
      "Listen to Barcelona ATIS",
      "118.655",
      null,
      "Barcelona ATIS, information Lima. Landing runway 24 right. Wind 250 degrees 9 knots. CAVOK. QNH 1018.",
      "In cruise: listen to the weather at Barcelona",
    ),
    id: "atis",
  },
  S(
    "crz",
    "Cruise to Barcelona. Time runs fast until the descent. Good moment to read the approach chart",
    [],
    () => rem() < TOD,
  ),
  R(
    "Call Barcelona",
    "126.505",
    "Barcelona Approach, " + CS + ", flight level 290, information Lima.",
    CS + ", descend to 4,000 feet, expect ILS runway 24 right.",
    "Call Barcelona Approach: time to descend",
  ),
  S("", "Turn the ALT knob left to 4000", ["kalt"], () => a.sAlt === 4000),
  S(
    "down",
    "Descending along the coast, over the sea. Time slows down as you get closer",
    [],
    () => ils().al > DWN,
  ),
  {
    ...R(
      "Call Approach",
      "119.105",
      "Barcelona Approach, " + CS + ", 4,000 feet, inbound runway 24 right.",
      CS + ", turn left heading 270, descend to 2,000 feet, cleared ILS approach runway 24 right.",
      "Call the approach controller",
    ),
    id: "app",
  },
  S(
    "",
    "Turn the HDG knob left to 270: a wide left turn towards the runway axis",
    ["khdg"],
    () => (a.sHdg != null && Math.abs(dif(a.sHdg, 270)) <= 4) || a.locC,
  ),
  S("", "Turn the ALT knob left to 2000", ["kalt"], () => a.sAlt === 2000 || a.gsC),
  S("", "Press APPR: LOC and G/S arm in blue on the PFD", ["appr"], () => a.appr),
  S("", "Flaps 1 (below 230 kt)", ["flaps"], () => s.flaps >= 1),
  S("", "Arm the ground spoilers", ["arm"], () => s.arm),
  S("", "AUTO BRK to MED", ["ab2"], () => s.ab > 0),
  S("", "Wait for LOC in green: the aircraft turns onto the runway axis", [], () => a.locC),
  S("", "Flaps 2 (below 200 kt)", ["flaps"], () => s.flaps >= 2),
  S("", "Wait for G/S in green: the aircraft starts down the 3° glide slope", [], () => a.gsC),
  S("", "Gear down", ["gear"], () => a.gear),
  S("", "Flaps 3 (below 185 kt)", ["flaps"], () => s.flaps >= 3),
  S("", "Flaps FULL (below 177 kt)", ["flaps"], () => s.flaps === 4),
  {
    ...R(
      "Call Tower",
      "118.105",
      "Barcelona Tower, " + CS + ", ILS runway 24 right.",
      CS + ", wind 250 degrees 9 knots, runway 24 right, cleared to land.",
      "Call the tower",
    ),
    id: "twr",
  },
  R(
    "Read back",
    "118.105",
    "Cleared to land runway 24 right, " + CS + ".",
    null,
    "Read back the landing clearance",
  ),
  S(
    "land",
    "Leave AP1 on to autoland, or move the stick to land by hand: keep the magenta diamonds centred, at 30 ft pull gently and set IDLE",
    ["stk"],
    () => a.landed,
  ),
  S(
    "roll",
    "Pull the thrust levers down to REV. Stay on the centreline with the pedals",
    ["tl"],
    () => a.lev < -0.05 || a.v < 60,
  ),
  S("slow", "Slow below 30 kt, then levers back to IDLE", ["tl"], () => a.v < 30 && thr() === "IDLE"),
  {
    ...R(
      "Exit runway",
      "118.105",
      null,
      CS + ", welcome to Barcelona. Vacate left via R5 and hold short of the parallel taxiway.",
      "Listen to the tower",
    ),
    id: "vacreq",
  },
  S(
    "vac",
    "Taxi to the exit, turn the tiller left onto it and stop before the yellow double line",
    ["tl", "stk", "brk"],
    () => {
      const c = ils().c;
      return c < -70 && c > -150 && a.v < 1;
    },
  ),
  {
    ...R(
      "Call Ground",
      "121.655",
      "Barcelona Ground, " + CS + ", runway 24 right vacated, holding short.",
      CS + ", taxi to stand 24, Terminal 1. Follow the green lights.",
      "Runway vacated. Ask Ground for taxi instructions",
    ),
    id: "gnd",
  },
  R(
    "Read back",
    "121.655",
    "Stand 24, follow the green lights, " + CS + ".",
    null,
    "Read back the taxi instructions",
  ),
  S("", "After landing: flaps lever back to 0", ["flaps"], () => s.flaps === 0),
  {
    ...S("", "After landing: STROBE and LAND lights off", ["strobe", "land"], () => !s.strobe && !s.land),
    off: true,
  },
  S(
    "",
    "APU MASTER SW, then APU START: it will power the aircraft at the stand",
    ["apum", "apus"],
    () => s.apum && s.apus,
  ),
  S(
    "tin",
    "Follow the green lights to stand 24 and stop when the screen on the terminal says STOP",
    ["tl", "stk", "brk"],
    () => {
      const q = ils();
      return Math.abs(-q.al - GS) < 3.5 && q.c < GC + 2.5 && q.c > GC - 5 && a.v < 0.3;
    },
  ),
  S("", "At the stand: set the parking brake", ["park"], () => s.park),
  { ...S("", "APU on AVAIL: both ENG MASTER switches OFF", ["m1", "m2"], () => !s.m1 && !s.m2), off: true },
  {
    ...S(
      "",
      "Engines stopped: SEAT BELTS and BEACON off. The passengers can get up",
      ["belt", "beacon"],
      () => !s.belt && !s.beacon,
    ),
    off: true,
  },
];
/* GA: the circuit after a go-around. It ends where phase 8 starts, and the approach steps are flown again */
const GA = [
  S("", "Go-around: nose up to 15°, positive climb, gear up", ["gear"], () => !a.gear),
  S("", "Flaps lever to 1", ["flaps"], () => s.flaps <= 1),
  S("", "Above 1,500 ft: thrust levers back to CL", ["tl"], () => thr() === "CLB" && alt() > 1500),
  S("", "Press AP1 to fly the circuit on autopilot", ["ap"], () => a.ap),
  R(
    "Tell the tower",
    "118.105",
    "Barcelona Tower, " + CS + ", going around.",
    CS + ", roger, climb straight ahead to 3,000 feet, contact Approach.",
    "Tell the tower you are going around",
  ),
  R(
    "Call Approach",
    "119.105",
    "Barcelona Approach, " + CS + ", going around, request another approach.",
    CS + ", climb to 4,000 feet, turn left heading 154, then left heading 064.",
    "Ask Approach for another try",
  ),
  S("", "Turn the ALT knob right to 4000", ["kalt"], () => a.sAlt === 4000),
  S("", "Turn the HDG knob left to 154: out over the sea", ["khdg"], () => near(154)),
  S("", "Wait until you are far enough from the runway axis", [], () => ils().c < -5500),
  S("", "Turn the HDG knob left to 64: back, parallel to the runway", ["khdg"], () => near(64)),
  S("", "Flying back past the airport, to start the approach again", [], () => ils().al > DWN),
];
const near = (h) => a.sHdg != null && Math.abs(dif(a.sHdg, h)) <= 4;
const cur = () => (a.ga == null ? STEPS[step] : GA[a.ga]),
  ix = {};
/* on to the next step; after the last one of a go-around, back to the approach */
function next() {
  if (a.ga == null) step++;
  else if (++a.ga === GA.length) a.ga = null;
}
function goAround() {
  a.appr = a.locC = a.gsC = a.ap2 = false;
  a.sAlt = 3000;
  a.sHdg = RH;
  a.ga = 0;
  step = ix.app;
  msg =
    "Go-around: " +
    (a.ap ? "the autopilot climbs straight ahead." : "pull the nose up to 15° and climb straight ahead.");
}
STEPS.forEach((x, i) => {
  if (x.id) ix[x.id] = i;
});
