from django.core.management.base import BaseCommand
from news.scraper import get_wowhead_news
from news.models import NewsArticle
from django.utils import timezone

class Command(BaseCommand):
    help = "Scrape Wowhead news and upsert into NewsArticle"

    def handle(self, *args, **options):
        items = get_wowhead_news(limit=10)
        count_new = 0
        for item in items:
            defaults = {
                "preview": item.get("preview", ""),
                "thumbnail": item.get("thumbnail", ""),
                "author": item.get("author", ""),
                "fetched_at": timezone.now()
            }
            if item.get("date"):
                defaults["date_published"] = item.get("date")
            obj, created = NewsArticle.objects.update_or_create(link=item["link"], defaults={"title": item["title"], **defaults})
            if created:
                count_new += 1
        self.stdout.write(self.style.SUCCESS(f"Processed {len(items)} items, new: {count_new}"))