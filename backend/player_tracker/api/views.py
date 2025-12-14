from rest_framework import viewsets, status, permissions, generics
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAuthenticatedOrReadOnly
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.core.cache import cache
from django.contrib.auth import get_user_model
from django.conf import settings
from pathlib import Path

from .models import User, Profile, Guild, Player, News, BlogPost, BlogReaction, Comment, GuildLogFile
from .serializers import (
    GuildSerializer, GuildCreateSerializer, PlayerSerializer,
    PlayerClaimSerializer, NewsSerializer, ProfileSerializer,
    BlogPostSerializer, BlogReactionSerializer, CommentSerializer,
    GuildLogFileSerializer, RegisterSerializer, UserSerializer,
)
from .guild_graphs_from_uploads import build_chartjs_from_uploads, GuildLogFile
from .permissions import IsGuildMasterOrReadOnly

User = get_user_model()

# Guild ViewSet
class GuildViewSet(viewsets.ModelViewSet):
    queryset = Guild.objects.all().order_by('-created_at')
    permission_classes = [IsAuthenticatedOrReadOnly, IsGuildMasterOrReadOnly]

    def get_serializer_class(self):
        if self.action in ('create',):
            return GuildCreateSerializer
        return GuildSerializer

    def perform_create(self, serializer):
        guild = serializer.save(guild_master=self.request.user)
        guild.members.add(self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def join(self, request, pk=None):
        guild = self.get_object()
        if request.user in guild.members.all():
            return Response({'detail': 'Already a member.'}, status=200)
        guild.members.add(request.user)
        return Response({'status': 'joined'}, status=201)


    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def leave(self, request, pk=None):
        guild = self.get_object()
        if guild.guild_master_id == request.user.id:
            return Response(
                {'detail': 'Guild master cannot leave the guild. Transfer leadership first.'},
                status=400,
            )
        if request.user not in guild.members.all():
            return Response({'detail': 'You are not a member of this guild.'}, status=400)
        guild.members.remove(request.user)
        return Response({'status': 'left'}, status=200)

# Player ViewSet
class PlayerViewSet(viewsets.ModelViewSet):
    queryset = Player.objects.all().order_by('-created_at')
    serializer_class = PlayerSerializer
    permission_classes = [AllowAny]  # list/view public; claim endpoint requires auth

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def claim(self, request):
        # user claims a player by character_name + server
        serializer = PlayerClaimSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        name = serializer.validated_data['character_name']
        server = serializer.validated_data.get('server','')
        # Try to find player entry by character+server (if present)
        player = Player.objects.filter(character_name__iexact=name, server__iexact=server).first()
        if not player:
            # create a new pending claimed player
            player = Player.objects.create(
                character_name=name,
                server=server,
                user=request.user,
                claim_status=Player.CLAIM_PENDING,
                claimed_at=timezone.now()
            )
            status_code = status.HTTP_201_CREATED
        else:
            # if exists and not claimed, attach claim
            if player.user and player.user != request.user:
                return Response({'detail': 'This player is already claimed by another user.'}, status=400)
            player.user = request.user
            player.claim_status = Player.CLAIM_PENDING
            player.claimed_at = timezone.now()
            player.save()
            status_code = status.HTTP_200_OK
        return Response(PlayerSerializer(player).data, status=status_code)

# News ViewSet
class NewsViewSet(viewsets.ModelViewSet):
    queryset = News.objects.all().order_by('-published_at')
    serializer_class = NewsSerializer

    def get_permissions(self):
        if self.action in ('list','retrieve'):
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

# Profile API
class ProfileViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Profile.objects.select_related('user').all().order_by('-created_at')
    serializer_class = ProfileSerializer
    permission_classes = [AllowAny]

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def claim(self, request, pk=None):
        """
        Claim the specific player identified by pk.
        This mirrors your list-level claim but operates on an existing Player object.
        """
        player = self.get_object()
        if player.user and player.user != request.user:
            return Response({'detail': 'This player is already claimed by another user.'}, status=400)
        player.user = request.user
        player.claim_status = Player.CLAIM_PENDING
        player.claimed_at = timezone.now()
        player.save()
        return Response(PlayerSerializer(player).data)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def retrieve_me(self, request):
        """
        Return the current user's profile (or basic user info if profile doesn't exist).
        Endpoint: GET /api/profiles/me/
        """
        profile = getattr(request.user, 'profile', None)
        if profile:
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
        # fallback: return basic user info
        from .serializers import UserSerializer
        return Response(UserSerializer(request.user).data)



class IsOwnerOrReadOnly(permissions.BasePermission):
    """Only owners can edit or delete."""
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.author == request.user


class BlogPostViewSet(viewsets.ModelViewSet):
    queryset = BlogPost.objects.all()
    serializer_class = BlogPostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    parser_classes = [JSONParser, FormParser, MultiPartParser] 

    def perform_create(self, serializer):
        # Attach author = current user
        serializer.save(author=self.request.user)


class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class BlogReactionViewSet(viewsets.ModelViewSet):
    queryset = BlogReaction.objects.all()
    serializer_class = BlogReactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

CACHE_KEY = "latest_news_v1"
CACHE_TTL = 60 * 10  # 10 minutes

@api_view(["GET"])
def latest_news(request):
    cached = cache.get(CACHE_KEY)
    if cached is not None:
        return Response(cached)

    queryset = News.objects.all()
    if "author" in request.GET:
        queryset = queryset.filter(author__username__icontains=request.GET["author"])
    limit = min(int(request.GET.get("limit", 5)), 50)
    serializer = NewsSerializer(queryset[:limit], many=True)
    cache.set(CACHE_KEY, serializer.data, CACHE_TTL)
    return Response(serializer.data)


class NewsListView(generics.ListAPIView):
    queryset = News.objects.all().order_by('-published_at')
    serializer_class = NewsSerializer

@api_view(["GET"])
@permission_classes([AllowAny]) 
def guild_graphs_view(request, guild_id: int):
    """
    Returns Chart.js-ready DPS/HPS/iLvl/Damage graphs for the given guild,
    based entirely on uploaded CSVs.
    """
    guild = Guild.objects.get(id=guild_id)

    damage_ts = build_chartjs_from_uploads(guild, GuildLogFile.DAMAGE)
    healing_ts = build_chartjs_from_uploads(guild, GuildLogFile.HEALING)

    response = {
        "DPS": damage_ts.get("Main", {"labels": [], "datasets": []}),
        "HPS": healing_ts.get("Main", {"labels": [], "datasets": []}),
        "iLvl": damage_ts.get("Ilvl", {"labels": [], "datasets": []}),
        # for now reuse DPS for "Damage Done" can adjust later
        "Damage Done": damage_ts.get("Main", {"labels": [], "datasets": []}),
    }
    return Response(response)

@api_view(["POST"])
@permission_classes([AllowAny])
def register_user(request):
    """
    POST /api/auth/register/
    Body: { "username": "", "email": "", "password": "" }
    Returns: { user, access, refresh }
    """
    serializer = RegisterSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    user = serializer.save()

    refresh = RefreshToken.for_user(user)
    data = {
        "user": UserSerializer(user).data,
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }
    return Response(data, status=status.HTTP_201_CREATED)


class EmailOrUsernameTokenObtainPairView(TokenObtainPairView):
    """
    POST /api/auth/token/
    Body: { "login": "<username_or_email>", "password": "<password>" }
    Returns: { "refresh": "...", "access": "..." }
    """
    pass

class GuildLogUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = GuildLogFileSerializer(data=request.data)
        if serializer.is_valid():
            instance = serializer.save(
                uploaded_by=request.user,
                original_name=request.FILES["file"].name if "file" in request.FILES else "",
            )
            return Response(GuildLogFileSerializer(instance).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def profile_me(request):
    """
    GET /api/profiles/me/
    Return the current user's profile, or basic user info if no profile exists.
    """
    profile = getattr(request.user, "profile", None)
    if profile:
        serializer = ProfileSerializer(profile)
        return Response(serializer.data)

    # fallback: basic user info
    return Response(UserSerializer(request.user).data)