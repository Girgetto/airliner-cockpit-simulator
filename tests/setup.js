// The tests open the built game and leave their screenshots in test-output/
const fs = require("fs"),
  path = require("path"),
  root = path.join(__dirname, "..");
const FILE = path.join(root, "dist", "index.html"),
  out = path.join(root, "test-output");
if (!fs.existsSync(FILE)) {
  console.error('Run "npm run build" first.');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });
process.chdir(out);
/* one pass/fail line per check; a failed check, or a script that checks nothing, makes the script exit with an error */
let n = 0;
const check = (name, ok, got) => {
  n++;
  if (ok) return console.log("  ok   " + name);
  process.exitCode = 1;
  console.log("  FAIL " + name + (got === undefined ? "" : " · got " + JSON.stringify(got)));
};
const noErrors = (e) => check("no page errors", !e.length, e);
process.on("exit", () => {
  if (!n) check("the script ran its checks", false);
});
module.exports = { FILE, PAGE: require("url").pathToFileURL(FILE).href, check, noErrors };
