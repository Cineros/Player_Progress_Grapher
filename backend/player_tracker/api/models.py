from django.conf import settings
from django.db import models
from django.contrib.auth.models import AbstractUser

# ------------------ User ------------------
class User(AbstractUser):
    display_name = models.CharField(max_length=150, blank=True)
    def __str__(self):
        return self.display_name or self.username

# ------------------ Profile ------------------
class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    avatar_url = models.URLField(blank=True)
    bio = models.TextField(blank=True)
    wow_realm = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return f"Profile({self.user})"

# ------------------ Player ------------------
class Player(models.Model):
    CLAIM_PENDING = 'pending'
    CLAIM_APPROVED = 'approved'
    CLAIM_REJECTED = 'rejected'
    CLAIM_STATUS_CHOICES = [
        (CLAIM_PENDING, 'Pending'),
        (CLAIM_APPROVED, 'Approved'),
        (CLAIM_REJECTED, 'Rejected')
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='players')
    external_player_id = models.CharField(max_length=200, blank=True, null=True)
    character_name = models.CharField(max_length=200)
    server = models.CharField(max_length=200, blank=True)

    character_class = models.CharField(max_length=50, blank=True)
    character_ave_raid_parse = models.DecimalField(max_digits=5, decimal_places=1, null=True, blank=True)

    claim_status = models.CharField(max_length=20, choices=CLAIM_STATUS_CHOICES, default=CLAIM_PENDING)
    claimed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('external_player_id', 'character_name')

    def __str__(self):
        return f"{self.character_name} ({self.server})"

# ------------------ News ------------------
class News(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='news'
    )
    title = models.CharField(max_length=255)
    body = models.TextField()
    source_url = models.URLField(blank=True)  # 👈 NEW FIELD
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_draft = models.BooleanField(default=True)

    def publish(self):
        from django.utils import timezone
        self.published_at = timezone.now()
        self.is_draft = False
        self.save()

    def __str__(self):
        return self.title
# ------------------ Blog ------------------
class BlogPost(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="blog_posts")
    title = models.CharField(max_length=200)
    content = models.TextField()
    date_created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date_created']

    def __str__(self):
        return self.title

class BlogReaction(models.Model):
    LIKE = 1
    DISLIKE = -1
    REACTION_CHOICES = ((LIKE, "Like"), (DISLIKE, "Dislike"))

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name="reactions")
    reaction = models.SmallIntegerField(choices=REACTION_CHOICES)

    class Meta:
        unique_together = ('user', 'post')

class Comment(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="comments")
    post = models.ForeignKey(BlogPost, on_delete=models.CASCADE, related_name="comments")
    content = models.TextField()
    date_created = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date_created']

    def __str__(self):
        return f"Comment by {self.author} on {self.post}"

# ------------------ Guild ------------------
class Guild(models.Model):
    FACTIONS = [('Alliance','Alliance'),('Horde','Horde')]
    name = models.CharField(max_length=200, unique=True)
    description = models.TextField(blank=True)
    guild_master = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='owned_guilds')
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='guilds', blank=True)
    realm = models.CharField(max_length=100, blank=True)
    faction = models.CharField(max_length=10, choices=FACTIONS, blank=True)
    level = models.PositiveIntegerField(default=1)
    raid_progression = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.guild_master and not self.members.filter(pk=self.guild_master.pk).exists():
            self.members.add(self.guild_master)

    def __str__(self):
        return self.name

class GuildLogFile(models.Model):
    DAMAGE = "damage"
    HEALING = "healing"
    KIND_CHOICES = (
        (DAMAGE, "Damage"),
        (HEALING, "Healing"),
    )

    guild = models.ForeignKey("api.Guild", on_delete=models.CASCADE, related_name="log_files")
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    kind = models.CharField(max_length=10, choices=KIND_CHOICES)
    file = models.FileField(upload_to="guild_logs/")
    original_name = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.guild} - {self.kind} - {self.original_name or self.file.name}"
