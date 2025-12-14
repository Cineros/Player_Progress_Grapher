from .models import User, Profile, Guild, Player, News, BlogPost, BlogReaction, Comment, GuildLogFile
from rest_framework import serializers
from django.contrib.auth import get_user_model


UserModel = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserModel
        fields = ('id','username','display_name','email')

class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Profile
        fields = ('user','avatar_url','bio','wow_realm','created_at','updated_at')

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class GuildSerializer(serializers.ModelSerializer):
    guild_master = UserSerializer(read_only=True)
    members = UserSerializer(many=True, read_only=True)

    class Meta:
        model = Guild
        fields = ['id', 'name', 'description', 'guild_master', 'members',
                  'realm', 'faction', 'level', 'raid_progression', 'created_at']
        read_only_fields = ['guild_master', 'members', 'created_at']

class GuildCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Guild
        fields = ('name', 'description', 'realm', 'faction')
        
class PlayerSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Player
        fields = ['id', 'external_player_id', 'character_name', 'server',
                  'character_class', 'character_ave_raid_parse',
                  'claim_status', 'user', 'created_at', 'claimed_at']

class UserFullProfileSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(read_only=True)
    guilds = GuildSerializer(many=True, read_only=True)
    players = PlayerSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'display_name', 'email', 'profile', 'guilds', 'players')
        read_only_fields = ('id', 'username', 'email')

class PlayerClaimSerializer(serializers.Serializer):
    character_name = serializers.CharField()
    server = serializers.CharField(required=False, allow_blank=True)

class NewsSerializer(serializers.ModelSerializer):
    class Meta:
        model = News
        fields = ('id', 'author', 'title', 'body', "source_url", 'published_at', 'created_at', 'is_draft')

class CommentSerializer(serializers.ModelSerializer):
    author_username = serializers.ReadOnlyField(source='author.username')

    class Meta:
        model = Comment
        fields = ['id', 'author', 'author_username', 'post', 'content', 'date_created']
        read_only_fields = ['author', 'date_created']

class BlogReactionSerializer(serializers.ModelSerializer):
    user_username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = BlogReaction
        fields = ['id', 'user', 'user_username', 'post', 'reaction']
        read_only_fields = ['user']

class BlogPostSerializer(serializers.ModelSerializer):
    author_username = serializers.ReadOnlyField(source='author.username')
    reactions = BlogReactionSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    likes = serializers.SerializerMethodField()
    dislikes = serializers.SerializerMethodField()

    class Meta:
        model = BlogPost
        fields = ['id', 'author', 'author_username', 'title', 'content', 
                  'date_created', 'likes', 'dislikes', 'reactions', 'comments']
        read_only_fields = ['author', 'date_created', 'reactions', 'comments', 'likes', 'dislikes']

    def get_likes(self, obj):
        return obj.reactions.filter(reaction=1).count()

    def get_dislikes(self, obj):
        return obj.reactions.filter(reaction=-1).count()

class GuildLogFileSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)

    class Meta:
        model = GuildLogFile
        fields = ["id", "guild", "uploaded_by", "kind", "file", "original_name", "created_at"]
        read_only_fields = ["uploaded_by", "original_name", "created_at"]