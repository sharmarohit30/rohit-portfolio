"""Offline checks for project preview cleanup."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOME = "http://127.0.0.1:8080/"


def serve(route):
    url = urlsplit(route.request.url)
    path = (ROOT / (url.path.lstrip("/") or "index.html")).resolve()
    if url.netloc != "127.0.0.1:8080" or ROOT not in path.parents or not path.is_file():
        return route.abort()
    route.fulfill(path=str(path))


def test_preview_resets_on_scroll_and_motion_change():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(service_workers="block", reduced_motion="no-preference")
        context.route("**/*", serve)
        page = context.new_page()
        page.goto(HOME)
        row = page.locator("#rows .row[data-image]").first
        row.scroll_into_view_if_needed()
        for event in ("scroll", "reduce"):
            row.hover()
            expect(page.locator("#rows .tracking")).to_have_count(1)
            expect(page.locator(".sweep-card.show")).to_have_count(1)
            if event == "scroll":
                page.evaluate("window.dispatchEvent(new Event('scroll'))")
            else:
                page.emulate_media(reduced_motion="reduce")
            expect(page.locator("#rows .tracking")).to_have_count(0)
            expect(page.locator(".sweep-card.show")).to_have_count(0)
        browser.close()
