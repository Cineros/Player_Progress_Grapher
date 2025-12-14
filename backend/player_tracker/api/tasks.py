import os
import pandas as pd
import matplotlib.pyplot as plt

from celery import shared_task
from django.utils import timezone
from django.core.cache import cache
from .scraper import get_wowhead_news
from .models import News, GuildLogFile


@shared_task
def scrape_and_upsert(limit=10):
    items = get_wowhead_news(limit=limit)

    for item in items:
        preview = item.get("preview", "")
        link = item.get("link", "")
        date = item.get("date")

        body_parts = []
        if preview:
            body_parts.append(preview)
        if link:
            body_parts.append(f"Source: {link}")
        body_text = "\n\n".join(body_parts) or "(no preview available)"

        defaults = {
            "body": body_text,
            "source_url": link,            
            "published_at": date or timezone.now(),
            "is_draft": False,
        }

        News.objects.update_or_create(
            title=item["title"],
            defaults=defaults,
        )

    cache.delete("wowhead_latest_articles_v1")


@shared_task
def process_guild_csv(upload_id: int):
    """
    Background processing for a guild CSV upload.
    NOTE: this is a stub — fill in with your actual parsing/graphing logic.
    """
    upload = GuildLogFile.objects.get(id=upload_id)

    file_path = upload.file.path
    upload_type = upload.kind

    from django.conf import settings
    graph_dir = os.path.join(settings.MEDIA_ROOT, "guild_graphs", str(upload_id))
    os.makedirs(graph_dir, exist_ok=True)

    df = pd.read_csv(file_path)

    if upload_type == GuildLogFile.DAMAGE:
        # TODO: DPS graph logic
        pass
    elif upload_type == GuildLogFile.HEALING:
        # TODO: HPS graph logic
        pass