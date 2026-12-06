#!/usr/bin/env python3
"""
Build the GitHub Pages output as redirects to the real site.

kitten-code.com (Vercel) is the one public site. The old copy at
kittencode-co-ltd.github.io/Kitten-Code/ used to serve the same pages, which
split search results between two addresses. Now every page there is a tiny
stub that sends people (and search engines) to the same page on
kitten-code.com, keeping ?query and #hash (card.html?u=… still works).
Any other address under /Kitten-Code/ is caught by 404.html.

Usage (CI, see .github/workflows/deploy.yml):  python3 scripts/redirect_pages.py public
"""
import html
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://kitten-code.com/"
REPO_PATH = "/Kitten-Code/"  # the project-site prefix on github.io

# The same public pages Vercel serves (.vercelignore allowlist)
PAGES = ["index.html", "trust.html", "privacy.html", "terms.html", "cookies.html", "card.html", "folio.html", "cv.html"]
FOLDERS = ["services", "team-profile", "back-office"]


def stub(rel):
    target = BASE + ("" if rel == "index.html" else rel)
    t = html.escape(target, quote=True)
    return (
        "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">\n"
        "<title>Kitten Code — moved to kitten-code.com</title>\n"
        f"<link rel=\"canonical\" href=\"{t}\">\n"
        f"<meta http-equiv=\"refresh\" content=\"0; url={t}\">\n"
        f"<script>location.replace({target!r} + location.search + location.hash);</script>\n"
        "</head><body>\n"
        f"<p>Kitten Code has moved to <a href=\"{t}\">{t}</a>.</p>\n"
        "</body></html>\n"
    )


NOT_FOUND = (
    "<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\">\n"
    "<title>Kitten Code — moved to kitten-code.com</title>\n"
    f"<meta http-equiv=\"refresh\" content=\"0; url={BASE}\">\n"
    "<script>\n"
    f"var p = location.pathname, pre = {REPO_PATH!r};\n"
    "var rest = p.indexOf(pre) === 0 ? p.slice(pre.length) : p.replace(/^\\//, '');\n"
    f"location.replace({BASE!r} + rest + location.search + location.hash);\n"
    "</script>\n"
    "</head><body>\n"
    f"<p>Kitten Code has moved to <a href=\"{BASE}\">{BASE}</a>.</p>\n"
    "</body></html>\n"
)


def main(out_dir):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    rels = [p for p in PAGES if (ROOT / p).exists()]
    for folder in FOLDERS:
        rels += [str(p.relative_to(ROOT)) for p in sorted((ROOT / folder).rglob("*.html"))]
    for rel in rels:
        dest = out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(stub(rel), encoding="utf-8")
    (out / "404.html").write_text(NOT_FOUND, encoding="utf-8")
    # let crawlers in, so they see the redirects and move their index to kitten-code.com
    (out / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: " + BASE + "sitemap.xml\n", encoding="utf-8")
    print(f"wrote {len(rels)} redirect pages + 404.html to {out}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "public")
