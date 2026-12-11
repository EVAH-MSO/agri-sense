
import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  MapPin,
  CloudSun,
  FileText,
  ShoppingBag,
  Landmark,
  ArrowRight,
  Wind,
  Droplets,
  Navigation,
  Sparkles,
  Activity,
  Store,
  AlertCircle,
  Sprout,
  CalendarDays,
  Thermometer,
  Leaf,
} from 'lucide-react';

import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ClayCard } from '../components/ClayCard';
import { ClayButton } from '../components/ClayButton';
import { SoilScoreGauge } from '../components/SoilScoreGauge';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [weatherSource, setWeatherSource] = useState('gps');
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
    name: string;
  } | null>(null);

  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isGpsLoading, setIsGpsLoading] = useState(true);

  // Fetch the farmer's registered parcels.
  const { data: landsData } = useQuery({
    queryKey: ['lands'],
    queryFn: async () => {
      const response = await apiClient.get('/farms/lands/');
      return response.data;
    },
  });

  const lands = Array.isArray(landsData)
    ? landsData
    : landsData?.results || [];

  const primaryLand = lands[0];
  const latestSoil = primaryLand?.latest_soil_data;

  // Request the browser's current location.
  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError('Location services are not supported by this browser.');
      setIsGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        let placeName = `GPS location (${lat.toFixed(2)}, ${lng.toFixed(2)})`;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            {
              headers: {
                'User-Agent': 'AgriSense/1.0',
              },
            }
          );

          if (response.ok) {
            const geoData = await response.json();
            const address = geoData.address || {};

            const place =
              address.city ||
              address.town ||
              address.village ||
              address.county ||
              address.state_district ||
              address.state;

            if (place) {
              placeName = `${place}, ${address.country || 'Kenya'}`;
            }
          }
        } catch (error) {
          console.warn('Reverse geocoding unavailable:', error);
        }

        setGpsLocation({ lat, lng, name: placeName });
        setIsGpsLoading(false);
      },
      (error) => {
        console.warn('GPS unavailable:', error.message);
        setGpsError('Location permission denied or unavailable.');
        setIsGpsLoading(false);
      },
      {
        timeout: 8000,
        enableHighAccuracy: false,
      }
    );
  }, []);

  // If GPS is unavailable, use the first registered parcel.
  // This effect runs when the parcel data arrives, avoiding stale data.
  useEffect(() => {
    if (gpsError && primaryLand && weatherSource === 'gps') {
      setWeatherSource(`land_${primaryLand.id}`);
    }
  }, [gpsError, primaryLand?.id]);

  // Determine the selected weather location.
  let targetLat: number | null = null;
  let targetLng: number | null = null;
  let activeLocationLabel = 'Detecting location...';

  if (weatherSource === 'gps') {
    if (gpsLocation) {
      targetLat = gpsLocation.lat;
      targetLng = gpsLocation.lng;
      activeLocationLabel = gpsLocation.name;
    } else if (primaryLand) {
      targetLat = primaryLand.latitude;
      targetLng = primaryLand.longitude;
      activeLocationLabel = `${primaryLand.name}, ${primaryLand.location_name}`;
    }
  } else if (weatherSource.startsWith('land_')) {
    const selectedId = Number(weatherSource.replace('land_', ''));

    const selectedLand = lands.find(
      (land: any) => land.id === selectedId
    );

    if (selectedLand) {
      targetLat = selectedLand.latitude;
      targetLng = selectedLand.longitude;
      activeLocationLabel = `${selectedLand.name}, ${selectedLand.location_name}`;
    }
  }

  // Fetch weather for the selected coordinates.
  const {
    data: weather,
    isLoading: isWeatherLoading,
    isError: isWeatherError,
  } = useQuery({
    queryKey: ['weather', targetLat, targetLng],
    queryFn: async () => {
      if (targetLat === null || targetLng === null) {
        return null;
      }

      const response = await apiClient.get(
        `/weather/?lat=${targetLat}&lng=${targetLng}`
      );

      return response.data;
    },
    enabled: targetLat !== null && targetLng !== null,
  });

  const displayName =
    user?.first_name ||
    user?.username ||
    'Farmer';

  const roleName = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'Farmer';

  const soilScore = Number(latestSoil?.health_score ?? 0);

  const soilStatus =
    soilScore >= 75
      ? 'Healthy'
      : soilScore >= 50
        ? 'Moderate'
        : 'Needs attention';

  const quickLinks = [
    {
      title: 'Crop Advisor',
      description: 'Get crop recommendations for your farm.',
      path: '/quick-recommendation',
      icon: Sparkles,
      iconClass: 'bg-emerald-100 text-emerald-700',
    },
    {
      title: 'Plant Health',
      description: 'Identify possible crop diseases.',
      path: '/disease-detection',
      icon: Activity,
      iconClass: 'bg-rose-100 text-rose-700',
    },
    {
      title: 'Produce Marketplace',
      description: 'Connect with produce buyers.',
      path: '/marketplace',
      icon: Store,
      iconClass: 'bg-amber-100 text-amber-700',
    },
    {
      title: 'My Farm Parcels',
      description: 'Manage your registered land.',
      path: '/farms',
      icon: MapPin,
      iconClass: 'bg-sky-100 text-sky-700',
    },
    {
      title: 'Agri Supplies',
      description: 'Explore seeds and farm inputs.',
      path: '/store',
      icon: ShoppingBag,
      iconClass: 'bg-violet-100 text-violet-700',
    },
    {
      title: 'Agriculture Resources',
      description: 'Explore agricultural institutions and programmes.',
      path: '/schemes',
      icon: Landmark,
      iconClass: 'bg-teal-100 text-teal-700',
    },
  ];

  return (
    <div className="space-y-8 pb-12">

      {/* WELCOME HEADER */}
      <section className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#27834A]">
            AGRISENSE KENYA
          </p>

          <h1 className="mt-1 text-2xl md:text-3xl font-extrabold tracking-tight text-[#174D35]">
            Welcome back, {displayName}
          </h1>

          <p className="mt-1 text-sm text-[#718078]">
            Your farm information, weather updates and agricultural tools in one place.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#DCE9DF] bg-white px-4 py-2 text-xs font-bold text-[#174D35]">
          <Sprout className="h-4 w-4 text-[#27834A]" />
          {roleName}
        </div>
      </section>

      {/* KENYAN FARM HERO */}
      <section className="relative min-h-[350px] overflow-hidden rounded-[24px] bg-[#174D35] shadow-lg md:min-h-[390px]">
        <img
          src="https://www.viagroforestry.org/app/uploads/2022/11/millicentnyaluo_kisumu_kenya_april_2017-2-1000x668.jpg"
          alt="Smallholder farmer working in a maize field in Kenya"
          className="absolute inset-0 h-full w-full object-cover object-center"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#102F21]/95 via-[#174D35]/75 to-[#174D35]/20" />

        <div className="relative z-10 flex min-h-[350px] max-w-3xl flex-col justify-center px-6 py-12 md:min-h-[390px] md:px-12">
          <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            <Leaf className="h-4 w-4 text-[#C5E6A6]" />
            Smart farming starts here
          </div>

          <h2 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
            Grow smarter.
            <br />
            Farm better.
            <br />
            <span className="text-[#C5E6A6]">Earn more.</span>
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 md:text-base">
            Make informed farming decisions with soil insights, local weather
            information, crop recommendations and access to agricultural markets.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/farms">
              <ClayButton
                className="!border-0 !bg-[#27834A] !px-5 !py-3 !text-white hover:!bg-[#1E6B3B]"
                icon={<MapPin className="h-4 w-4" />}
              >
                Manage My Farm
              </ClayButton>
            </Link>

            <Link to="/quick-recommendation">
              <ClayButton
                variant="outline"
                className="!border-white/40 !bg-white/10 !px-5 !py-3 !text-white hover:!bg-white/20"
                icon={<Sparkles className="h-4 w-4" />}
              >
                Get Crop Advice
              </ClayButton>
            </Link>
          </div>
        </div>

        <div className="absolute bottom-5 right-6 hidden items-center gap-2 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-xs font-medium text-white backdrop-blur-md md:flex">
          <MapPin className="h-4 w-4" />
          Built for Kenyan agriculture
        </div>
      </section>

      {/* WEATHER AND SOIL */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">

        {/* WEATHER */}
        <ClayCard className="flex h-full flex-col justify-between p-5 md:col-span-2 md:p-7">
          <div>
            <div className="mb-5 flex flex-col justify-between gap-4 border-b border-[#E2EAE3] pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E7F0FA] text-[#3985C8]">
                  <CloudSun className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-[#25332C]">
                    Farm Weather
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#3985C8]">
                    <Navigation className="h-3.5 w-3.5" />
                    {activeLocationLabel}
                  </p>
                </div>
              </div>

              <div className="sm:max-w-[260px]">
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#718078]">
                  Select weather location
                </label>

                <select
                  className="clay-input text-xs font-semibold"
                  value={weatherSource}
                  onChange={(event) => setWeatherSource(event.target.value)}
                >
                  <option value="gps">My Current Location</option>

                  {lands.map((land: any) => (
                    <option key={land.id} value={`land_${land.id}`}>
                      {land.name} - {land.location_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {targetLat === null || targetLng === null ? (
              <div className="rounded-2xl border border-[#E2EAE3] bg-[#F8FAF7] p-8 text-center">
                <AlertCircle className="mx-auto mb-3 h-8 w-8 text-[#B78324]" />
                <h4 className="font-bold text-[#25332C]">
                  No location available
                </h4>
                <p className="mt-1 text-xs text-[#718078]">
                  Allow location access or register a farm parcel to view weather information.
                </p>
              </div>
            ) : isGpsLoading && weatherSource === 'gps' && !gpsLocation ? (
              <div className="py-12 text-center">
                <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#DCE9DF] border-t-[#27834A]" />
                <p className="text-xs font-semibold text-[#718078]">
                  Detecting your location...
                </p>
              </div>
            ) : isWeatherLoading ? (
              <div className="py-12 text-center text-xs font-semibold text-[#718078]">
                Loading weather information...
              </div>
            ) : isWeatherError ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
                <AlertCircle className="mx-auto mb-2 h-7 w-7 text-red-500" />
                <p className="text-sm font-bold text-red-700">
                  Weather information could not be loaded.
                </p>
                <p className="mt-1 text-xs text-red-600">
                  Please try selecting the location again later.
                </p>
              </div>
            ) : weather ? (
              <div className="space-y-6">

                {/* CURRENT WEATHER */}
                <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-[#DCE9F5] bg-[#F3F8FC] p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#3985C8] shadow-sm">
                      <Thermometer className="h-8 w-8" />
                    </div>

                    <div>
                      <p className="text-3xl font-extrabold tracking-tight text-[#25332C]">
                        {weather.current?.temperature != null
                          ? `${Number(weather.current.temperature).toFixed(1)}°C`
                          : '--'}
                      </p>
                      <p className="text-xs font-medium text-[#718078]">
                        Current temperature
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-5">
                    <div>
                      <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#3985C8]">
                        <Droplets className="h-4 w-4" />
                        Humidity
                      </p>
                      <p className="text-lg font-extrabold text-[#25332C]">
                        {weather.current?.humidity ?? '--'}%
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#718078]">
                        <Wind className="h-4 w-4" />
                        Wind
                      </p>
                      <p className="text-lg font-extrabold text-[#25332C]">
                        {weather.current?.wind_speed ?? '--'} km/h
                      </p>
                    </div>
                  </div>
                </div>

                {/* WEATHER ALERT */}
                {weather.alerts?.summary?.length > 0 && (
                  <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div>
                      <p className="text-xs font-extrabold text-amber-900">
                        Weather advisory
                      </p>
                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        {weather.alerts.summary[0]}
                      </p>
                    </div>
                  </div>
                )}

                {/* FIVE DAY FORECAST */}
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-[#27834A]" />
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#718078]">
                      Five-day forecast
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {weather.daily?.temperature_2m_max
                      ?.slice(0, 5)
                      .map((maxTemp: number, index: number) => (
                        <div
                          key={index}
                          className={`rounded-xl border p-3 text-center ${
                            index === 0
                              ? 'border-[#27834A] bg-[#E5F3E9]'
                              : 'border-[#E2EAE3] bg-[#F8FAF7]'
                          }`}
                        >
                          <p className="text-[10px] font-bold uppercase text-[#718078]">
                            {index === 0 ? 'Today' : `Day ${index + 1}`}
                          </p>

                          <p className="mt-2 text-lg font-extrabold text-[#25332C]">
                            {Number(maxTemp).toFixed(0)}°C
                          </p>

                          <p className="mt-1 text-[10px] font-semibold text-[#3985C8]">
                            Min {weather.daily?.temperature_2m_min?.[index] != null
                              ? `${Number(weather.daily.temperature_2m_min[index]).toFixed(0)}°`
                              : '--'}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center text-xs text-[#718078]">
                Weather information is currently unavailable.
              </div>
            )}
          </div>

          {gpsError && (
            <p className="mt-4 text-[11px] text-[#718078]">
              GPS unavailable. You can still select one of your registered farm parcels.
            </p>
          )}
        </ClayCard>

        {/* SOIL HEALTH */}
        <ClayCard className="flex h-full flex-col justify-between p-5 md:p-7">
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-[#E2EAE3] pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#25332C]">
                  Soil Health
                </h3>
                <p className="mt-0.5 text-xs text-[#718078]">
                  Latest soil assessment
                </p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F3E9] text-[#27834A]">
                <Sprout className="h-5 w-5" />
              </div>
            </div>

            {latestSoil ? (
              <div className="space-y-4 text-center">
                <SoilScoreGauge
                  score={soilScore}
                  statusText={soilStatus}
                />

                <div className="space-y-3 rounded-xl border border-[#E2EAE3] bg-[#F8FAF7] p-4 text-left text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#718078]">Lab reference</span>
                    <span className="font-bold text-[#25332C]">
                      {latestSoil.lab_reference || 'Not available'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#718078]">Soil pH</span>
                    <span className="font-bold text-[#25332C]">
                      {latestSoil.ph ?? 'Not available'}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#718078]">Sample date</span>
                    <span className="font-bold text-[#25332C]">
                      {latestSoil.sample_date || 'Not available'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center">
                <Leaf className="mx-auto mb-3 h-9 w-9 text-[#9BB6A1]" />
                <p className="text-sm font-bold text-[#25332C]">
                  No soil records yet
                </p>
                <p className="mt-1 text-xs text-[#718078]">
                  Add a soil assessment to monitor your farm's soil health.
                </p>
              </div>
            )}
          </div>

          {latestSoil && (
            <Link
              to={`/recommendations/${latestSoil.id}`}
              className="mt-5 block"
            >
              <ClayButton
                variant="secondary"
                className="w-full !bg-[#174D35] !py-3 !text-white hover:!bg-[#103D29]"
                icon={<ArrowRight className="h-4 w-4" />}
              >
                View AI Recommendations
              </ClayButton>
            </Link>
          )}
        </ClayCard>
      </section>

      {/* QUICK ACCESS */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#27834A]">
              Your farming tools
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#174D35]">
              Explore AgriSense
            </h2>
            <p className="mt-1 text-xs text-[#718078]">
              Access the services and tools available on your platform.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group block"
              >
                <ClayCard
                  hoverable
                  className="flex h-full items-center justify-between gap-4 p-5 transition-all duration-200 group-hover:border-[#B8D1BE]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.iconClass}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-extrabold text-[#25332C]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#718078]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="h-5 w-5 shrink-0 text-[#9AA79F] transition-all group-hover:translate-x-1 group-hover:text-[#27834A]" />
                </ClayCard>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FARM SUMMARY */}
      <section className="rounded-2xl border border-[#DCE9DF] bg-[#EAF4EC] p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#27834A]">
              <MapPin className="h-5 w-5" />
            </div>

            <div>
              <h3 className="font-extrabold text-[#174D35]">
                Your registered farms
              </h3>
              <p className="mt-1 text-xs text-[#55715E]">
                You currently have {lands.length} registered farm parcel{lands.length === 1 ? '' : 's'}.
              </p>
            </div>
          </div>

          <Link to="/farms">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#174D35] hover:text-[#27834A]">
              View my farms
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
};
