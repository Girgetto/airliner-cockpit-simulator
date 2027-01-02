// Runs every test script and exits with an error if any check fails. "node tests/run.js mcdu tablet" runs only those.
const { spawn } = require("child_process"),
  path = require("path"),
  fs = require("fs"),
  os = require("os");
const ALL = [
  // the first one measures time, so it runs alone
  ["time-speed"],
  ["keyboard: taxi and takeoff", "1100", "760", "keys-out", "1"],
  ["keyboard: landing", "1100", "760", "keys-in"],
  ["approach: autopilot", "1100", "760", "app-auto", "auto"],
  ["approach: by hand", "1100", "760", "app-hand"],
  ["taxi-to-gate"],
  ["cold-start"],
  ["mcdu"],
  ["tooltips"],
  ["tablet"],
  ["failures"],
  ["emergencies"],
  ["flight", "32"],
  ["flight: crosswind", "32", "wind"],
  ["weather"],
  ["occlusion"],
  ["crashes"],
  ["itch-iframe"],
];
const LIMIT = 6 * 60e3,
  want = process.argv.slice(2),
  file = (t) => t[0].split(":")[0];
const known = new Set(ALL.map(file)),
  lost = fs
    .readdirSync(__dirname)
    .map((f) => f.replace(/\.js$/, ""))
    .filter((f) => !["setup", "run"].includes(f) && !known.has(f)),
  odd = want.filter((w) => !known.has(w));
if (lost.length || odd.length) {
  console.error(lost.length ? "Not listed in tests/run.js: " + lost : "No such test: " + odd);
  process.exit(1);
}
const list = ALL.filter((t) => !want.length || want.includes(file(t))),
  failed = [];
const run = (t) =>
  new Promise((done) => {
    const t0 = Date.now(),
      c = spawn(process.execPath, [path.join(__dirname, file(t) + ".js"), ...t.slice(1)]);
    let out = "",
      late = false;
    c.stdout.on("data", (d) => (out += d));
    c.stderr.on("data", (d) => (out += d));
    const tm = setTimeout(() => {
      late = true;
      c.kill();
    }, LIMIT);
    c.on("close", (code) => {
      clearTimeout(tm);
      const ok = code === 0 && !late;
      if (!ok) failed.push(t[0]);
      console.log(
        `\n${ok ? "PASS" : "FAIL"} ${t[0]} (${Math.round((Date.now() - t0) / 1000)} s)${late ? " stopped: over the time limit" : ""}\n${out.trimEnd()}`,
      );
      done();
    });
  });
(async () => {
  const queue = [...list];
  if (file(queue[0]) === "time-speed") await run(queue.shift());
  const worker = async () => {
    while (queue.length) await run(queue.shift());
  };
  await Promise.all(Array.from({ length: Math.min(4, Math.max(1, os.cpus().length)) }, worker));
  console.log(
    failed.length
      ? `\n${failed.length} of ${list.length} failed: ${failed.join(", ")}`
      : `\nAll ${list.length} passed`,
  );
  process.exitCode = failed.length ? 1 : 0;
})();
