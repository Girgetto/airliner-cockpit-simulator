/* Radio calls: the log, the caption and the recorded voices */
"use strict";
function say(f, text, me) {
  const p = document.createElement("p"),
    b = document.createElement("b");
  b.textContent = (me ? "YOU " : "ATC ") + f + "  ";
  p.append(b, text);
  $("radio").append(p);
  $("radio").scrollTop = 1e6;
  if (!me || $("cap").hidden) {
    const c = $("cap");
    c.textContent = "";
    const q = document.createElement("b");
    q.textContent = (me ? "You" : "ATC") + " " + f + "  ";
    c.append(q, text);
    c.hidden = false;
    capT = 12;
  }
  speak(text, me);
}
const REC = window.RADIO_LINES || {},
  CHECK = "Student 123, radio check, runway 36 left.";
let AC = null,
  src = null,
  queue = Promise.resolve(),
  gen = 0;
const BUF = {};
async function buf(q) {
  if (!BUF[q]) {
    const b = atob(REC[q]),
      u = new Uint8Array(b.length);
    for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i);
    BUF[q] = await AC.decodeAudioData(u.buffer);
  }
  return BUF[q];
}
function speak(text) {
  if (!voice || !AC || !REC[text]) return;
  const id = gen;
  queue = queue
    .then(async () => {
      if (id !== gen) return;
      const b = await buf(text);
      if (id !== gen) return;
      await new Promise((ok) => {
        src = AC.createBufferSource();
        src.buffer = b;
        src.connect(AC.destination);
        talk++;
        src.onended = () => {
          talk = Math.max(0, talk - 1);
          setTimeout(ok, 250);
        };
        src.start();
      });
    })
    .catch(() => {});
}
function callout(k) {
  if (!voice || !AC || !REC[k]) return;
  buf(k)
    .then((b) => {
      const q = AC.createBufferSource();
      q.buffer = b;
      q.connect(AC.destination);
      q.start();
    })
    .catch(() => {});
}
function hush() {
  gen++;
  queue = Promise.resolve();
  if (src) {
    try {
      src.stop();
    } catch (e) {}
    src = null;
  }
}
