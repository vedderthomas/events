"""RSS news agent — fetches tech news relevant to UWV Innovatie Hub themes.

Run manually:  POST /api/news/refresh
Or from CLI:   python -m app.services.news_agent
"""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from time import mktime

import feedparser
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.news_item import NewsItem
from app.models.track import Track

log = logging.getLogger(__name__)

# ── RSS feeds ──────────────────────────────────────────────────────────
FEEDS: list[dict[str, str]] = [
    {"name": "Tweakers", "url": "https://feeds.tweakers.net/mixed.xml"},
    {"name": "NOS Tech", "url": "https://feeds.nos.nl/nosnieuwstech"},
    {"name": "Computable", "url": "https://www.computable.nl/feed"},
    {"name": "AG Connect", "url": "https://www.agconnect.nl/rss.xml"},
    {"name": "iBestuur", "url": "https://ibestuur.nl/feed"},
    {"name": "Binnenlands Bestuur", "url": "https://www.binnenlandsbestuur.nl/rss"},
]

# ── Keywords per theme (matched against title + summary) ──────────────
THEME_KEYWORDS: dict[str, list[str]] = {
    "mentale-gezondheid": [
        "mentale gezondheid", "ggz", "welzijn", "burn-out", "burnout",
        "psychisch", "depressie", "stress", "eenzaamheid", "zorg",
        "e-health", "digitale zorg", "mental health",
    ],
    "op-maat-dienstverlening": [
        "dienstverlening", "personalisatie", "klantcontact", "burger",
        "sociale zekerheid", "uitkering", "digitale overheid",
        "mijnoverheid", "inclusie", "toegankelijkheid", "a11y",
        "user experience", "ux", "portaal",
    ],
    "mensgericht-werken": [
        "ai", "artificial intelligence", "machine learning", "llm",
        "chatbot", "automatisering", "automation", "rpa", "cloud",
        "devops", "kubernetes", "api", "open source", "data",
        "python", "react", "software", "developer", "engineering",
        "innovatie", "digitalisering", "agile", "low-code",
    ],
}


def _match_track(title: str, summary: str, tracks: dict[str, int]) -> int | None:
    """Return track_id if title/summary matches any theme keywords."""
    text = f"{title} {summary}".lower()
    for slug, keywords in THEME_KEYWORDS.items():
        if slug in tracks and any(kw in text for kw in keywords):
            return tracks[slug]
    return None


def _parse_date(entry: dict) -> datetime | None:
    for field in ("published_parsed", "updated_parsed"):
        t = entry.get(field)
        if t:
            try:
                return datetime.fromtimestamp(mktime(t), tz=timezone.utc)
            except (ValueError, OverflowError):
                continue
    return None


def refresh_news(db: Session) -> int:
    """Fetch all feeds and store new relevant items. Returns count of new items."""
    # Build slug→id map
    track_rows = db.scalars(select(Track)).all()
    tracks = {t.slug: t.id for t in track_rows}

    # Existing URLs to skip duplicates
    existing_urls: set[str] = set(
        db.scalars(select(NewsItem.source_url)).all()
    )

    new_count = 0
    for feed_cfg in FEEDS:
        try:
            parsed = feedparser.parse(feed_cfg["url"])
        except Exception:
            log.warning("Failed to fetch feed: %s", feed_cfg["name"])
            continue

        for entry in parsed.entries[:30]:
            url = entry.get("link", "").strip()
            if not url or url in existing_urls:
                continue

            title = entry.get("title", "").strip()
            summary = entry.get("summary", "").strip()
            if not title:
                continue

            track_id = _match_track(title, summary, tracks)
            if track_id is None:
                continue  # not relevant to any theme

            # Trim HTML from summary
            if "<" in summary:
                from html import unescape
                import re
                summary = unescape(re.sub(r"<[^>]+>", "", summary))

            # Cap summary length
            if len(summary) > 500:
                summary = summary[:497] + "..."

            item = NewsItem(
                title=title[:500],
                summary=summary or None,
                source_url=url,
                source_name=feed_cfg["name"],
                image_url=_extract_image(entry),
                published_at=_parse_date(entry),
                track_id=track_id,
            )
            db.add(item)
            existing_urls.add(url)
            new_count += 1

    db.commit()
    log.info("News refresh: %d new items", new_count)
    return new_count


def _extract_image(entry: dict) -> str | None:
    """Try to extract a thumbnail/image URL from a feed entry."""
    # media:thumbnail
    media = entry.get("media_thumbnail")
    if media and isinstance(media, list) and media[0].get("url"):
        return media[0]["url"]
    # media:content
    media_content = entry.get("media_content")
    if media_content and isinstance(media_content, list):
        for m in media_content:
            if m.get("medium") == "image" and m.get("url"):
                return m["url"]
    # enclosure
    for link in entry.get("links", []):
        if link.get("type", "").startswith("image/") and link.get("href"):
            return link["href"]
    return None


if __name__ == "__main__":
    from app.db import SessionLocal, init_db

    init_db()
    with SessionLocal() as db:
        count = refresh_news(db)
        print(f"Fetched {count} new news items")
