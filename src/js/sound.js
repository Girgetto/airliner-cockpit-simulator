/* Synthesised sound: engines, APU, wind, wheels. No recordings */
"use strict";
let sound = true,
  SND = null,
  talk = 0;
const getAC = () => {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  return AC;
};
function synth(C, out) {
  const N = (C.sampleRate * 6) | 0,
    X = (C.sampleRate * 0.25) | 0,
    nb = (brown) => {
      const b = C.createBuffer(1, N, C.sampleRate),
        d = b.getChannelData(0),
        r = new Float32Array(N + X);
      let y = 0;
      for (let i = 0; i < N + X; i++) {
        const w = Math.random() * 2 - 1;
        y = (y + 0.03 * w) / 1.03;
        r[i] = brown ? y * 5 : w * 0.5;
      }
      for (let i = 0; i < N; i++) {
        const f = i < X ? i / X : 1;
        d[i] = i < X ? r[i] * Math.sqrt(f) + r[N + i] * Math.sqrt(1 - f) : r[i];
      }
      return b;
    };
  const WN = nb(false),
    BN = nb(true),
    master = C.createGain(),
    lim = C.createDynamicsCompressor();
  lim.threshold.value = -10;
  lim.ratio.value = 8;
  master.connect(lim);
  lim.connect(out);
  const gain = (v, to) => {
      const q = C.createGain();
      q.gain.value = v;
      q.connect(to);
      return q;
    },
    noise = (b, type, f, q, to, rate = 1) => {
      const s = C.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.playbackRate.value = rate;
      const l = C.createBiquadFilter();
      l.type = type;
      l.frequency.value = f;
      l.Q.value = q;
      const v = gain(0, to);
      s.connect(l);
      l.connect(v);
      s.start(0, Math.random() * 5);
      return { f: l.frequency, g: v.gain };
    },
    osc = (type, to, lp) => {
      const o = C.createOscillator();
      o.type = type;
      const v = gain(0, to);
      if (lp) {
        const l = C.createBiquadFilter();
        l.type = "lowpass";
        l.frequency.value = lp;
        o.connect(l);
        l.connect(v);
      } else o.connect(v);
      o.frequency.value = 40;
      o.start();
      return { f: o.frequency, g: v.gain };
    };
  const eng = [-0.45, 0.45].map((p, i) => {
    let to = master;
    if (C.createStereoPanner) {
      const s = C.createStereoPanner();
      s.pan.value = p;
      s.connect(master);
      to = s;
    }
    return {
      d: 1 + i * 0.011,
      low: noise(BN, "lowpass", 160, 0.5, to, 1 - i * 0.07),
      roar: noise(WN, "bandpass", 420, 0.6, to, 1 - i * 0.05),
      hiss: noise(WN, "bandpass", 2200, 0.8, to),
      fan: osc("triangle", to),
      fan2: osc("sine", to),
      core: osc("sine", to),
      buzz: osc("sawtooth", to, 750),
    };
  });
  const apu = osc("sine", master),
    apuN = noise(WN, "bandpass", 900, 1.2, master),
    hum = osc("triangle", master),
    air = noise(WN, "bandpass", 600, 0.5, master),
    wind = noise(WN, "bandpass", 800, 0.45, master),
    roll = noise(BN, "lowpass", 110, 0.9, master),
    gear = osc("sawtooth", master, 420);
  return {
    master,
    set(p, t, tau = 0.09) {
      const S = (q, v) => q.setTargetAtTime(v, t, tau);
      S(master.gain, p.vol);
      eng.forEach((e, i) => {
        const n = clamp(p.n1[i] / 100, 0, 1),
          c = clamp(p.n2[i] / 100, 0, 1),
          on = Math.min(1, c * 4),
          pw = n * n,
          rv = p.rev ? 1.7 : 1;
        S(e.low.g, (on * 0.1 + pw * 0.48) * rv);
        S(e.low.f, 110 + n * 260);
        S(e.roar.g, (on * 0.036 + pw * n * 0.2) * rv);
        S(e.roar.f, 260 + n * 520);
        S(e.hiss.g, (on * 0.014 + pw * 0.022) * rv);
        S(e.hiss.f, 1500 + n * 2200);
        S(e.fan.f, (60 + n * 1750) * e.d);
        S(e.fan.g, on * (0.011 + 0.009 * n) * (1 - 0.35 * n));
        S(e.fan2.f, (120 + n * 3500) * e.d);
        S(e.fan2.g, on * 0.003);
        S(e.core.f, (90 + c * 3900) * e.d);
        S(e.core.g, on * 0.0055 * (1 - 0.6 * n));
        S(e.buzz.f, (18 + n * 68) * e.d);
        S(e.buzz.g, clamp((n - 0.72) / 0.2, 0, 1) * 0.045);
      });
      const ap = p.apu / 100;
      S(apu.f, 200 + ap * 1900);
      S(apu.g, ap * 0.011);
      S(apuN.g, ap * 0.045);
      S(hum.f, 398);
      S(hum.g, p.pow ? 0.005 : 0);
      S(air.g, p.pow ? 0.035 : 0);
      const w = clamp(p.ias / 250, 0, 1.4);
      S(wind.g, w * w * 0.13);
      S(wind.f, 420 + w * 750);
      const r = clamp(p.roll / 130, 0, 1);
      S(roll.g, r > 0 ? 0.06 * Math.min(1, r * 8) + r * 0.55 : 0);
      S(roll.f, 70 + r * 110);
      S(gear.f, 92);
      S(gear.g, p.gear ? 0.035 : 0);
    },
    thump(k) {
      const t = C.currentTime,
        o = C.createOscillator(),
        v = C.createGain();
      o.frequency.setValueAtTime(95, t);
      o.frequency.exponentialRampToValueAtTime(32, t + 0.25);
      v.gain.setValueAtTime(k, t);
      v.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(v);
      v.connect(master);
      o.start(t);
      o.stop(t + 0.5);
      const s = C.createBufferSource(),
        b = C.createBiquadFilter(),
        q = C.createGain();
      s.buffer = WN;
      b.type = "bandpass";
      b.frequency.value = 1500;
      q.gain.setValueAtTime(k * 0.5, t + 0.02);
      q.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      s.connect(b);
      b.connect(q);
      q.connect(master);
      s.start(t, 1, 0.4);
    },
    chime() {
      const t = C.currentTime;
      for (let i = 0; i < 3; i++) {
        const o = C.createOscillator(),
          v = C.createGain();
        o.frequency.value = 880;
        v.gain.setValueAtTime(0.09, t + i * 0.35);
        v.gain.exponentialRampToValueAtTime(0.001, t + i * 0.35 + 0.3);
        o.connect(v);
        v.connect(master);
        o.start(t + i * 0.35);
        o.stop(t + i * 0.35 + 0.32);
      }
    },
    bell() {
      const t = C.currentTime;
      for (let i = 0; i < 10; i++)
        for (const f of [1180, 1770]) {
          const o = C.createOscillator(),
            v = C.createGain();
          o.frequency.value = f;
          v.gain.setValueAtTime(0.05, t + i * 0.25);
          v.gain.exponentialRampToValueAtTime(0.001, t + i * 0.25 + 0.22);
          o.connect(v);
          v.connect(master);
          o.start(t + i * 0.25);
          o.stop(t + i * 0.25 + 0.24);
        }
    },
  };
}
const SP = () => ({
  vol: !sound || a.crash ? 0 : talk > 0 ? 0.4 : 0.85,
  n1: [E(1).N1, E(2).N1],
  n2: [E(1).N2, E(2).N2],
  rev: thr() === "REV" && a.v > 2,
  apu: t.apu,
  pow: power(),
  ias: a.v,
  roll: a.y <= 0 ? a.v : 0,
  gear: a.gp > 0 && a.gp < 1,
});
function sndStart() {
  if (SND || !sound) return;
  try {
    SND = synth(getAC(), AC.destination);
    AC.resume();
  } catch (e) {
    SND = null;
  }
}
let fl0 = false,
  fire0 = 0,
  snT = 0;
function sndTick(d) {
  if (!SND) return;
  const fl = a.y > 0;
  if (fl0 && !fl && sound && !a.crash) SND.thump(clamp(0.25 + Math.abs(a.vs) / 1400, 0.25, 0.8));
  fl0 = fl;
  if (t.ding && sound && !a.crash) SND.chime();
  t.ding = false;
  if (t.fireT > 0 && !fire0 && sound) SND.bell();
  fire0 = t.fireT > 0;
  if ((snT += d) < 0.05) return;
  snT = 0;
  SND.set(SP(), AC.currentTime);
}
for (const q of ["pointerdown", "keydown"])
  addEventListener(
    q,
    () => {
      sndStart();
      if (AC && AC.state === "suspended" && !document.hidden) AC.resume();
    },
    true,
  );
document.addEventListener("visibilitychange", () => {
  if (!AC) return;
  document.hidden ? AC.suspend() : AC.resume();
});
