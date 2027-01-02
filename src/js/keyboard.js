/* Keyboard shortcuts */
"use strict";
const KEYS = [
  ["← →", "Tiller: turn the nose wheel left / right (on the ground)"],
  ["← → ↑ ↓", "Sidestick: bank, nose down, nose up (in the air)"],
  ["+ −  (or Page Up / Page Down)", "Thrust levers, one step"],
  ["7 8 9", "Thrust levers to CL, FLX MCT, TOGA"],
  ["0", "Thrust levers to IDLE"],
  ["X", "Reverse thrust (on the ground)"],
  ["Space", "Brakes (hold)"],
  [",  .", "Left and right rudder pedal (hold)"],
  ["P", "Parking brake"],
  ["Enter", "Radio call"],
  ["G", "Landing gear"],
  ["F / Shift+F", "Flaps one step down / up"],
  ["B / Shift+B", "Speed brake one step more / less"],
  ["V", "Arm ground spoilers"],
  ["N", "Autobrake: LO, MED, MAX, off"],
  ["Q W", "SPD knob − +"],
  ["E R", "HDG knob − +"],
  ["T Y", "ALT knob − +"],
  ["U I", "V/S knob − +"],
  ["A", "AP1"],
  ["S", "A/THR"],
  ["D", "APPR"],
  ["L", "LOC"],
  ["M", "ENG MODE selector"],
  ["1 2", "ENG MASTER 1 and 2"],
  ["H", "Hints on / off"],
  ["O", "Switch overhead / main panel"],
  ["C", "Open or close the tablet (flight plan, airport, routes)"],
  ["K", "Open the MCDU. While it is open, letters and numbers type into it; Backspace is CLR, Esc closes it"],
];
$("keys").innerHTML = KEYS.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
const badge = (el, k) => {
  const b = document.createElement("kbd");
  b.textContent = k;
  b.setAttribute("aria-hidden", "true");
  el.append(b);
};
for (const [i, k] of Object.entries({
  ap: "A",
  athr: "S",
  appr: "D",
  loc: "L",
  arm: "V",
  ab1: "N",
  park: "P",
  mode: "M",
  m1: "1",
  m2: "2",
  gear: "G",
  flaps: "F",
  spl: "B",
  brk: "Space",
  pedl: ",",
  pedr: ".",
  xfr: "Enter",
}))
  badge($(i), k);
for (const [i, k] of Object.entries({ kspd: "Q W", khdg: "E R", kalt: "T Y", kvs: "U I" }))
  badge($(i).parentNode, k);
const dlg = (k) => {
  $("dt").textContent = k ? "Keyboard" : "Full checklist";
  $("keys").hidden = !k;
  $("list").hidden = k;
  $("dlg").showModal();
};
$("kb").onclick = () => dlg(true);
/* a mouse click must not leave focus on a control, or Space and the arrows would act on it instead of the aircraft */
document.addEventListener("click", (e) => {
  if (
    e.detail &&
    document.activeElement &&
    document.activeElement !== document.body &&
    !$("dlg").open &&
    document.activeElement.tagName !== "SELECT"
  )
    document.activeElement.blur();
});
$("phase").addEventListener("change", () => $("phase").blur());
document.querySelectorAll(".lv").forEach((q) => q.addEventListener("mousedown", (e) => e.preventDefault()));
$("chk").onclick = () => {
  $("list").innerHTML = (a.ga == null ? STEPS : GA)
    .map((q, i) => `<li class="${i < (a.ga ?? step) ? "done" : ""}">${q.txt}</li>`)
    .join("");
  dlg(false);
};
$("dx").onclick = () => $("dlg").close();
const TAP = {
  p: () => press("park"),
  g: () => $("gear").click(),
  v: () => $("arm").click(),
  n: () => {
    s.ab = (s.ab + 1) % 4;
    draw();
  },
  a: () => $("ap").click(),
  s: () => $("athr").click(),
  d: () => $("appr").click(),
  l: () => $("loc").click(),
  m: () => press("mode"),
  1: () => press("m1"),
  2: () => press("m2"),
  0: () => setLev(0),
  7: () => setLev(0.7),
  8: () => setLev(0.85),
  9: () => setLev(1),
  x: () => {
    if (a.y <= 0 && step >= ix.to) setLev(thr() === "REV" ? 0 : -0.22);
    else {
      msg = "Reverse only works on the ground, on the runway.";
      draw();
    }
  },
  c: () => toggleTab(),
  k: () => toggleMc(true),
  h: () => $("hint").click(),
  o: () => {
    setView(view === "over" ? "main" : "over");
    draw();
  },
  Enter: () => {
    const x = cur();
    if (a.crash || (x && x.radio)) act();
  },
};
const KNOB = {
  q: ["spd", -1],
  w: ["spd", 1],
  e: ["hdg", -1],
  r: ["hdg", 1],
  t: ["alt", -1],
  y: ["alt", 1],
  u: ["vs", -1],
  i: ["vs", 1],
};
addEventListener("keydown", (e) => {
  if (e.target.tagName === "SELECT" || $("dlg").open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key,
    onB = e.target.tagName === "BUTTON";
  if (/^Arrow/.test(k)) {
    e.preventDefault();
    keyH[k] = true;
    if (a.ap && a.y > 0) {
      a.ap = a.ap2 = false;
      msg = "Autopilot disconnected: you have control.";
    }
  } else if (k === "PageUp" || k === "PageDown" || k === "+" || k === "=" || k === "-" || k === "_") {
    e.preventDefault();
    const o = [-0.22, 0, 0.1, 0.2, 0.35, 0.5, 0.7, 0.85, 1];
    let i = o.findIndex((v) => v >= a.lev - 0.01);
    if (k === "PageUp" || k === "+" || k === "=") {
      if (o[i] <= a.lev + 0.01) i++;
    } else i--;
    setLev(o[clamp(i, 0, 8)]);
  } else if (k === " ") {
    if (!onB) {
      e.preventDefault();
      keyH.brake = true;
    }
  } else if (k === "," || k === ".") keyH[k] = true;
  else if (KNOB[k]) {
    if (power()) {
      KN[KNOB[k][0]](KNOB[k][1]);
      draw();
    }
  } else if (k === "f") flapL.set(s.flaps + (e.shiftKey ? -1 : 1));
  else if (k === "b") splL.set(s.spl + (e.shiftKey ? -1 : 1));
  else if (TAP[k] && !e.repeat && !(k === "Enter" && onB)) {
    e.preventDefault();
    TAP[k]();
  }
});
addEventListener("keyup", (e) => {
  keyH[e.key] = false;
  if (e.key === " ") keyH.brake = false;
});
addEventListener("blur", () => {
  for (const k in keyH) keyH[k] = false;
});
