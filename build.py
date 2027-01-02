"""Puts the styles, scripts, fonts and recorded radio lines into one self-contained page: dist/index.html, plus the itch.io ZIP."""
import base64, pathlib, re, zipfile

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"


def style(match):
    """<link rel="stylesheet" href="..."> -> <style>, with the fonts it uses inside"""
    path = SRC / match[1]
    font = lambda m: f"url(data:font/woff2;base64,{base64.b64encode((path.parent / m[1]).read_bytes()).decode()})"
    css = re.sub(r'url\("([^"]+\.woff2)"\)', font, path.read_text(encoding="utf-8"))
    return f"<style>\n{css}</style>"


def script(match):
    """<script src="..."> -> <script> with the code inside"""
    return f"<script>\n{(SRC / match[1]).read_text(encoding='utf-8')}</script>"


page = (SRC / "index.html").read_text(encoding="utf-8")
page = re.sub(r'<link rel="stylesheet" href="([^"]+)" />', style, page)
page = re.sub(r'<script src="([^"]+)"></script>', script, page)
icon = base64.b64encode((SRC / "icon.svg").read_bytes()).decode()
page = page.replace('href="icon.svg"', f'href="data:image/svg+xml;base64,{icon}"')
radio = (ROOT / "assets/radio.json").read_text(encoding="utf-8")
page = page.replace("<!--RADIO_LINES-->", f"<script>\nwindow.RADIO_LINES = {radio};\n</script>")
if re.search(r'<link [^>]*href="(?!data:)|<script [^>]*src=|<!--RADIO_LINES-->|url\("[^"]+\.woff2', page) or "window.RADIO_LINES = " not in page:
    raise SystemExit("build.py could not embed everything: check the <link> and <script> lines of src/index.html")

dist = ROOT / "dist"
dist.mkdir(exist_ok=True)
(dist / "index.html").write_text(page, encoding="utf-8")

with zipfile.ZipFile(dist / "flight-sim-itch.zip", "w", zipfile.ZIP_DEFLATED) as z:
    z.write(dist / "index.html", "index.html")
    z.write(ROOT / "CREDITS.txt", "CREDITS.txt")
    z.write(ROOT / "LICENSE", "LICENSE.txt")
    for f in sorted((ROOT / "licenses").iterdir()):
        z.write(f, f.name)
print("dist/index.html", len(page) // 1024, "KB")
