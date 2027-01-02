/* Main loop and start of the game */
"use strict";
/* auto: waiting under the autopilot runs faster, anything you have to do runs at normal speed */
let wf = 1;
function warp() {
  if (t.hold > 0) return 1;
  if (step < ix.taxi) return speed || 1;
  if (speed === 1 || !a.ap || a.y < 160 || a.landed) return 1;
  const x = cur(),
    w = x && !x.radio && (!x.keys.length || (x.id === "land" && a.gsC && a.fl > 3.9));
  if (speed)
    return step < ix.to
      ? 1
      : w
        ? a.y > 400 || !arr()
          ? speed
          : Math.min(speed, 8)
        : a.y > 250
          ? Math.min(speed, 4)
          : 1;
  if (!w || step < ix.to) return 1;
  if (x.id === "clmb") return clamp((28800 - alt()) / 150, 4, 60);
  if (x.id === "crz") return clamp((rem() - TOD) * 1.7, 4, 90);
  if (x.id === "down") return clamp(rem() * 1.5, 3, 60);
  if (x.id === "land") return a.y > 300 ? 6 : 3;
  return 6;
}
function advance(d) {
  const q = warp();
  wf =
    !a.ap && step >= ix.taxi
      ? 1
      : step < ix.taxi
        ? q
        : q > wf
          ? Math.min(q, wf * Math.exp((speed ? 3 : 0.9) * d) + (speed ? 4 : 0.6) * d)
          : Math.max(q, wf * Math.exp(-4 * d));
  const n = Math.max(1, Math.round(wf));
  for (let i = 0; i < n; i++) {
    tick(d);
    if (t.hold > 0) {
      wf = 1;
      break;
    }
    if (n > 3 && i % 6 === 5) {
      const x = cur();
      if (x && x.ok && x.ok()) {
        draw();
        wf = Math.min(wf, Math.max(1, warp()));
        break;
      }
    }
  }
}
let wOld = "";
function warpLabel() {
  const f = Math.round(wf),
    q = "now ×" + f;
  if (q !== wOld) {
    wOld = q;
    $("fnow").textContent = q;
  }
  $("fastw").classList.toggle("on", speed > 1 || f > 1);
}
let last = performance.now(),
  ui = 0,
  du = 0;
function loop(now) {
  const d = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (d > 0 && !(tabOn && tabPause)) advance(d);
  if (capT > 0 && (capT -= d) <= 0) $("cap").hidden = true;
  sndTick(d);
  if (view === "main") {
    render();
    const sx = (keyH.ArrowRight ? 1 : 0) - (keyH.ArrowLeft ? 1 : 0) || a.sx,
      sy = (keyH.ArrowDown ? 1 : 0) - (keyH.ArrowUp ? 1 : 0) || a.sy;
    $("stick").style.transform = `translate(${sx * 26}px,${sy * 26}px) rotate(${sx * 14}deg)`;
    tiller();
    $("pedl").firstChild.style.transform = `translateY(${a.pr * 9}px)`;
    $("pedr").firstChild.style.transform = `translateY(${-a.pr * 9}px)`;
    $("brk").classList.toggle("dn", !!bkOn());
    if ((du += d) > 0.05) {
      du = 0;
      disp("pfd", PFD);
      disp("nd", ND, emer());
      disp("ewd", EWD);
      disp("sd", SD, emer());
    }
  }
  if ((ui += d) > 0.2) {
    ui = 0;
    draw();
    warpLabel();
    const on = step >= ix.clmb && step < ix.app && a.y > 0 && !a.crash;
    $("prog").hidden = !on;
    if (on) {
      const r = rem() + 14,
        m = Math.floor(a.ft / 60);
      $("p1").textContent = "Madrid → Barcelona · " + Math.round(r) + " NM to go";
      $("p2").textContent = "Flight time " + m + " min · ×" + Math.round(wf);
      $("p3").style.setProperty("--p", clamp(100 - (r / (LG[0] + 17)) * 100, 0, 100).toFixed(1) + "%");
    }
  }
  requestAnimationFrame(loop);
}
reset();
fmReset(false);
setView("over");
draw();
addEventListener("resize", levers);
if (document.fonts) document.fonts.load("12px B612");
requestAnimationFrame(loop);
