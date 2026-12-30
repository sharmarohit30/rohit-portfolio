"""Run with Python Playwright and Chromium installed. No live forms are submitted."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BASE = "http://127.0.0.1:8080/rohit-portfolio/"


def serve(route):
    url = urlsplit(route.request.url)
    if not route.request.url.startswith(BASE):
        return route.abort()
    name = url.path.removeprefix("/rohit-portfolio/") or "index.html"
    path = (ROOT / name).resolve()
    if ROOT not in path.parents or not path.is_file():
        return route.fulfill(status=404, body="")
    route.fulfill(path=str(path))


def test_project_links():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(reduced_motion="reduce", service_workers="block")
        page.route("**/*", serve)
        dialog = page.locator('dialog[aria-labelledby="title"]')
        for key, title in (("vision", "Vision Studio"), ("analyst", "Data Analyst AI Agent")):
            page.goto(BASE + f"?ref=cv&project={key}#work")
            expect(dialog).to_be_visible()
            expect(dialog.locator("#title")).to_have_text(title)
            page.keyboard.press("Escape")
            expect(dialog).to_be_hidden()
            expect(page).to_have_url(BASE + "?ref=cv#work")

        page.goto(BASE + "?project=unknown")
        expect(dialog).to_be_hidden()
        page.locator("#rows .row").first.click()
        expect(dialog).to_be_visible()
        shared = page.url
        assert "project=" in shared
        title = dialog.locator("#title").inner_text()
        page.reload()
        expect(dialog.locator("#title")).to_have_text(title)
        browser.close()


if __name__ == "__main__":
    test_project_links()
