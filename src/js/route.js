/* Pushback path, waypoints from Madrid to Barcelona, and distances along them */
"use strict";
/* ground route [x east, z north] and schematic departure */
const PATH = [
  [120, -60],
  [120, 300],
  [-420, 300],
  [-500, 300],
  [-500, 420],
];
const LEN = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
const HOLD = LEN[0] + LEN[1] - 20,
  END = LEN.reduce((x, y) => x + y);
const onPath = (d) => {
  for (let i = 0; i < LEN.length; i++) {
    if (d <= LEN[i] || i === LEN.length - 1) {
      const f = Math.min(1, d / LEN[i]),
        p = PATH[i],
        q = PATH[i + 1];
      return {
        x: p[0] + (q[0] - p[0]) * f,
        z: p[1] + (q[1] - p[1]) * f,
        h: Math.atan2(q[0] - p[0], q[1] - p[1]) / rad,
      };
    }
    d -= LEN[i];
  }
};
const NM = 1852,
  WP = [
    ["SSY", -500, 5400],
    ["MD901", -500, 8800],
  ];
[
  ["MD902", 4, 4],
  ["RBO", 56, 16],
  ["PINAR", 76, 30.4],
].forEach(([n, c, d]) => {
  const p = WP[WP.length - 1];
  WP.push([n, p[1] + Math.sin(c * rad) * d * NM, p[2] + Math.cos(c * rad) * d * NM]);
});
[
  ["TORVA", 95, 31],
  ["LUMEN", 150, 37],
  ["KESTA", 203, 43],
].forEach(([n, x, z]) => WP.push([n, x * NM, z * NM]));
WP.push(["MARLO", ...L32(12 * NM, DWC)], ["BRISA", ...L32(-DWN, DWC)]);
const LG = [0];
for (let i = WP.length - 1; i > 0; i--)
  LG.unshift(LG[0] + Math.hypot(WP[i][1] - WP[i - 1][1], WP[i][2] - WP[i - 1][2]) / NM);
const TOD = 84,
  rem = () =>
    a.wp < WP.length
      ? dist(WP[a.wp]) + LG[a.wp]
      : 0; /* NM to go along the route, and where the descent starts */
const WA = [
    ["FI24R", ...L32(-6.2 * NM, 0)],
    ["RW24R", ...L32(0, 0)],
  ],
  route = () => (arr() ? WA : WP);
const brg = (w) => (Math.atan2(w[1] - a.x, w[2] - a.z) / rad + 360) % 360,
  dist = (w) => Math.hypot(w[1] - a.x, w[2] - a.z) / NM;
const dif = (x, y) => ((x - y + 540) % 360) - 180;
