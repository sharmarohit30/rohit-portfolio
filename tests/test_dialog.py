"""Exercise project dialog dismissal in Chromium without external requests."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def serve(route):
    url = urlsplit(route.request.url)
    path = (ROOT / (url.path.lstrip("/") or "index.html")).resolve()
    if url.netloc != "127.0.0.1:8080" or ROOT not in path.parents or not path.is_file():
        return route.abort()
    route.fulfill(path=str(path))


def test_dialog_dismissal():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(reduced_motion="reduce", service_workers="block")
        page.route("**/*", serve)
        page.goto("http://127.0.0.1:8080/")
        opener = page.locator("#rows .row").first
        dialog = page.locator('dialog[aria-labelledby="title"]')
        opener.focus()
        page.keyboard.press("Enter")
        expect(dialog).to_be_visible()
        dialog.locator("#title").click()
        dialog.locator("#tags button").first.press("Enter")
        expect(dialog).to_be_visible()
        page.keyboard.press("Escape")
        expect(dialog).to_be_hidden()
        expect(opener).to_be_focused()

        # Expose all four edges, including those flush with the viewport on desktop.
        page.add_style_tag(content="dialog[open]{inset:0;margin:auto;width:600px;height:480px;animation:none}")
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            opener.click()
            expect(dialog).to_be_visible()
            box = dialog.bounding_box()
            x = box["x"] + box["width"] / 2
            y = box["y"] + box["height"] / 2
            page.mouse.click(x + dx * (box["width"] / 2 + 8), y + dy * (box["height"] / 2 + 8))
            expect(dialog).to_be_hidden()
        browser.close()


if __name__ == "__main__":
    test_dialog_dismissal()
