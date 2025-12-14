from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    GuildViewSet,
    PlayerViewSet,
    NewsViewSet,
    ProfileViewSet,
    NewsListView,
    latest_news,
    BlogPostViewSet,
    CommentViewSet,
    BlogReactionViewSet,
    register_user,
    EmailOrUsernameTokenObtainPairView,
    GuildLogUploadView,
    guild_graphs_view,
    profile_me,
)
from rest_framework_simplejwt.views import TokenRefreshView

router = DefaultRouter()
router.register(r'guilds', GuildViewSet, basename='guild')
router.register(r'players', PlayerViewSet, basename='player')
router.register(r'profiles', ProfileViewSet, basename='profile')
router.register(r'blog', BlogPostViewSet, basename='blog')
router.register(r'comments', CommentViewSet, basename='comment')    
router.register(r'reactions', BlogReactionViewSet, basename='reaction') 

urlpatterns = [
    path("profiles/me/", profile_me, name="profile-me"),
    path("", include(router.urls)),

    path("auth/register/", register_user, name="register"),
    path("auth/token/", EmailOrUsernameTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    

    path("news/", NewsListView.as_view(), name="news-list"),
    path("news/latest/", latest_news, name="news-latest"),

    path("guild-logs/upload/", GuildLogUploadView.as_view(), name="guild-log-upload"),
    path("guilds/<int:guild_id>/graphs/", guild_graphs_view, name="guild-graphs"),
]