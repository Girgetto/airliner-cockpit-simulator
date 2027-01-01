"""Puts the fonts and the recorded radio lines into one self-contained page: dist/index.html, plus the itch.io ZIP."""
import base64, pathlib, zipfile

ROOT = pathlib.Path(__file__).resolve().parent
FONTS = [("B612", "b612"), ("B612 Mono", "b612-mono")]

css = ""
for family, name in FONTS:
    for weight in (400, 700):
        data = base64.b64encode((ROOT / f"assets/fonts/{name}-latin-{weight}-normal.woff2").read_bytes()).decode()
        css += f'@font-face{{font-family:"{family}";font-weight:{weight};src:url(data:font/woff2;base64,{data}) format("woff2")}}\n'

page = (ROOT / "src/index.html").read_text(encoding="utf-8")
page = page.replace("/*FONTS*/", css).replace("/*AUDIO*/", (ROOT / "assets/radio.json").read_text(encoding="utf-8"))
dist = ROOT / "dist"
dist.mkdir(exist_ok=True)
(dist / "index.html").write_text(page, encoding="utf-8")

with zipfile.ZipFile(dist / "flight-sim-itch.zip", "w", zipfile.ZIP_DEFLATED) as z:
    z.write(dist / "index.html", "index.html")
    z.write(ROOT / "CREDITS.txt", "CREDITS.txt")
    for f in sorted((ROOT / "licenses").iterdir()):
        z.write(f, f.name)
print("dist/index.html", len(page) // 1024, "KB")
