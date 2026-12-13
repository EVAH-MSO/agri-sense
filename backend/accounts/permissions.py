from rest_framework.permissions import BasePermission, SAFE_METHODS


def authenticated_user(request):
    user = getattr(request, "user", None)
    return bool(user and user.is_authenticated)


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        return authenticated_user(request) and (
            request.user.role == "admin" or request.user.is_superuser
        )


class IsManagerRole(BasePermission):
    def has_permission(self, request, view):
        return authenticated_user(request) and (
            request.user.role in ["admin", "manager"]
            or request.user.is_superuser
        )


class IsAgronomistRole(BasePermission):
    def has_permission(self, request, view):
        return authenticated_user(request) and (
            request.user.role in ["admin", "agronomist"]
            or request.user.is_superuser
        )


class IsFarmerRole(BasePermission):
    def has_permission(self, request, view):
        return authenticated_user(request) and request.user.role == "farmer"


class IsAgricultureUser(BasePermission):
    """
    Roles allowed to access agricultural farm/advisory information.
    Buyers and store managers are intentionally excluded.
    """
    def has_permission(self, request, view):
        return authenticated_user(request) and (
            request.user.role in ["admin", "agronomist", "farmer"]
            or request.user.is_superuser
        )


class IsFarmerOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return authenticated_user(request) and (
            request.user.role in ["admin", "farmer"]
            or request.user.is_superuser
        )
