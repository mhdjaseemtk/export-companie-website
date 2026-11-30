"""Inject the custom hero (assets/home/hero.html/.css/.js) into index.html.

Safe to run again after editing the hero: the previous injection is replaced.
"""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
page = root / "index.html"
html = page.read_text(encoding="utf-8")
hero = (root / "assets/home/hero.html").read_text(encoding="utf-8").strip()

# Remove an earlier injection.
html = re.sub(r"\s*<!-- XH:(HEAD|BODY|SCRIPT) -->.*?<!-- /XH:\1 -->", "", html, flags=re.S)

head = '\n<!-- XH:HEAD --><link rel="preload" as="image" href="assets/home/hero-ship.jpg" imagesrcset="assets/home/hero-ship-1100.jpg 1100w, assets/home/hero-ship.jpg 2000w" imagesizes="100vw"><link rel="stylesheet" href="assets/home/hero.css"><!-- /XH:HEAD -->\n'
body = "\n<!-- XH:BODY -->\n" + hero + "\n<!-- /XH:BODY -->\n"
script = '\n<!-- XH:SCRIPT --><script src="assets/home/hero.js" defer></script><!-- /XH:SCRIPT -->\n'

html = html.replace("</head>", head + "</head>", 1)
i = html.index('<div id="main"')
html = html[:i] + body + html[i:]
j = html.rindex("</body>")
html = html[:j] + script + html[j:]
page.write_text(html, encoding="utf-8")
print("hero injected into", page)
