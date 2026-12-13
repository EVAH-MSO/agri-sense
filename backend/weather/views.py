from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from farms.models import Land
from .services import get_parcel_weather
from accounts.permissions import IsAgricultureUser

class WeatherView(APIView):
    permission_classes = [IsAgricultureUser]

    def get(self, request):
        land_id = request.query_params.get('land_id')
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')

        if land_id:
            try:
                land = Land.objects.get(id=land_id, is_deleted=False)
                if request.user.role == "farmer" and land.owner_id != request.user.id:
                    return Response(
                        {"error": "You cannot access weather for another farmer's land."},
                        status=status.HTTP_403_FORBIDDEN
                    )
                lat = land.latitude
                lng = land.longitude
            except Land.DoesNotExist:
                return Response({'error': 'Land parcel not found'}, status=status.HTTP_404_NOT_FOUND)

        if not lat or not lng:
            # Kenya default coordinates
            lat = -0.0236
            lng = 37.9062

        weather_data = get_parcel_weather(float(lat), float(lng))
        return Response(weather_data)
