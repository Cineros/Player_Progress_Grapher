from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup
from dateutil import parser as dateparser
from django.utils import timezone
import time

WOWHEAD_NEWS_URL = "https://www.wowhead.com/news"


def parse_date_text(node):
    try:
        txt = node.get("title") or node.get_text(strip=True)
        return dateparser.parse(txt, fuzzy=True)
    except Exception:
        return None


def get_wowhead_news(limit=10, wait_for_selector=True, timeout_ms=15000):
    """
    Scrape Wowhead news and return a list of plain dicts.

    Each item:
    {
        "title": str,
        "link": str,
        "preview": str,
        "author": str,
        "thumbnail": str,
        "date": datetime
    }
    """
    items = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto(WOWHEAD_NEWS_URL, wait_until="domcontentloaded", timeout=timeout_ms)
        if wait_for_selector:
            try:
                page.wait_for_selector("a.news-card-simple", timeout=5000)
            except Exception:
                # If the selector never appears, try to parse whatever we got
                pass

        time.sleep(0.5)  
        html = page.content()
        browser.close()

    soup = BeautifulSoup(html, "html.parser")

    # Try modern selector first, then fall back
    cards = soup.select("a.news-card-simple") or soup.select(
        "div.news-card-simple, div.news-card, article"
    )

    for c in cards[:limit]:
        title_tag = c.select_one("h3.news-card-simple-text-title a") or c.select_one("a[href]")
        if not title_tag:
            continue

        href = title_tag.get("href", "").strip()
        if href.startswith("/"):
            href = "https://www.wowhead.com" + href

        preview_tag = c.select_one("span.news-card-simple-text-preview")
        date_tag = c.select_one("span.news-card-simple-text-byline-posted")
        author_tag = c.select_one("a[href*='/author/']")
        thumb_tag = c.select_one("img")

        # Parse date → aware datetime
        date_published = parse_date_text(date_tag) if date_tag else None
        if date_published and timezone.is_naive(date_published):
            date_published = timezone.make_aware(date_published)
        if not date_published:
            date_published = timezone.now()

        items.append(
            {
                "title": title_tag.get_text(strip=True),
                "link": href,
                "preview": preview_tag.get_text(strip=True) if preview_tag else "",
                "author": author_tag.get_text(strip=True) if author_tag else "",
                "date": date_published,
                "thumbnail": thumb_tag.get("src")
                if thumb_tag and thumb_tag.has_attr("src")
                else "",
            }
        )

    return items