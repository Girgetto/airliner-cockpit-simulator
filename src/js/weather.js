/* The conditions of the flight: night, fog and crosswind. They are chosen in the top bar and can change in flight */
"use strict";
/* atis, twr: what the controller says instead of the usual weather. wind: [degrees it blows from, knots] */
const PLAIN = {
    madrid: { atis: "Wind 360 degrees 8 knots. CAVOK", twr: "wind 360 degrees 8 knots", wind: [360, 8] },
    barcelona: { atis: "Wind 250 degrees 9 knots. CAVOK", twr: "wind 250 degrees 9 knots", wind: [250, 9] },
  },
  CROSS = {
    madrid: { atis: "Wind 270 degrees 22 knots. CAVOK", twr: "wind 270 degrees 22 knots", wind: [270, 22] },
    barcelona: {
      atis: "Wind 330 degrees 20 knots. CAVOK",
      twr: "wind 330 degrees 20 knots",
      wind: [330, 20],
    },
  },
  MIST = {
    madrid: { atis: "Wind calm. Visibility 600 metres, fog", twr: "wind calm, fog", wind: [0, 0] },
    barcelona: { atis: "Wind calm. Visibility 600 metres, fog", twr: "wind calm, fog", wind: [0, 0] },
  };
const CONDITIONS = {
  day: { air: PLAIN },
  night: { air: PLAIN, night: true },
  wind: { air: CROSS, cross: true },
  fog: { air: MIST, fog: true },
  nightwind: { air: CROSS, night: true, cross: true },
  nightfog: { air: MIST, night: true, fog: true },
};
let wx = CONDITIONS.day;
const place = () => (a.x > 240000 ? "barcelona" : "madrid"),
  wind = () => wx.air[place()].wind;
/* a radio line with the weather of the day in it */
const radioLine = (text, air = wx.air) =>
  text &&
  Object.keys(PLAIN).reduce(
    (q, k) => q.replace(PLAIN[k].atis, air[k].atis).replace(PLAIN[k].twr, air[k].twr),
    text,
  );
/* Crosswind. Calm air and the light winds of a normal day do not move the aircraft */
/* the wind as [x, z] in m/s: full near the ground, none in the cruise */
function windPush() {
  if (!wx.cross) return [0, 0];
  const [from, kt] = wind(),
    v = -kt * 0.514 * clamp((1800 - a.y) / 900, 0, 1);
  return [Math.sin(from * rad) * v, Math.cos(from * rad) * v];
}
/* degrees to point the nose into the wind so that the aircraft moves along this track */
function windAngle(track, ms) {
  const [x, z] = windPush();
  return -Math.asin(clamp((x * Math.cos(track * rad) - z * Math.sin(track * rad)) / ms, -0.5, 0.5)) / rad;
}
/* where the aircraft is really going: [heading, m/s] over the ground */
function overGround(flying = a.y > 0) {
  const ms = Math.max(1, a.v * 0.514 * tas()),
    [x, z] = flying ? windPush() : [0, 0],
    X = Math.sin((a.h + a.side) * rad) * ms + x,
    Z = Math.cos((a.h + a.side) * rad) * ms + z;
  return [(Math.atan2(X, Z) / rad + 360) % 360, Math.hypot(X, Z)];
}
/* heading that follows the ILS or the next waypoint; the HDG knob asks for a heading, so there the wind drifts */
function steerTo(il, vms) {
  const w = route()[a.wp];
  if (a.locC) {
    const q = R32.h - clamp((il.c * 3.2) / vms, -25, 25);
    return q + windAngle(q, vms);
  }
  if (a.sHdg != null) return a.sHdg;
  return w ? brg(w) + windAngle(brg(w), vms) : a.h;
}
const windText = (k) => {
  const [d, v] = wx.air[k].wind;
  return v ? `Wind ${String(d).padStart(3, "0")}°/${v} kt` : "Wind calm";
};
const weatherText = (k) => windText(k) + (wx.fog ? ", visibility 600 m, fog" : ", CAVOK");
/* what the conditions add to a step */
function weatherTip(id) {
  if (wx.cross && id === "to")
    return " Strong wind from the left: it swings the nose that way, hold the centreline with the right pedal";
  if (wx.cross && id === "land")
    return ". Strong wind from the right: fly with the nose pointing into it, and at 30 ft straighten it with the left pedal";
  if (wx.cross && id === "roll") return ". The wind pushes the nose to the right";
  if (wx.fog && id === "land")
    return ". The runway lights appear at about 200 ft: in fog, autoland is the safe way";
  if (wx.night && (id === "taxi" || id === "tin") && !s.nose) return ". NOSE light ON to see the taxiway";
  return "";
}
function setConditions(k) {
  wx = CONDITIONS[k];
  document.body.classList.toggle("night", !!wx.night);
  if (tabOn) showDoc();
  draw();
}
$("wx").onchange = (e) => {
  setConditions(e.target.value);
  e.target.blur();
};
