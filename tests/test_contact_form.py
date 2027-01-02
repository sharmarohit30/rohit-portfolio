"""Offline contact form regression test. Requires Python Playwright and Chromium."""
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def serve(route):
    url = urlsplit(route.request.url)
    if url.netloc != "127.0.0.1:8080" or route.request.method != "GET":
        return route.abort()
    path = (ROOT / (url.path.lstrip("/") or "index.html")).resolve()
    if ROOT not in path.parents or not path.is_file():
        return route.abort()
    route.fulfill(path=str(path))


def test_contact_form():
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(service_workers="block", reduced_motion="reduce")
        page.route("**/*", serve)
        page.add_init_script("""
            window.fetch = (url, options) => new Promise(resolve => {
                window.submitted = options.body.get('message');
                window.finish = ok => resolve({ok});
            });
        """)
        page.goto("http://127.0.0.1:8080/")
        form = page.locator("#message")
        button = form.locator("button")
        message = form.locator("textarea")
        result = form.locator("#result")
        form.locator("[name=name]").fill("Example")
        form.locator("[name=email]").fill("example@example.org")
        message.fill("Original test message")
        button.click()
        expect(button).to_be_disabled()
        message.fill("New draft while sending")
        assert page.evaluate("window.submitted") == "Original test message"
        page.evaluate("window.finish(true)")
        expect(result).to_contain_text("latest edits")
        expect(message).to_have_value("New draft while sending")
        expect(button).to_be_enabled()

        button.click()
        page.evaluate("window.finish(false)")
        expect(result).to_contain_text("couldn’t be confirmed")
        expect(message).to_have_value("New draft while sending")
        button.click()
        page.evaluate("window.finish(true)")
        expect(result).to_contain_text("Message sent")
        expect(message).to_have_value("")
        # Simulate a browser without cancellable requests.
        page.add_init_script("window.AbortController = undefined")
        page.reload()
        form.locator("[name=name]").fill("Example")
        form.locator("[name=email]").fill("example@example.org")
        message.fill("Offline draft")
        button.click()
        expect(button).to_be_enabled()
        expect(result).to_contain_text("email app")
        expect(message).to_have_value("Offline draft")
        assert page.evaluate("window.submitted === undefined")
        browser.close()


if __name__ == "__main__":
    test_contact_form()
