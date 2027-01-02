/* Restart, and starting the flight from any phase */
"use strict";
function reset() {
  s = { park: true, flaps: 0, spl: 0, arm: false, ab: 0 };
  for (const k of OVER) s[k] = false;
  for (const k of [
    "elac",
    "sec",
    "fac",
    "oxy",
    "hy1",
    "hye",
    "hy2",
    "gen1",
    "gen2",
    "apug",
    "pk1",
    "pk2",
    "eb1",
    "eb2",
  ])
    s[k] = true;
  t = {
    apu: 0,
    ir: 0,
    fire: 0,
    fireT: 0,
    e1: 0,
    e2: 0,
    push: 0,
    fob: 7400,
    bat: BAT,
    s1: 0,
    s2: 0,
    fs: 0,
    jam: false,
    hold: 0,
    al: [],
    ding: false,
  };
  a = {
    x: 0,
    z: 0,
    y: 0,
    h: 270,
    pitch: 0,
    bank: 0,
    v: 0,
    d: 0,
    lev: 0,
    n1: 0,
    gear: true,
    gp: 1,
    ap: false,
    athr: true,
    fd: true,
    crash: false,
    wp: 0,
    vs: 0,
    acc: 0,
    sx: 0,
    sy: 0,
    sSpd: null,
    sHdg: null,
    sAlt: 13000,
    sVs: null,
    el: 1985,
    fl: 0,
    aoa: 2.5,
    appr: false,
    locOnly: false,
    locC: false,
    gsC: false,
    ap2: false,
    landed: false,
    gsp: false,
    st: 0,
    tx: false,
    ft: 0,
    frz: false,
    pd: 0,
    pr: 0,
    slip: 0,
    side: 0,
    fc: {},
    score: "",
    ra: 9999,
    ga: null,
  };
  step = 0;
  lastStep = -1;
  freq = "";
  msg = "Aircraft switched off at T4.";
  $("radio").innerHTML = "";
  $("cap").hidden = true;
  ecp = "AUTO";
}
function startPhase() {
  const n = +$("phase").value;
  hush();
  reset();
  fmReset(n >= 1);
  const on = (...k) => k.forEach((q) => (s[q] = true));
  if (n) {
    on("bat1", "bat2", "nav", "belt", "emer", "smoke", ...fuel, ...irs);
    Object.assign(t, { fire: 1, ir: 100 });
  }
  if (n === 0.5) {
    on("ext", "apum", "apus");
    t.apu = 100;
    t.ir = 35;
    step = ix.fmc;
    freq = "130.355";
    msg = "Cleared to Barcelona via PINAR4N. Time to program the flight computer.";
  }
  if (n === 1) {
    on("apum", "apus", "bleed", "beacon");
    t.apu = 100;
    step = ix.pushreq;
    msg = "APU running. Ready for pushback.";
  }
  if (n > 1) {
    on("beacon", "m1", "m2");
    s.flaps = 1;
    a.fl = 1;
    Object.assign(t, { e1: 100, e2: 100, push: 1 });
    a.h = 0;
    a.n1 = 19.5;
  }
  if (n === 2) {
    Object.assign(a, { x: 120, z: -60 });
    step = ix.taxireq;
    msg = "Engines running, pushback complete.";
  }
  if (n === 3) {
    s.park = false;
    on("strobe", "land", "nose");
    Object.assign(a, { x: -500, z: 420, d: END });
    step = ix.clr;
    msg = "Lined up on runway 36L.";
  }
  if (n === 4) {
    a.ap = true;
    s.park = false;
    on("strobe", "land");
    Object.assign(a, {
      x: -500,
      z: 5000,
      y: 160,
      v: 180,
      pitch: 10,
      lev: 1,
      n1: 90,
      gear: false,
      gp: 0,
      d: END,
    });
    step = ix.clb;
    msg = "Airborne, gear up, AP1 on.";
  }
  if (n > 4) {
    s.park = false;
    on("strobe", "land");
    s.flaps = 0;
    a.fl = 0;
    const Y = (A, x) => {
      a.el = elAt(x);
      a.y = (A - a.el) / 3.281;
    };
    Object.assign(a, { lev: 0.7, n1: 50, ap: true, gear: false, gp: 0, d: END });
    if (n === 4.5) {
      const x = 120 * NM;
      Object.assign(a, { x, z: 33.7 * NM, h: 84, v: 290, n1: 82, sAlt: 29000, wp: 6, ft: 1080 });
      Y(29000, x);
      s.land = false;
      t.fob = 5900;
      a.aoa = a.pitch = aoa();
      step = ix.atis;
      freq = "131.175";
      msg = "Cruising at FL290, on autopilot.";
    }
    if (n === 5) {
      [a.x, a.z] = L32(-DWN, DWC);
      Object.assign(a, { h: 64, v: 245, sAlt: 4000, sHdg: 64, frz: true, wp: WP.length, ft: 2640 });
      Y(4000, a.x);
      t.fob = 4900;
      a.aoa = a.pitch = aoa();
      step = ix.app;
      freq = "126.505";
      msg = "4000 ft on autopilot, over the sea next to Barcelona. The aircraft waits for your call.";
    }
    if (n === 6) {
      s.flaps = a.fl = 4;
      on("nose");
      s.arm = true;
      s.ab = 2;
      t.fob = 4750;
      [a.x, a.z] = L32(-5 * NM, 0);
      Object.assign(a, {
        h: RH,
        v: 137,
        gear: true,
        gp: 1,
        appr: true,
        locC: true,
        gsC: true,
        sAlt: 2000,
        wp: 1,
        ft: 2900,
        el: 10,
        y: (5 * NM + 317) * Math.tan(3 * rad),
      });
      a.aoa = aoa();
      a.pitch = a.aoa - 3;
      step = ix.twr;
      msg = "On the ILS, 5 NM from runway 24R.";
    }
    a.ra = a.y * 3.281;
    if (n === 7) {
      [a.x, a.z] = L32(EX[0] + 217, -122);
      Object.assign(a, {
        h: RH - 37,
        v: 0,
        y: 0,
        ra: 0,
        el: 10,
        lev: 0,
        n1: 19.5,
        ap: false,
        athr: false,
        gear: true,
        gp: 1,
        landed: true,
        tx: true,
        appr: false,
        sAlt: 2000,
        wp: 2,
        ft: 3000,
        pitch: 0,
      });
      s.park = false;
      s.flaps = a.fl = 4;
      s.arm = false;
      on("nose");
      t.fob = 4600;
      step = ix.gnd;
      freq = "118.105";
      msg = "Off runway 24R, holding short of the parallel taxiway.";
    }
  }
  SCR.over = SCR.main = 0;
  view = "";
  setView(n ? "main" : "over");
  $("scroll").scrollTop = 0;
  draw();
}
