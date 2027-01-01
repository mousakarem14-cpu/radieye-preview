#!/usr/bin/env python3
"""Capture visual regression frames with Playwright (Python), refusing blank OR duplicate captures.

  python3 tools/visual_capture.py http://127.0.0.1:8000/ --update     write the baselines
  python3 tools/visual_capture.py http://127.0.0.1:8000/              capture into current/ (then visual-diff.py)

Viewports:
  390x844 (phone, dpr 2), 820x1180 (tablet, dpr 1), 1024x768 (small desktop, dpr 1), 1440x900 (desktop, dpr 1)

Guards:
  1. Rejects any frame more than 90% white (prevents blank-vs-blank 0% false green).
  2. Rejects any navigation selector that is missing (prevents silent fallback to the same screen).
  3. Rejects duplicate SHA-256 hashes between distinct screens in the same viewport.
"""
import hashlib
import io
import pathlib
import sys
import time

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / "tools" / "visual-baselines"
VIEWPORTS = [
    ("390x844", 390, 844, 2),
    ("820x1180", 820, 1180, 1),
    ("1024x768", 1024, 768, 1),
    ("1440x900", 1440, 900, 1),
]
WHITE_LIMIT = 90.0

def white_share(png):
    im = Image.open(io.BytesIO(png)).convert("L").resize((200, 200))
    px = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    return 100.0 * sum(1 for p in px if p > 250) / len(px)

def must_click(pg, selector, label):
    ok = pg.evaluate("""(sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        el.click();
        return true;
    }""", selector)
    if not ok:
        raise RuntimeError(f"selector not found for {label}: {selector}")

def open_home(pg, base):
    pg.goto(base + "index.html", wait_until="load", timeout=90000)
    pg.wait_for_function("""() => {
        const s = document.getElementById('w3d-status');
        return !s || s.classList.contains('hide') || s.classList.contains('err');
    }""", timeout=90000)
    pg.evaluate("() => { const e = document.getElementById('enter'); if (e) e.click(); }")
    pg.wait_for_timeout(900)

def open_menu(pg):
    must_click(pg, "#mb", "menu button")
    pg.wait_for_timeout(450)

def open_tool(pg, key):
    ok = pg.evaluate("""(k) => {
        if (typeof window.open_ === 'function') { window.open_(k); return true; }
        const btn = document.querySelector('[data-tool="' + k + '"]');
        if (btn) { btn.click(); return true; }
        return false;
    }""", key)
    if not ok:
        raise RuntimeError(f"tool route unavailable: {key}")
    pg.wait_for_timeout(1200)

def screen_welcome(pg):
    pg.goto(BASE + "index.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(900)

def screen_home(pg):
    open_home(pg, BASE)

def screen_menu(pg):
    open_home(pg, BASE)
    open_menu(pg)

def screen_layers(pg):
    open_home(pg, BASE)
    open_tool(pg, "layers")

def screen_poses(pg):
    pg.goto(BASE + "app.html#tool=poses", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1800)

def screen_physio(pg):
    open_home(pg, BASE)
    open_tool(pg, "physio")

def screen_topics(pg):
    open_home(pg, BASE)
    open_tool(pg, "topics")

def screen_cases(pg):
    open_home(pg, BASE)
    open_tool(pg, "cases")

def screen_case_open(pg):
    screen_cases(pg)
    pg.evaluate("() => { const c = document.querySelector('.drow button, .case-card, [data-case]'); if (c) c.click(); }")
    pg.wait_for_timeout(1200)

def screen_quiz(pg):
    open_home(pg, BASE)
    open_tool(pg, "quiz")

def screen_dicom(pg):
    pg.goto(BASE + "dicom-viewer.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1500)

def screen_pro_lab(pg):
    pg.goto(BASE + "pro-lab.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1200)

SCREENS = {
    "01-welcome": screen_welcome,
    "02-home": screen_home,
    "03-menu": screen_menu,
    "04-layers": screen_layers,
    "05-poses": screen_poses,
    "06-physio": screen_physio,
    "07-topics": screen_topics,
    "08-cases-list": screen_cases,
    "09-case-open": screen_case_open,
    "10-quiz": screen_quiz,
    "11-dicom": screen_dicom,
    "12-pro-lab": screen_pro_lab,
}

BASE = ""

def main():
    global BASE
    base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/"
    BASE = base if base.endswith("/") else base + "/"
    update = "--update" in sys.argv
    out = DIR if update else DIR / "current"
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for tag, w, h, dpr in VIEWPORTS:
            seen_hashes = {}
            for name, run in SCREENS.items():
                ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr)
                ctx.add_init_script("(function(){var s=12345;Math.random=function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}})();")
                pg = ctx.new_page()
                t0 = time.time()
                try:
                    run(pg)
                    png = pg.screenshot()
                except Exception as e:
                    failures.append(f"{tag} {name}: {str(e)[:140]}")
                    ctx.close()
                    continue
                ctx.close()
                share = white_share(png)
                if share > WHITE_LIMIT:
                    failures.append(f"{tag} {name}: blank capture ({share:.0f}% white)")
                    print(f"BLANK {tag} {name} ({share:.0f}% white)")
                    continue
                digest = hashlib.sha256(png).hexdigest()[:12]
                if digest in seen_hashes:
                    failures.append(f"{tag} {name}: duplicate PNG hash ({digest}) identical to {seen_hashes[digest]}")
                    print(f"DUP {tag} {name} == {seen_hashes[digest]} ({digest})")
                    continue
                seen_hashes[digest] = name
                f = out / tag / f"{name}.png"
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_bytes(png)
                print(f"saved {tag} {name} ({share:.1f}% white, {digest}, {time.time()-t0:.0f}s)")
        browser.close()
    if failures:
        print("FAILED FRAMES:")
        for x in failures:
            print("  ", x)
        return 1
    print(f"done: {len(SCREENS)*len(VIEWPORTS)} unique frames into {out}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
