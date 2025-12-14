from django.contrib import admin
from django.contrib.auth import get_user_model
from .models import Profile, Guild, Player, News

User = get_user_model()

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('username','email','display_name','is_staff')

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user','wow_realm','created_at')

@admin.register(Guild)
class GuildAdmin(admin.ModelAdmin):
    list_display = ('name','guild_master','created_at')
    filter_horizontal = ('members',)

@admin.register(Player)
class PlayerAdmin(admin.ModelAdmin):
    list_display = ('character_name','server','user','claim_status','created_at')
    list_filter = ('claim_status','server')

@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    list_display = ('title','author','is_draft','published_at','created_at')
    actions = ['publish_selected']

    def publish_selected(self, request, queryset):
        for n in queryset:
            n.publish()
    publish_selected.short_description = "Publish selected news"