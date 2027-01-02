/* Builds the buttons of the overhead panel, the FCU and the pedestal */
"use strict";
const pb = (k, n) =>
  `<button class="pb" id="${k}" aria-label="${n}"><span>${n}</span><span class="cap"><i></i><i></i></span></button>`;
const tg = (k, n, u, d) =>
  `<button class="tg" id="${k}" aria-label="${n}"><span>${n}</span><b>${u || "ON"}</b><span class="ba"></span><b>${d || "OFF"}</b></button>`;
const rot = (k, n, l) =>
  `<button class="rot" id="${k}" aria-label="${n}"><span>${n}</span><span class="dl">${l.map((q) => `<span>${q}</span>`).join("")}</span><span class="kn"></span></button>`;
const pn = (t, b) => `<section class="pn"><h2>${t}</h2><div class="in">${b}</div></section>`;
$("over").innerHTML =
  `<div class="col">${pn("ADIRS", rot("ir1", "IR 1", ["OFF", "NAV", "ATT"]) + rot("ir3", "IR 3", ["OFF", "NAV", "ATT"]) + rot("ir2", "IR 2", ["OFF", "NAV", "ATT"]) + `<div class="lcd" id="irlcd"></div>`)}
${pn("FLT CTL", pb("elac", "COMPUTER 1") + pb("sec", "COMPUTER 2") + pb("fac", "COMPUTER 3"))}${pn("RCDR · OXYGEN", pb("rcdr", "GND CTL") + pb("oxy", "CREW SUPPLY"))}</div>
<div class="col">${pn("FIRE", `<div id="firelt">APU FIRE</div>` + pb("fire", "TEST"))}
<div class="duo">${pn("HYD", pb("hy1", "ENG 1 PUMP") + pb("hye", "ELEC PUMP") + pb("hy2", "ENG 2 PUMP"))}${pn("FUEL", pb("f1", "L TK 1") + pb("f2", "L TK 2") + pb("c1", "CTR 1") + pb("c2", "CTR 2") + pb("f3", "R TK 1") + pb("f4", "R TK 2"))}</div>
${pn("ELEC", `<div class="lcd volt" id="v1"></div>` + pb("bat1", "BAT 1") + pb("bat2", "BAT 2") + `<div class="lcd volt" id="v2"></div>` + pb("gen1", "GEN 1") + pb("apug", "APU GEN") + pb("ext", "EXT PWR") + pb("gen2", "GEN 2"))}
<div class="duo">${pn("AIR COND", pb("pk1", "PACK 1") + pb("eb1", "ENG 1 BLEED") + pb("bleed", "APU BLEED") + pb("eb2", "ENG 2 BLEED") + pb("pk2", "PACK 2"))}${pn("ANTI ICE", pb("wai", "WING") + pb("ea1", "ENG 1") + pb("ea2", "ENG 2") + pb("prb", "PROBE HEAT"))}</div>
${pn("EXT LT", tg("strobe", "STROBE", "ON", "AUTO") + tg("beacon", "BEACON") + tg("wing", "WING") + tg("nav", "NAV & LOGO") + tg("rto", "RWY TURN OFF") + tg("land", "LAND", "ON", "RETR") + tg("nose", "NOSE", "T.O", "OFF"))}
<div class="duo">${pn("APU", pb("apum", "MASTER SW") + pb("apus", "START"))}${pn("SIGNS", tg("belt", "SEAT BELTS") + tg("smoke", "NO SMOKING") + tg("emer", "EMER EXIT LT", "ARM", "OFF"))}</div></div>`;
const OVER = new Set([...$("over").querySelectorAll("button")].map((b) => b.id));
const ms = (k, n) =>
  `<button class="ms" id="${k}" aria-label="Engine ${n} master"><span>MASTER ${n}</span><b>ON</b><span class="sw"></span><b>OFF</b></button>`;
$("engp").innerHTML = ms("m1", 1) + rot("mode", "MODE", ["CRANK", "NORM", "IGN"]) + ms("m2", 2);
$("pkp").innerHTML = rot("park", "PULL AND TURN", ["OFF", "ON"]);
$("ecp").innerHTML = ["AUTO", "ENG", "ELEC", "FUEL", "APU", "F/CTL", "WHEEL"]
  .map((q) => `<button class="key" data-p="${q}">${q}</button>`)
  .join("");
const fk = (k, n) =>
  `<div class="fk"><span>${n}</span><button class="lcd" id="w${k}" aria-label="${n} managed"></button><button class="kn" id="k${k}" data-f="${k}" aria-label="Turn ${n} knob"></button></div>`;
$("fcu").innerHTML =
  `<div class="fk sm"><span>ND RANGE</span><button class="lcd" id="wr" aria-label="Navigation display range"></button></div>` +
  fk("spd", "SPD") +
  fk("hdg", "HDG") +
  `<div class="fp"><button class="key" id="loc">LOC</button><button class="key" id="ap">AP1</button><button class="key" id="athr">A/THR</button><button class="key" id="fd">FD</button><button class="key" id="ap2">AP2</button><button class="key" id="appr">APPR</button></div>` +
  fk("alt", "ALT") +
  fk("vs", "V/S");
