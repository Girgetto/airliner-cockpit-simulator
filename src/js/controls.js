/* Levers, stick, tiller, pedals, FCU knobs and the buttons at the top */
"use strict";
const DET = [
  [1, "TOGA"],
  [0.85, "FLX MCT"],
  [0.7, "CL"],
  [0, "0 IDLE"],
  [-0.22, "REV"],
];
$("tl").innerHTML =
  `<div class="sl left"></div><div class="sl right"></div>` +
  DET.map(
    ([v, n], i) => `<span class="dt" data-v="${v}">${n} <kbd class="il">${"9870X"[i]}</kbd></span>`,
  ).join("") +
  `<div class="hd left"></div><div class="hd right"></div>`;
const ypos = (v, h) => 20 + ((1 - v) / 1.22) * (h - 40);
function ladder(id, names, key) {
  const el = $(id);
  el.innerHTML =
    `<div class="sl"></div>` +
    names
      .map((n, i) => `<span class="dt" style="top:${12 + i * (126 / (names.length - 1))}px">${n}</span>`)
      .join("") +
    `<div class="hd"></div>`;
  const set = (i) => {
    i = clamp(i, 0, names.length - 1);
    if (s[key] === i) return;
    if (key === "flaps" && i > s.flaps && a.v > VFE[i]) {
      msg = "Too fast to extend flaps.";
      return draw();
    }
    msg = key === "flaps" && t.jam ? "The flaps are jammed and do not move." : "";
    s[key] = i;
    draw();
  };
  const mv = (e) =>
    set(Math.round(((e.clientY - el.getBoundingClientRect().top - 12) / 126) * (names.length - 1)));
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    mv(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) mv(e);
  };
  el.onkeydown = (e) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (d) {
      e.preventDefault();
      e.stopPropagation();
      set(s[key] + d);
    }
  };
  return {
    names,
    set,
    show() {
      el.querySelector(".hd").style.top = 12 + s[key] * (126 / (names.length - 1)) + "px";
      el.setAttribute("aria-valuetext", names[s[key]]);
    },
  };
}
const flapL = ladder("flaps", ["0", "1", "2", "3", "FULL"], "flaps"),
  splL = ladder("spl", ["RET", "½", "FULL"], "spl");
function setLev(v) {
  v = clamp(v, a.y <= 0 && step >= ix.to ? -0.22 : 0, 1);
  if (v < -0.1) v = -0.22;
  for (const d of [0, 0.7, 0.85, 1]) if (Math.abs(v - d) < 0.045) v = d;
  a.lev = v;
  msg = "";
  if (v > 0 && s.park && step >= ix.taxi) msg = "The parking brake is set.";
  else if (v > 0 && !thrust() && a.y <= 0 && power()) msg = "Both engines must be running to taxi.";
  levers();
}
{
  const el = $("tl"),
    mv = (e) => {
      const r = el.getBoundingClientRect();
      setLev(1 - ((e.clientY - r.top - 20) / (r.height - 40)) * 1.22);
    };
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    mv(e);
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) mv(e);
  };
  el.onkeydown = (e) => {
    const d = e.key === "ArrowUp" ? 0.1 : e.key === "ArrowDown" ? -0.1 : 0;
    if (d) {
      e.preventDefault();
      e.stopPropagation();
      setLev(a.lev + d);
    }
  };
}
function levers() {
  const el = $("tl"),
    h = el.clientHeight;
  if (h) {
    el.querySelectorAll(".hd").forEach((q) => (q.style.top = ypos(a.lev, h) + "px"));
    el.querySelectorAll(".dt").forEach((q) => (q.style.top = ypos(+q.dataset.v, h) + "px"));
  }
  el.setAttribute("aria-valuenow", Math.round(a.lev * 100));
  el.setAttribute("aria-valuetext", thr());
  flapL.show();
  splL.show();
}
{
  const p = $("pad");
  let id = null;
  const mv = (e) => {
    const r = p.getBoundingClientRect();
    a.sx = clamp((e.clientX - r.left - r.width / 2) / (r.width * 0.38), -1, 1);
    a.sy = clamp((e.clientY - r.top - r.height / 2) / (r.height * 0.38), -1, 1);
  };
  p.onpointerdown = (e) => {
    id = e.pointerId;
    p.setPointerCapture(id);
    mv(e);
    if (a.ap && a.y > 0) {
      a.ap = a.ap2 = false;
      msg = "Autopilot disconnected: you have control.";
    }
  };
  p.onpointermove = (e) => {
    if (e.pointerId === id) mv(e);
  };
  p.onpointerup = p.onpointercancel = () => {
    id = null;
    a.sx = a.sy = 0;
  };
}
/* tiller: on the ground the nose wheel replaces the sidestick, as in the real cockpit */
$("tk").innerHTML = Array.from({ length: 11 }, (_, i) => {
  const q = (i - 5) * 15 * rad,
    l = i % 5 ? 6 : 11;
  return `<path d="M${100 + Math.sin(q) * 49} ${76 - Math.cos(q) * 49} L${100 + Math.sin(q) * (49 + l)} ${76 - Math.cos(q) * (49 + l)}" stroke="#c9d3d8" stroke-width="2"/>`;
}).join("");
const tillOn = () => (step >= ix.taxireq && step < ix.to) || (a.landed && step >= ix.vac);
function tiller() {
  const on = tillOn(),
    q = $("till");
  if (q.hidden === on) {
    q.hidden = !on;
    $("pad").hidden = on;
    a.sx = a.sy = 0;
    $("stkt").innerHTML = on
      ? 'NOSE WHEEL STEERING<br><kbd class="il">←</kbd> <kbd class="il">→</kbd> or drag'
      : 'SIDESTICK<br>↓ nose up · <kbd class="il">←</kbd> <kbd class="il">→</kbd> <kbd class="il">↑</kbd> <kbd class="il">↓</kbd>';
  }
  if (!on) return;
  const g1 = Math.round((a.st || 0) * 75);
  $("tw").setAttribute("transform", `rotate(${g1} 100 76)`);
  $("tv").textContent = g1 ? Math.abs(g1) + "° " + (g1 < 0 ? "LEFT" : "RIGHT") : "0°";
  q.setAttribute("aria-valuenow", g1);
}
{
  const q = $("till");
  let id = null;
  const mv = (e) => {
    const r = q.getBoundingClientRect(),
      v = (e.clientX - r.left - r.width / 2) / (r.width * 0.4);
    a.sx = Math.abs(v) < 0.06 ? 0 : clamp(v, -1, 1);
  };
  q.onpointerdown = (e) => {
    id = e.pointerId;
    q.setPointerCapture(id);
    mv(e);
  };
  q.onpointermove = (e) => {
    if (e.pointerId === id) mv(e);
  };
  q.onpointerup = q.onpointercancel = () => {
    id = null;
    a.sx = 0;
  };
  q.addEventListener("mousedown", (e) => e.preventDefault());
}
for (const [i, v] of [
  ["pedl", -1],
  ["pedr", 1],
]) {
  const b = $(i);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    a.pd = v;
  };
  b.onpointerup = b.onpointercancel = () => (a.pd = 0);
}
{
  const b = $("brk");
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    brake.on = true;
  };
  b.onpointerup = b.onpointercancel = () => (brake.on = false);
}
$("gear").onclick = () => {
  if (a.y > 10) {
    a.gear = !a.gear;
    msg = "";
  } else msg = "The gear lever is locked on the ground.";
  draw();
};
const KN = {
  spd: (d) => (a.sSpd = clamp((a.sSpd ?? Math.round(a.v)) + d, 100, 340)),
  hdg: (d) => (a.sHdg = ((a.sHdg ?? Math.round(a.h)) + d + 360) % 360),
  alt: (d) => (a.sAlt = clamp(a.sAlt + d * 500, 1000, 39000)),
  vs: (d) => (a.sVs = clamp((a.sVs ?? 0) + d * 100, -4000, 4000)),
};
document.querySelectorAll("#fcu .kn").forEach((k) => {
  let tm,
    ang = 0;
  const go = (d) => {
    if (!power()) return;
    KN[k.dataset.f](d);
    ang += d * 12;
    k.style.transform = `rotate(${ang}deg)`;
    draw();
  };
  k.onpointerdown = (e) => {
    k.setPointerCapture(e.pointerId);
    const r = k.getBoundingClientRect(),
      d = e.clientX < r.left + r.width / 2 ? -1 : 1;
    go(d);
    tm = setTimeout(() => (tm = setInterval(() => go(d), 60)), 350);
  };
  k.onpointerup = k.onpointercancel = () => {
    clearTimeout(tm);
    clearInterval(tm);
  };
  k.onkeydown = (e) => {
    const d = /Right|Up/.test(e.key) ? 1 : /Left|Down/.test(e.key) ? -1 : 0;
    if (d) {
      e.preventDefault();
      e.stopPropagation();
      go(d);
    }
  };
  k.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      go(e.deltaY < 0 ? 1 : -1);
    },
    { passive: false },
  );
});
$("wspd").onclick = () => {
  a.sSpd = null;
  draw();
};
$("whdg").onclick = () => {
  a.sHdg = null;
  draw();
};
$("wvs").onclick = () => {
  a.sVs = null;
  draw();
};
$("dnd").onclick = $("wr").onclick = () => {
  range = { 10: 20, 20: 40, 40: 80, 80: 160, 160: 10 }[range];
  draw();
};
const ap = () => {
  if (a.y > 60 && !a.ap && !apOk())
    msg = acPower()
      ? "The autopilot needs an aligned IR."
      : "The autopilot needs a generator: the batteries are not enough.";
  else if (a.y > 60 && !a.crash) {
    a.ap = !a.ap;
    if (!a.ap) a.ap2 = false;
    msg = "";
  } else msg = "The autopilot can only be engaged in the air.";
  draw();
};
$("ap").onclick = ap;
$("ap2").onclick = () => {
  if (a.ap && a.appr && !a.locOnly) {
    a.ap2 = !a.ap2;
    msg = "";
  } else msg = "AP2 joins AP1 only with APPR armed.";
  draw();
};
$("fd").onclick = () => {
  a.fd = !a.fd;
  draw();
};
$("athr").onclick = () => {
  if (!a.athr && emer()) msg = "Autothrust needs a generator: the batteries are not enough.";
  else a.athr = !a.athr;
  draw();
};
const appr = (lo) => () => {
  if (!arr()) msg = "Nothing to intercept here. Choose 8 Approach to fly the ILS.";
  else if (a.appr && a.locOnly === lo) {
    if (a.y > 120) {
      a.appr = a.locC = a.gsC = a.ap2 = false;
      if (a.ap) a.sHdg = Math.round(a.h) % 360;
    }
  } else {
    a.appr = true;
    a.locOnly = lo;
    if (lo) a.gsC = false;
    msg = "";
  }
  draw();
};
$("loc").onclick = appr(true);
$("appr").onclick = appr(false);
$("arm").onclick = () => {
  s.arm = !s.arm;
  draw();
};
for (const i of [1, 2, 3])
  $("ab" + i).onclick = () => {
    s.ab = s.ab === i ? 0 : i;
    draw();
  };
document.querySelectorAll("#ecp .key").forEach(
  (b) =>
    (b.onclick = () => {
      ecp = b.dataset.p;
      draw();
    }),
);
$("go").onclick = () => {
  if (goal) goTo(goal);
  guide();
};
$("scroll").addEventListener("scroll", () => guide(), { passive: true });
$("act").onclick = $("xfr").onclick = act;
$("vo").onclick = () => setView("over");
$("vm").onclick = () => {
  setView("main");
  draw();
};
$("phase").onchange = $("reset").onclick = startPhase;
const tog = (id, f) => ($(id).onclick = () => $(id).setAttribute("aria-pressed", f()));
tog("snd", () => {
  sound = !sound;
  if (sound) sndStart();
  if (SND) SND.set(SP(), AC.currentTime);
  return sound;
});
tog("hint", () => {
  hint = !hint;
  $("hint").firstChild.textContent = "Hints: " + (hint ? "on" : "off");
  $("note").hidden = !hint;
  tipHide();
  draw();
  mcDraw();
  return hint;
});
$("fast").onchange = (e) => {
  speed = +e.target.value;
  e.target.blur();
  warpLabel();
};
tog("voice", () => {
  voice = !voice;
  hush();
  if (voice) {
    try {
      getAC().resume();
      speak(CHECK);
    } catch (e) {
      voice = false;
      msg = "This browser could not start audio.";
      draw();
    }
  }
  return voice;
});
