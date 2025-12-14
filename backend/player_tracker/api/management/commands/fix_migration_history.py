from django.core.management.base import BaseCommand
from django.db import transaction, connection

class Command(BaseCommand):
    help = (
        "Fix inconsistent migration history where admin.0001_initial is applied "
        "before api.0001_initial. This will delete admin rows from django_migrations "
        "ONLY if api.0001_initial is NOT present. It is conservative and prints what it does."
    )

    def handle(self, *args, **options):
        with transaction.atomic():
            cur = connection.cursor()
            # Check for admin and api entries
            cur.execute("SELECT name FROM django_migrations WHERE app = %s", ["admin"])
            admin_rows = [r[0] for r in cur.fetchall()]

            cur.execute("SELECT name FROM django_migrations WHERE app = %s", ["api"])
            api_rows = [r[0] for r in cur.fetchall()]

            if not admin_rows:
                self.stdout.write(self.style.NOTICE("No admin migration rows found — nothing to do."))
                return

            if api_rows:
                self.stdout.write(self.style.NOTICE(
                    "api migrations are present in history: %s. Nothing to change." % ", ".join(api_rows)
                ))
                return

            self.stdout.write(self.style.WARNING(
                "Found admin migration rows: %s" % ", ".join(admin_rows)
            ))
            confirm = input("Delete admin migration rows from django_migrations? (yes/no): ").strip().lower()
            if confirm not in ("yes", "y"):
                self.stdout.write(self.style.ERROR("Aborted by user. No changes made."))
                return

            cur.execute("DELETE FROM django_migrations WHERE app = %s", ["admin"])
            self.stdout.write(self.style.SUCCESS("Deleted admin migration rows from django_migrations."))
            self.stdout.write(self.style.SUCCESS("Now run: python manage.py migrate api && python manage.py migrate admin"))