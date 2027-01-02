/* MCDU: the flight computer */
"use strict";
let mcOn = false,
  pg = "INITA",
  scr = "",
  scrMsg = false,
  fps = 0,
  depR = false,
  mcH = "";
function fmReset(full) {
  fm = full
    ? {
        ft: "LEMD/LEBL",
        flt: "STU123",
        ci: "35",
        crz: "FL290",
        sid: true,
        tmp: false,
        disc: false,
        zfw: "58.2/28.0",
        block: "7.4",
        v1: "135",
        vr: "140",
        v2: "145",
        flp: "1/UP0.5",
        flx: "55",
      }
    : { disc: true };
  pg = full ? "FPLN" : "INITA";
  a.fd = full;
  if (!full) {
    a.sAlt = 5000;
    a.sSpd = 100;
    a.sHdg = 0;
  }
  scr = "";
  scrMsg = false;
  fps = 0;
  depR = false;
  mcH = "";
}
const say2 = (m) => {
    scr = m;
    scrMsg = true;
  },
  num = (q) => q.split("/").map((v) => v.replace(/^FL/, "").trim());
/* field entry: right format and matching the dispatch flight plan */
function ent(k, re, want, store) {
  if (!scr || scrMsg || scr === "CLR") {
    if (fm[k] && !scr) scr = String(fm[k]);
    return;
  }
  if (!re.test(scr)) return say2("FORMAT ERROR");
  const A = num(scr),
    B = num(want);
  if (A.length !== B.length || A.some((v, i) => (isNaN(+B[i]) ? v !== B[i] : +v !== +B[i])))
    return say2("NOT AS FLIGHT PLAN");
  fm[k] = store || want;
  scr = "";
}
const FP = () => {
  if (arr()) return [["BRISA"], ["FI24R", "*2000"], ["RW24R", "*10"]];
  const L = [["LEMD" + (fm.sid || fm.tmp ? "36L" : ""), "1985"]];
  if (fm.sid || fm.tmp) L.push(["SSY", "+2400"], ["MD901"], ["MD902"], ["RBO", "+8000"], ["PINAR", "+13000"]);
  if (fm.ft) {
    if (fm.disc) L.push(null);
    L.push(["TORVA", "FL290"], ["LUMEN", "FL290"], ["KESTA"], ["MARLO"], ["BRISA", "4000"], ["LEBL24R"]);
  }
  return L;
};
const tripT = () => {
  const q = legs(OUT, 7200, 2500, 400).L;
  return "00" + q[q.length - 1].t;
};
const mbx = (k, e) => (fm[k] ? "c" + fm[k] : "a" + e);
const PAGES = {
  INITA: () => ({
    t: "INIT",
    r: "←→",
    l: [
      ["CO RTE", fm.ft ? "wNONE" : "a▯▯▯▯▯▯▯▯▯▯", "FROM/TO", mbx("ft", "▯▯▯▯/▯▯▯▯")],
      ["ALTN/CO RTE", fm.ft ? "cLEGE" : "w----/---------", "", ""],
      [
        "FLT NBR",
        mbx("flt", "▯▯▯▯▯▯▯▯"),
        "",
        t.ir >= 100 ? "gIRS ALIGNED" : "wIRS ALIGN " + Math.floor(t.ir) + "%",
      ],
      ["LAT", "c4028.4N", "LONG", "c00333.6W"],
      ["COST INDEX", mbx("ci", "▯▯▯"), "", "wWIND>"],
      ["CRZ FL/TEMP", fm.crz ? "cFL290/-43°" : "a▯▯▯▯▯/▯▯▯", "TROPO", "c36090"],
    ],
    k: {
      "1R": () => ent("ft", /^[A-Z]{4}\/[A-Z]{4}$/, "LEMD/LEBL"),
      "3L": () => ent("flt", /^[A-Z0-9]{3,8}$/, "STU123"),
      "5L": () => ent("ci", /^\d{1,3}$/, "35"),
      "6L": () => ent("crz", /^(FL)?\d{2,3}$/, "290", "FL290"),
    },
    R: "INITB",
  }),
  INITB: () => {
    const d = fm.zfw && fm.block;
    return {
      t: "INIT FUEL PRED",
      r: "←→",
      l: [
        ["TAXI", "c0.2", "ZFW/ZFWCG", mbx("zfw", "▯▯.▯/▯▯.▯")],
        ["TRIP/TIME", d ? "g2.5/" + tripT() : "w--.-/----", "BLOCK", mbx("block", "▯▯.▯")],
        ["RTE RSV/%", d ? "c0.1/5.0" : "w--.-/5.0", "", ""],
        ["ALTN/TIME", d ? "g1.1/0021" : "w--.-/----", "TOW/LW", d ? "g65.4/62.9" : "w--.-/--.-"],
        ["FINAL/TIME", d ? "c1.2/0030" : "w--.-/0030", "TRIP WIND", "cHD000"],
        ["MIN DEST FOB", d ? "c2.3" : "w--.-", "EXTRA/TIME", d ? "g2.3/0051" : "w--.-/----"],
      ],
      k: {
        "1R": () => ent("zfw", /^\d{2}(\.\d)?\/\d{2}(\.\d)?$/, "58.2/28.0"),
        "2R": () => ent("block", /^\d{1,2}(\.\d)?$/, "7.4"),
      },
      L: "INITA",
    };
  },
  FPLN: () => {
    const L = FP(),
      n = 5,
      k = {};
    fps = clamp(fps, 0, Math.max(0, L.length - n));
    const l = [];
    for (let i = 0; i < n; i++) {
      const q = L[fps + i];
      if (q === undefined) l.push(["", "", "", ""]);
      else if (q === null) {
        l.push(["", "w--F-PLN DISCONTINUITY--", "", ""]);
        k[i + 1 + "L"] = () => {
          if (scr === "CLR") {
            fm.disc = false;
            scr = "";
          } else say2("PRESS CLR FIRST");
        };
      } else {
        const og = fps + i === 0 && !arr();
        l.push([
          og ? "" : "",
          (fm.tmp ? "y" : "g") + q[0],
          i === 0 ? "SPD/ALT" : "",
          (fm.tmp ? "y" : q[1] && /^[*+]/.test(q[1]) ? "m" : "g") +
            "---/" +
            (q[1] || "------").replace("*", ""),
        ]);
        k[i + 1 + "L"] = () => {
          if (og) {
            if (!fm.ft) return say2("ENTER FROM/TO ON INIT");
            if (a.y > 0) return say2("NOT ALLOWED");
            pg = "LATREV";
          } else if (scr === "CLR") say2("KEEP THE ROUTE");
        };
      }
    }
    if (fm.tmp) l.push(["", "y←ERASE", "", "yINSERT*"]);
    else
      l.push([
        "DEST    TIME",
        fm.ft || arr() ? (arr() ? "wLEBL24R" : "wLEBL    " + tripT() + "") : "w------  ----",
        "DIST  EFOB",
        fm.ft || arr()
          ? arr()
            ? "w" + Math.max(0, Math.round(ils().dme)) + "  " + (t.fob / 1000).toFixed(1)
            : "w" + Math.round(a.y > 0 ? rem() + 14 : LG[0] + 17) + "   " + (fm.block ? "4.7" : "--.-")
          : "w----  ----",
      ]);
    if (fm.tmp) {
      k["6R"] = () => {
        fm.tmp = false;
        fm.sid = true;
        fps = 0;
      };
      k["6L"] = () => {
        fm.tmp = false;
      };
    }
    return { t: (fm.tmp ? "TMPY " : "FROM ") + "   STU123", r: "↑↓", l, k };
  },
  LATREV: () => ({
    t: "LAT REV FROM LEMD",
    l: [
      ["", "w<DEPARTURE", "", "wFIX INFO>"],
      ["", "", "", ""],
      ["", "", "", ""],
      ["", "", "", ""],
      ["", "", "", ""],
      ["", "w<RETURN", "", ""],
    ],
    k: {
      "1L": () => {
        pg = "DEP";
        depR = false;
      },
      "6L": () => (pg = "FPLN"),
    },
  }),
  DEP: () =>
    depR
      ? {
          t: "DEPARTURES FROM LEMD",
          l: [
            ["RWY", "g36L", "SID", "w------"],
            ["SIDS", "c←PINAR4N", "TRANS", "c NONE"],
            ["", "c←NANDO3N", "", ""],
            ["", "c←RBO4N", "", ""],
            ["", "", "", ""],
            ["", "w<RETURN", "", ""],
          ],
          k: {
            "2L": () => {
              fm.tmp = true;
              fps = 0;
              pg = "FPLN";
            },
            "3L": () => say2("CLEARED PINAR4N"),
            "4L": () => say2("CLEARED PINAR4N"),
            "6L": () => (depR = false),
          },
        }
      : {
          t: "DEPARTURES FROM LEMD",
          l: [
            ["RWY", "w---", "SID", "w------"],
            ["AVAILABLE RUNWAYS", "c←36L   4179M", "CRS", "c360"],
            ["", "c←36R   3500M", "CRS", "c360"],
            ["", "", "", ""],
            ["", "", "", ""],
            ["", "w<RETURN", "", ""],
          ],
          k: { "2L": () => (depR = true), "3L": () => say2("CLEARED 36L"), "6L": () => (pg = "LATREV") },
        },
  PERF: () =>
    arr()
      ? {
          t: "APPR",
          l: [
            ["QNH", "c1018", "RWY", "g24R"],
            ["TEMP", "c9°", "BARO", "c210"],
            ["MAG WIND", "c" + wind().join("°/"), "", ""],
            ["TRANS ALT", "c6000", "LDG CONF", "cFULL"],
            ["VAPP", "c137", "", ""],
            ["", "", "", ""],
          ],
          k: {},
        }
      : {
          t: "TAKE OFF RWY " + (fm.sid ? "36L" : "---"),
          l: [
            ["V1  FLP RETR", mbx("v1", "▯▯▯") + "  F=150", "RWY", fm.sid ? "g36L" : "w---"],
            ["VR  SLT RETR", mbx("vr", "▯▯▯") + "  S=185", "TO SHIFT", "c[M][  ]*"],
            ["V2     CLEAN", mbx("v2", "▯▯▯") + "  O=210", "FLAPS/THS", fm.flp ? "c" + fm.flp : "c[]/[   ]"],
            ["TRANS ALT", "c13000", "FLEX TO TEMP", fm.flx ? "c" + fm.flx + "°" : "c[  ]°"],
            ["THR RED/ACC", "c3500/3500", "ENG OUT ACC", "c3500"],
            ["UPLINK", "c<TO DATA", "NEXT", "wPHASE>"],
          ],
          k: {
            "1L": () => ent("v1", /^\d{3}$/, "135"),
            "2L": () => ent("vr", /^\d{3}$/, "140"),
            "3L": () => ent("v2", /^\d{3}$/, "145"),
            "3R": () => ent("flp", /^\d\/(UP|DN)\d(\.\d)?$/, "1/UP0.5"),
            "4R": () => ent("flx", /^\d{2}$/, "55"),
          },
        },
  DIR: () => {
    const b0 = arr() ? 0 : clamp(a.wp, 0, WP.length - 6),
      L = arr() ? WA : WP.slice(b0),
      k = {};
    return {
      t: "DIR TO",
      l: [0, 1, 2, 3, 4, 5].map((i) => {
        const q = L[i];
        if (q && (arr() || fm.sid))
          k[i + 1 + "L"] = () => {
            if (a.y <= 0) return say2("ONLY IN FLIGHT");
            a.wp = i + b0;
            a.sHdg = null;
            say2("DIRECT " + q[0]);
          };
        return q && (arr() || fm.sid)
          ? [
              "",
              (i + b0 === a.wp ? "w" : "c") + "←" + q[0],
              "",
              i + b0 >= a.wp ? "g" + dist(q).toFixed(1) + "NM" : "",
            ]
          : ["", "", "", ""];
      }),
      k,
    };
  },
  PROG: () => ({
    t: arr() ? "APPR" : a.y > 0 ? "CLB" : "PREFLIGHT",
    l: [
      ["CRZ", "c" + (fm.crz || "-----"), "OPT   REC MAX", "gFL330  FL390"],
      ["", "w<REPORT", "", ""],
      ["", "", "", ""],
      ["GPS", "gPRIMARY", "ALT", "g" + Math.round(alt() / 10) * 10],
      ["", "", "GS", "g" + Math.round(a.v)],
      ["REQUIRED", "c2.0NM", "ESTIMATED", "g0.05NM"],
    ],
    k: {},
  }),
  RAD: () => ({
    t: "RADIO NAV",
    l: [
      ["VOR1/FREQ", "w[  ]/[   ]", "FREQ/VOR2", "w[   ]/[  ]"],
      ["CRS", "w[  ]", "CRS", "w[  ]"],
      ["ILS /FREQ", arr() ? "cBCA/109.50" : "w[  ]/[    ]", "", ""],
      ["CRS", arr() ? "c244" : "w---", "", ""],
      ["", "", "", ""],
      ["", "", "", ""],
    ],
    k: {},
  }),
  FUEL: () => ({
    t: "FUEL PRED",
    l: [
      [
        "AT    TIME",
        arr() ? "wLEBL" : "wLEBL  " + tripT(),
        "EFOB",
        arr() ? "g4.9" : fm.block ? "g4.7" : "w--.-",
      ],
      ["", "", "", ""],
      [
        "GW/CG",
        fm.zfw ? "g" + ((58200 + t.fob) / 1000).toFixed(1) + "/28.0" : "w---.-/--.-",
        "FOB",
        "g" + (t.fob / 1000).toFixed(1),
      ],
      ["", "", "", ""],
      ["", "", "", ""],
      ["", "", "", ""],
    ],
    k: {},
  }),
  NONE: () => ({
    t: "",
    l: [
      ["", "", "", ""],
      ["", "", "", ""],
      ["", "wNOT USED IN THIS GAME", "", ""],
      ["", "", "", ""],
      ["", "", "", ""],
      ["", "", "", ""],
    ],
    k: {},
  }),
};
/* what to do next, one key at a time */
function nextMc() {
  const x = cur();
  if (!x || x.keys[0] !== "mcdu") return null;
  const P = (p, key) => (pg !== p ? { t: `Press ${key}`, k: key } : null),
    F = (list, p, key) => {
      const q = list.find((v) => !fm[v[0]]);
      if (!q) return null;
      const g1 = P(p, key);
      if (g1) return g1;
      const [, name, val, lsk] = q;
      return !scrMsg && scr === val
        ? { t: `Press line key ${lsk} to enter ${name}`, k: lsk }
        : scrMsg || (scr && !val.startsWith(scr))
          ? { t: `Press CLR, then type ${val}`, k: "CLR" }
          : { t: `Type ${val} (${name}), then press ${lsk}`, k: val[scr.length] };
    };
  const i = step - ix.fmc;
  if (i === 0)
    return F(
      [
        ["ft", "FROM/TO", "LEMD/LEBL", "1R"],
        ["flt", "flight number", "STU123", "3L"],
        ["ci", "cost index", "35", "5L"],
        ["crz", "cruise level", "290", "6L"],
      ],
      "INITA",
      "INIT",
    );
  if (i === 1) {
    if (!fm.sid) {
      if (fm.tmp)
        return P("FPLN", "F-PLN") || { t: "Check the yellow route, then press 6R to INSERT it", k: "6R" };
      if (pg === "LATREV") return { t: "Press 1L for DEPARTURE", k: "1L" };
      if (pg === "DEP") return { t: depR ? "Choose PINAR4N with 2L" : "Choose runway 36L with 2L", k: "2L" };
      if (pg !== "FPLN") return P("FPLN", "F-PLN");
      return fps ? { t: "Scroll to the top with ↓", k: "↓" } : { t: "Press 1L next to LEMD", k: "1L" };
    }
    if (pg !== "FPLN") return P("FPLN", "F-PLN");
    const p = FP().indexOf(null) - fps;
    if (p > 4) return { t: "Scroll with ↑ to find the DISCONTINUITY", k: "↑" };
    if (p < 0) return { t: "Scroll back with ↓", k: "↓" };
    return scr === "CLR"
      ? { t: `Press ${p + 1}L to delete the discontinuity`, k: p + 1 + "L" }
      : { t: "Press CLR", k: "CLR" };
  }
  if (i === 2) {
    if (pg === "INITA") return { t: "Press → for page B", k: "→" };
    if (pg !== "INITB") return { t: "Press INIT", k: "INIT" };
    return F(
      [
        ["zfw", "ZFW/ZFWCG", "58.2/28.0", "1R"],
        ["block", "block fuel", "7.4", "2R"],
      ],
      "INITB",
      "INIT",
    );
  }
  return F(
    [
      ["v1", "V1", "135", "1L"],
      ["vr", "VR", "140", "2L"],
      ["v2", "V2", "145", "3L"],
      ["flp", "FLAPS/THS", "1/UP0.5", "3R"],
      ["flx", "FLEX", "55", "4R"],
    ],
    "PERF",
    "PERF",
  );
}
const esc = (q) => q.replace(/&/g, "&amp;").replace(/</g, "&lt;"),
  sp = (q) => (q ? `<span class="x${q[0]}">${esc(q.slice(1))}</span>` : "<span></span>");
function mcDraw() {
  if (!mcOn) return;
  const P = power(),
    d = P ? PAGES[pg]() : null;
  const H = P
    ? `<div class="tt"><span>${esc(d.t)}${d.r ? `<span class="xw">   ${d.r}</span>` : ""}</span></div>` +
      d.l
        .map(
          (q) =>
            `<div class="lb"><span>${esc(q[0])}</span><span>${esc(q[2])}</span></div><div>${sp(q[1])}${sp(q[3])}</div>`,
        )
        .join("") +
      `<div class="sp"><span class="${scrMsg ? "xa" : "xw"}">${esc(scr)}${scrMsg ? "" : "_"}</span></div>`
    : "";
  if (H !== mcH) {
    mcH = H;
    $("scr").innerHTML = H;
  }
  const n = hint && P ? nextMc() : null;
  const tt = !P
    ? "The MCDU needs electrical power."
    : !hint
      ? ""
      : n
        ? n.t
        : cur() && cur().keys && cur().keys[0] === "mcdu"
          ? ""
          : step >= ix.fmc
            ? "Flight computer ready."
            : "You can look around. The entries come after the clearance.";
  if ($("mch").textContent !== tt) $("mch").textContent = tt;
  document
    .querySelectorAll("#mc [data-m]")
    .forEach((b) => b.classList.toggle("hint", !!n && b.dataset.m === n.k));
}
function mcKey(k) {
  if (!power()) return;
  const d = PAGES[pg]();
  if (/^[1-6][LR]$/.test(k)) {
    const f = d.k[k];
    if (f) f();
    else if (scr && !scrMsg) say2("NOT ALLOWED");
  } else if (k === "CLR") {
    if (scrMsg) {
      scr = "";
      scrMsg = false;
    } else if (scr === "CLR") scr = "";
    else if (scr) scr = scr.slice(0, -1);
    else scr = "CLR";
  } else if (k === "INIT") pg = "INITA";
  else if (k === "F-PLN") {
    pg = "FPLN";
    fps = 0;
  } else if ({ PERF: 1, DIR: 1, PROG: 1 }[k]) pg = k;
  else if (k === "RAD NAV") pg = "RAD";
  else if (k === "FUEL PRED") pg = "FUEL";
  else if (/^(DATA|SEC F-PLN|ATC COMM|MENU|AIRPORT)$/.test(k)) pg = "NONE";
  else if (k === "→") {
    if (d.R) {
      if (d.R === "INITB" && running(1)) say2("ENGINES RUNNING");
      else pg = d.R;
    } else if (d.L) pg = d.L;
  } else if (k === "←") {
    if (d.L) pg = d.L;
    else if (d.R && !running(1)) pg = d.R;
  } else if (k === "↑") {
    if (pg === "FPLN") fps++;
  } else if (k === "↓") {
    if (pg === "FPLN") fps = Math.max(0, fps - 1);
  } else {
    if (scrMsg || scr === "CLR") {
      scr = "";
      scrMsg = false;
    }
    const c =
      k === "SP" ? " " : k === "+/−" ? (scr.endsWith("-") ? ((scr = scr.slice(0, -1)), "+") : "-") : k;
    if (k !== "OVFY" && scr.length < 22) scr += c;
  }
  if (scr !== "FORMAT ERROR" && !scrMsg) scrMsg = false;
  if (scr === "") scrMsg = false;
  draw();
  mcDraw();
}
$("mcs").innerHTML =
  `<div id="scr" aria-live="polite"></div>` +
  [1, 2, 3, 4, 5, 6]
    .map((i) =>
      ["L", "R"]
        .map(
          (q) =>
            `<button class="lsk" data-m="${i}${q}" aria-label="Line key ${i}${q}" style="grid-column:${q === "L" ? 1 : 3};grid-row:${i + 1}">–</button>`,
        )
        .join(""),
    )
    .join("");
$("mcs").style.gridTemplateRows = "23px repeat(6,19px) 10px";
$("mcs").style.rowGap = "14px";
{
  const rw = (l, n, c = "") =>
    `<div class="rw ${c}" style="grid-template-columns:repeat(${n},1fr)">${l.map((k) => `<button data-m="${k}">${k}</button>`).join("")}</div>`;
  $("mck").innerHTML =
    rw(["DIR", "PROG", "PERF", "INIT", "DATA", "MENU"], 6) +
    rw(["F-PLN", "RAD NAV", "FUEL PRED", "SEC F-PLN", "ATC COMM", "AIRPORT"], 6) +
    rw(["←", "↑", "→", "↓"], 4) +
    rw([..."ABCDEFG"], 7, "al") +
    rw([..."HIJKLMN"], 7, "al") +
    rw([..."OPQRSTU"], 7, "al") +
    rw(["V", "W", "X", "Y", "Z", "/", "SP"], 7, "al") +
    rw(["1", "2", "3", "4", "5", "6", "."], 7, "al") +
    rw(["7", "8", "9", "0", "+/−", "OVFY", "CLR"], 7, "al");
}
document.querySelectorAll("#mc [data-m]").forEach((b) => (b.onclick = () => mcKey(b.dataset.m)));
function toggleMc(v = !mcOn) {
  mcOn = v;
  if (v && innerWidth < 760 && tabOn) toggleTab(false);
  $("mc").hidden = !v;
  $("mcb").setAttribute("aria-pressed", v);
  mcH = "";
  mcDraw();
  guide();
}
$("mcb").onclick = () => toggleMc();
$("mcc").onclick = () => toggleMc(false);
/* while the MCDU is open the computer keyboard types into it */
addEventListener(
  "keydown",
  (e) => {
    if (!mcOn || e.ctrlKey || e.metaKey || e.altKey || $("dlg").open || e.target.tagName === "SELECT") return;
    const k = e.key;
    let m = null;
    if (k === "Escape") toggleMc(false);
    else if (/^[a-z0-9./]$/i.test(k)) m = k.toUpperCase();
    else if (k === "+" || k === "-") m = "+/−";
    else if (k === "Backspace" || k === "Delete") m = "CLR";
    else if (/^Arrow/.test(k) && a.y <= 0 && a.v < 1)
      m = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" }[k];
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (m) mcKey(m);
  },
  true,
);
setInterval(() => {
  if (mcOn && !document.hidden) mcDraw();
}, 400);
