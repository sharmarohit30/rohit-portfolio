"""Offline browser checks for conflicting edits and unreadable bookmarks."""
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


def save(page, label):
    page.locator("#bookmark [name=label]").fill(label)
    page.locator("#bookmark [name=url]").fill(f"https://example.org/{label}")
    page.locator("#bookmark button").click()


def test_conflicting_bookmarks():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(service_workers="block", reduced_motion="reduce")
        context.route("**/*", serve)
        first, second = context.new_page(), context.new_page()
        for page in (first, second):
            page.goto(HOME)
        save(first, "first")
        save(second, "second")
        expect(second.locator("#saveStatus")).to_contain_text("another tab")
        expect(second.locator("#saved")).to_contain_text("first")
        expect(second.locator("#bookmark [name=label]")).to_have_value("second")
        second.locator("#bookmark button").click()
        first.reload()
        expect(first.locator("#saved li")).to_have_count(2)

        first.evaluate("localStorage.setItem('portfolio.links.vision', '{')")
        first.reload()
        save(first, "third")
        expect(first.locator("#saveStatus")).to_contain_text("No changes")
        assert first.evaluate("localStorage.getItem('portfolio.links.vision')") == "{"
        browser.close()


if __name__ == "__main__":
    test_conflicting_bookmarks()
