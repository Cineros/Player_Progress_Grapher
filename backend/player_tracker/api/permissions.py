from rest_framework import permissions

class IsGuildMasterOrReadOnly(permissions.BasePermission):
    """
    Allow safe methods for anyone.
    For write methods, the object must have an attribute pointing to the owner:
    - obj.user or obj.owner or obj.user_id or obj.owner_id
    """
    def _get_owner_id(self, obj):
        # handle both relation and *_id attributes
        for attr in ('user_id', 'owner_id'):
            if hasattr(obj, attr):
                return getattr(obj, attr)
        for attr in ('user', 'owner'):
            if hasattr(obj, attr):
                owner = getattr(obj, attr)
                if owner is not None:
                    return getattr(owner, 'id', None)
        return None

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        owner_id = self._get_owner_id(obj)
        return bool(request.user and owner_id == getattr(request.user, 'id', None))