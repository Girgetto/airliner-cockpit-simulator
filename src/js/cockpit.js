/* What happens when a button is pressed, which lights are on, and the hints for the next step */
"use strict";
function act() {
  const x = cur();
  if (a.crash) return startPhase();
  if (!x || !x.radio) return;
  if (!power()) {
    msg = "The radio needs electrical power.";
    return draw();
  }
  let [, f, me, atc] = x.radio;
  freq = f;
  a.frz = false;
  if (x.id === "vacreq" && -ils().al > 1600) atc = atc.replace("R5", "R6");
  atc = radioLine(atc);
  if (me) say(f, me, true);
  if (atc) say(f, atc);
  next();
  msg = "";
  draw();
}
function press(k) {
  msg = "";
  const on = !s[k];
  if (!["bat1", "bat2", "gen1", "gen2", "ext", "park"].includes(k) && !power()) {
    msg = "Nothing happens: the aircraft has no electrical power.";
    return draw();
  }
  if (k === "fire") {
    t.fire = 1;
    t.fireT = 3;
    msg = "APU FIRE light and warning. Test successful.";
    return draw();
  }
  if (k === "apus") {
    if (!s.apum) msg = "APU MASTER SW first.";
    else if (!t.fire) msg = "Do the fire test first.";
    else s.apus = true;
    return draw();
  }
  if ((k === "m1" || k === "m2") && on) {
    const o = k === "m1" ? t.e2 : t.e1;
    msg = !s.mode
      ? "No ignition: turn ENG MODE to IGN/START."
      : !air() && !windmill()
        ? "Engine not turning: no air from the APU (APU BLEED)."
        : !fuel.some((f) => s[f])
          ? "No light-up: no fuel pumps on."
          : a.lev > 0.02 && a.y <= 0
            ? "Thrust levers to IDLE before starting."
            : !s.beacon
              ? "Turn the BEACON on before engine start."
              : o > 0 && o < 100
                ? "Start one engine at a time."
                : "";
    if (msg) return draw();
  }
  if ((k === "m1" || k === "m2") && !on && step > ix.tin && !apuOk() && !s.ext) {
    msg = "Wait for APU AVAIL, or the aircraft goes dark.";
    return draw();
  }
  if (k === "park" && !on && step < ix.push) {
    msg = "You are not cleared to move yet.";
    return draw();
  }
  s[k] = on;
  if (k === "apum" && !on) {
    s.apus = false;
    s.bleed = false;
  }
  draw();
}
document
  .querySelectorAll("#over button,#engp button,#pkp button")
  .forEach((b) => (b.onclick = () => press(b.id)));
/* legends: [upper, class, lower, class] */
function legend(k) {
  const O = s[k] ? ["", "", "", ""] : ["", "", "OFF", "w"];
  switch (k) {
    case "bat1":
    case "bat2":
      return O;
    case "ext":
      return s.ext ? ["", "", "ON", "c"] : step < ix.push ? ["AVAIL", "g", "", ""] : ["", "", "", ""];
    case "apum":
      return ["", "", s.apum ? "ON" : "", s.apum ? "c" : ""];
    case "apus":
      return apuOk() ? ["AVAIL", "g", "", ""] : s.apus ? ["", "", "ON", "c"] : ["", "", "", ""];
    case "bleed":
    case "wai":
    case "ea1":
    case "ea2":
    case "prb":
    case "rcdr":
      return ["", "", s[k] ? "ON" : "", s[k] ? "c" : ""];
    case "gen1":
    case "hy1":
      return s[k] ? [running(1) ? "" : "FAULT", "a", "", ""] : O;
    case "gen2":
    case "hy2":
      return s[k] ? [running(2) ? "" : "FAULT", "a", "", ""] : O;
    case "fire":
      return ["TEST", "w", "", ""];
    default:
      return O;
  }
}
function draw() {
  while (cur() && cur().ok && cur().ok()) next();
  const x = cur(),
    keys = hint && x ? x.keys.filter((k) => !(k === "park" && x.id === "taxi" && !s.park)) : [],
    P = power();
  if (x !== lastStep) {
    lastStep = x;
    if ($("task").scrollTop) $("task").scrollTop = 0;
  }
  document.querySelectorAll(".pb").forEach((b) => {
    const l = P || /^bat/.test(b.id) ? legend(b.id) : ["", "", "", ""],
      c = b.querySelectorAll("i");
    c[0].textContent = l[0];
    c[0].className = l[1];
    c[1].textContent = l[2];
    c[1].className = l[3];
  });
  document.querySelectorAll(".tg,.ms").forEach((b) => {
    b.classList.toggle("on", !!s[b.id]);
    b.setAttribute("aria-pressed", !!s[b.id]);
  });
  irs.forEach((k) => ($(k).querySelector(".kn").style.transform = `rotate(${s[k] ? 0 : -50}deg)`));
  $("mode").querySelector(".kn").style.transform = `rotate(${s.mode ? 50 : 0}deg)`;
  $("park").querySelector(".kn").style.transform = `rotate(${s.park ? 50 : -50}deg)`;
  document.querySelectorAll(".pb,.tg,.rot,.ms,.key,.lv,.hw,.fk .kn,.fk .lcd,.ped,#gear,#brk").forEach((b) => {
    if (b.id) b.classList.toggle("hint", keys.includes(b.id));
  });
  $("firelt").classList.toggle("lit", t.fireT > 0);
  $("v1").textContent = $("v2").textContent = P && acPower() ? "28.1V" : "25.7V";
  $("irlcd").textContent = !P
    ? " "
    : irs.every((k) => s[k])
      ? t.ir >= 100
        ? "N4028.4 W00333.6"
        : "ALIGN  TTN " + Math.ceil((100 - t.ir) / 10)
      : irs.some((k) => s[k])
        ? "SELECT ALL IR"
        : "------ --------";
  const F = (id, v, mg) => ($(id).textContent = P ? v + (mg ? "•" : "") : " ");
  F("wspd", a.sSpd ?? "---", a.sSpd == null);
  F("whdg", a.sHdg == null ? "---" : String(a.sHdg).padStart(3, "0"), a.sHdg == null);
  F("walt", String(a.sAlt).padStart(5, "0"), true);
  F("wvs", a.sVs == null ? "-----" : (a.sVs < 0 ? "-" : "+") + String(Math.abs(a.sVs)).padStart(4, "0"));
  F("wr", range);
  $("ap").classList.toggle("lit", P && a.ap);
  $("athr").classList.toggle("lit", P && a.athr && a.lev > 0.6);
  $("fd").classList.toggle("lit", P && a.fd);
  $("ap2").classList.toggle("lit", P && a.ap2);
  $("appr").classList.toggle("lit", P && a.appr && !a.locOnly);
  $("loc").classList.toggle("lit", P && a.appr && a.locOnly);
  $("arm").classList.toggle("lit", P && s.arm);
  for (const i of [1, 2, 3]) $("ab" + i).classList.toggle("lit", P && s.ab === i);
  document.querySelectorAll("#ecp .key").forEach((b) => b.classList.toggle("lit", P && b.dataset.p === ecp));
  $("fa").textContent = P ? freq || "121.500" : " ";
  $("fs").textContent = P ? (x && x.radio ? x.radio[1] : "121.500") : " ";
  $("gear").firstChild.style.top = a.gear ? "calc(100% - 38px)" : "4px";
  $("gtx").textContent = a.gear ? "DOWN" : "UP";
  [...$("glt").children].forEach((i) => (i.className = !P ? "" : a.gp >= 1 ? "g" : a.gp > 0 ? "r" : ""));
  const n = $("next");
  n.textContent = a.crash
    ? msg
    : x
      ? `${a.ga == null ? `${step + 1}/${STEPS.length}` : `Go-around ${a.ga + 1}/${GA.length}`}  ${hint ? x.txt + weatherTip(x.id) : "What comes next?"}`
      : "Flight complete. Welcome to Barcelona. " + a.score;
  if (hint && !a.crash && x && x.id === "fctl") {
    const L = Object.entries({ u: "↑", d: "↓", l: "←", r: "→", pl: "left pedal", pr: "right pedal" })
      .filter(([k]) => !a.fc[k])
      .map((q) => q[1]);
    n.append(" · missing: " + L.join(", "));
  }
  if (hint && !a.crash && x && x.id === "taxi")
    n.append(` · ${Math.max(0, Math.round(a.x > 60 ? 300 - a.z + a.x + 400 : a.x + 400))} m to go`);
  if (hint && !a.crash && x && x.id === "tin") n.append(` · ${Math.round(toGate())} m to go`);
  if (hint && !a.crash && x && x.id === "line")
    n.append(` · ${Math.abs(Math.round(a.x + 500))} m ${a.x > -500 ? "right" : "left"} of the centreline`);
  const note = [alertText(), msg].filter(Boolean).join(" ");
  if (note && !a.crash) {
    const w = document.createElement("small");
    w.textContent = note;
    n.append(w);
  }
  const r = $("act");
  r.hidden = !(a.crash || (x && x.radio));
  r.textContent = a.crash ? "Restart" : x && x.radio ? (hint ? x.radio[0] : "Radio") : "";
  levers();
  guide();
}
const pick = (ks) =>
  cur() && cur().off
    ? ks.find((k) => s[k]) || ks[0]
    : ks.includes("apum") && ks.includes("bleed")
      ? s.bleed
        ? "bleed"
        : "apum"
      : ks[0] === "park" && ks.length > 1
        ? s.park
          ? "park"
          : "tl"
        : ks.find(
            (k) =>
              k === "tl" ||
              k === "brk" ||
              k === "xfr" ||
              k === "gear" ||
              k === "ap" ||
              k === "stk" ||
              !(k === "flaps" ? false : s[k]),
          ) || ks[0];
const SCR = { over: 0, main: 0 };
function setView(v) {
  if (v === view) return;
  if (view) SCR[view] = $("scroll").scrollTop;
  view = v;
  $("overv").hidden = v !== "over";
  $("mainv").hidden = v !== "main";
  $("vo").setAttribute("aria-pressed", v === "over");
  $("vm").setAttribute("aria-pressed", v === "main");
  $("scroll").scrollTop = SCR[v];
  guide();
}
/* the view never moves by itself: this button says where the next control is and goes there only if pressed */
const NAME = {
  view: "Window",
  bat1: "BAT 1",
  bat2: "BAT 2",
  ext: "EXT PWR",
  fire: "APU FIRE TEST",
  apum: "APU MASTER SW",
  apus: "APU START",
  ir1: "IR selectors",
  ir2: "IR selectors",
  ir3: "IR selectors",
  nav: "NAV & LOGO",
  belt: "SEAT BELTS",
  strobe: "STROBE",
  land: "LAND",
  emer: "EMER EXIT LT",
  bleed: "APU BLEED",
  beacon: "BEACON",
  park: "PARKING BRK",
  mode: "ENG MODE",
  m1: "ENG MASTER 1",
  m2: "ENG MASTER 2",
  flaps: "FLAPS",
  tl: "Thrust levers",
  brk: "Brakes",
  stk: "Steering",
  gear: "Landing gear",
  ap: "AP1",
  fd: "FD",
  wspd: "SPD window",
  whdg: "HDG window",
  khdg: "HDG knob",
  kalt: "ALT knob",
  appr: "APPR",
  arm: "GND SPLRS",
  ab2: "AUTO BRK",
};
let goal = null;
function guide() {
  const x = cur(),
    b = $("go");
  goal = null;
  let t = "";
  const fmcS = hint && !a.crash && x && x.keys && x.keys[0] === "mcdu";
  $("mcb").classList.toggle("hint", !!fmcS && !mcOn);
  if (fmcS) {
    if (!mcOn) {
      goal = "mcdu";
      t = "Open the MCDU";
    }
    b.hidden = !goal;
    if (goal && b.textContent !== t) b.textContent = t;
    $("vo").classList.remove("hint");
    $("vm").classList.remove("hint");
    return;
  }
  if (hint && !a.crash && x && x.keys && x.keys.length && x.keys[0] !== "xfr") {
    let el = pick(x.keys);
    if (/^(taxi|line|to|land|roll|slow|vac|tin)$/.test(x.id) && el !== "park" && view === "main") {
      const r = $("view").getBoundingClientRect(),
        q = $("scroll").getBoundingClientRect();
      if ((r.top + r.bottom) / 2 < q.top) el = "view";
    }
    const v = OVER.has(el) || fuel.includes(el) ? "over" : "main",
      nm = fuel.includes(el) ? "FUEL PUMPS" : NAME[el] || el;
    if (v !== view) {
      goal = el;
      t = (v === "over" ? "Overhead" : "Main panel") + " → " + nm;
    } else {
      const r = $(el).getBoundingClientRect(),
        q = $("scroll").getBoundingClientRect(),
        m = (r.top + r.bottom) / 2;
      if (r.height && (m > q.bottom - 4 || m < q.top + 4)) {
        goal = el;
        t = (m < q.top + 4 ? "↑ " : "↓ ") + nm;
      }
    }
  }
  if (!goal && hint && !a.crash && a.y > 0 && x && x.keys && (!x.keys.length || x.radio)) {
    if (view !== "main") {
      goal = "view";
      t = "Main panel → Window";
    } else {
      const r = $("view").getBoundingClientRect();
      if ((r.top + r.bottom) / 2 < $("scroll").getBoundingClientRect().top) {
        goal = "view";
        t = "↑ Window";
      }
    }
  }
  b.hidden = !goal;
  if (goal && b.textContent !== t) b.textContent = t;
  for (const [i, v] of [
    ["vo", "over"],
    ["vm", "main"],
  ])
    $(i).classList.toggle("hint", !!goal && v !== view && t.startsWith(v === "over" ? "O" : "M"));
}
function goTo(el) {
  if (el === "mcdu") return toggleMc(true);
  setView(OVER.has(el) ? "over" : "main");
  const S = $("scroll");
  if (/^(view|stk|tl|brk|gear|ap|appr|khdg|kalt|fd|wspd|whdg|pedl|pedr)$/.test(el))
    return S.scrollTo({ top: 0 });
  const q = S.getBoundingClientRect(),
    e = /^(mode|m1|m2)$/.test(el) ? $("dewd") : $(el),
    r = e.getBoundingClientRect();
  S.scrollTo({
    top: S.scrollTop + (e.id === "dewd" ? r.top - q.top - 8 : r.top - q.top - (q.height - r.height) / 2),
  });
}
