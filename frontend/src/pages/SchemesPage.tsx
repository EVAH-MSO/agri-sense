import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Sprout,
  ExternalLink,
  Phone,
  MapPin,
  X,
  RefreshCw,
  BookOpen,
  CloudSun,
  Headset,
  BadgeCheck,
  Filter,
} from "lucide-react";
import { apiClient } from "../api/client";

interface Scheme {
  id: number;
  title: string;
  scheme_type: "portal" | "helpline" | "subsidy" | "advisory" | string;
  description: string;
  link?: string | null;
  contact_number?: string | null;
  min_land_acreage?: number | string | null;
  max_land_acreage?: number | string | null;
  target_state?: string | null;
  crop_category?: string | null;
}

const COUNTIES = [
  "All",
  "Baringo",
  "Bomet",
  "Bungoma",
  "Busia",
  "Elgeyo-Marakwet",
  "Embu",
  "Garissa",
  "Homa Bay",
  "Isiolo",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kirinyaga",
  "Kisii",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Laikipia",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Migori",
  "Mombasa",
  "Murang'a",
  "Nairobi",
  "Nakuru",
  "Nandi",
  "Narok",
  "Nyamira",
  "Nyandarua",
  "Nyeri",
  "Samburu",
  "Siaya",
  "Taita-Taveta",
  "Tana River",
  "Tharaka-Nithi",
  "Trans Nzoia",
  "Turkana",
  "Uasin Gishu",
  "Vihiga",
  "Wajir",
  "West Pokot",
];

const TYPE_OPTIONS = [
  { value: "all", label: "All categories" },
  { value: "portal", label: "Government portals" },
  { value: "subsidy", label: "Subsidies and insurance" },
  { value: "advisory", label: "Agricultural advisory" },
  { value: "helpline", label: "Helplines and support" },
];

const TYPE_DETAILS: Record<
  string,
  { label: string; icon: React.ReactNode; color: string }
> = {
  portal: {
    label: "Government portal",
    icon: <ExternalLink size={17} />,
    color: "bg-blue-50 text-blue-700",
  },
  subsidy: {
    label: "Subsidy and insurance",
    icon: <BadgeCheck size={17} />,
    color: "bg-emerald-50 text-emerald-700",
  },
  advisory: {
    label: "Agricultural advisory",
    icon: <CloudSun size={17} />,
    color: "bg-amber-50 text-amber-700",
  },
  helpline: {
    label: "Helpline and support",
    icon: <Headset size={17} />,
    color: "bg-violet-50 text-violet-700",
  },
};

function getSchemeType(type: string) {
  return (
    TYPE_DETAILS[type] || {
      label: type || "Agricultural resource",
      icon: <BookOpen size={17} />,
      color: "bg-gray-100 text-gray-700",
    }
  );
}

function formatAcreage(value?: number | string | null) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return Number(value);
}

export const SchemesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [stateFilter, setStateFilter] = useState("All");
  const [acreageFilter, setAcreageFilter] = useState("");
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  const {
    data: schemes = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<Scheme[]>({
    queryKey: ["schemes"],
    queryFn: async () => {
      const response = await apiClient.get("/schemes/");
      const payload = response.data;

      // Supports both standard Django REST responses and paginated responses.
      if (Array.isArray(payload)) {
        return payload;
      }

      if (Array.isArray(payload?.results)) {
        return payload.results;
      }

      throw new Error(
        "The schemes API returned an unexpected response format.",
      );
    },
    staleTime: 60 * 1000,
  });

  const filteredSchemes = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return schemes.filter((scheme) => {
      const matchesSearch =
        !search ||
        scheme.title?.toLowerCase().includes(search) ||
        scheme.description?.toLowerCase().includes(search) ||
        scheme.crop_category?.toLowerCase().includes(search);

      const matchesType =
        selectedType === "all" || scheme.scheme_type === selectedType;

      const targetCounty = (scheme.target_state || "All").toLowerCase();
      const selectedCounty = stateFilter.toLowerCase();

      const matchesCounty =
        selectedCounty === "all" ||
        targetCounty === "all" ||
        targetCounty === selectedCounty;

      const acreage = acreageFilter ? Number(acreageFilter) : null;
      const minimum = formatAcreage(scheme.min_land_acreage);
      const maximum = formatAcreage(scheme.max_land_acreage);

      const matchesAcreage =
        acreage === null ||
        (!Number.isNaN(acreage) &&
          (minimum === null || acreage >= minimum) &&
          (maximum === null || acreage <= maximum));

      return matchesSearch && matchesType && matchesCounty && matchesAcreage;
    });
  }, [schemes, searchTerm, selectedType, stateFilter, acreageFilter]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedType("all");
    setStateFilter("All");
    setAcreageFilter("");
  };

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#174D35] to-[#27834A] p-6 text-white shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-green-100">
              <Sprout size={18} />
              Farmer support centre
            </div>

            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Agricultural Schemes & Resources
            </h1>

            <p className="mt-3 text-sm leading-6 text-green-50 md:text-base">
              Discover Kenyan agricultural programmes, government services,
              subsidies, insurance opportunities and expert farming support.
            </p>
          </div>

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <BookOpen size={42} strokeWidth={1.5} />
          </div>
        </div>
      </section>

      {/* SUMMARY */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Available resources</p>
              <p className="mt-1 text-3xl font-bold text-[#174D35]">
                {isLoading ? "..." : schemes.length}
              </p>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-[#27834A]">
              <BookOpen size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Matching your filters</p>
              <p className="mt-1 text-3xl font-bold text-[#174D35]">
                {isLoading ? "..." : filteredSchemes.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Filter size={24} />
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTERS */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={19} className="text-[#27834A]" />
          <h2 className="font-semibold text-gray-800">
            Find agricultural resources
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search resources..."
              className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#27834A] focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#27834A] focus:ring-2 focus:ring-green-100"
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            value={stateFilter}
            onChange={(event) => setStateFilter(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#27834A] focus:ring-2 focus:ring-green-100"
          >
            {COUNTIES.map((county) => (
              <option key={county} value={county}>
                {county === "All" ? "All Counties" : county}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            step="0.1"
            value={acreageFilter}
            onChange={(event) => setAcreageFilter(event.target.value)}
            placeholder="Farm size (acres)"
            className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm outline-none focus:border-[#27834A] focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-500">
            Showing {filteredSchemes.length} of {schemes.length} resources
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-[#27834A] hover:underline"
          >
            Clear filters
          </button>
        </div>
      </section>

      {/* LOADING */}
      {isLoading && (
        <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-[#27834A]" />
          <p className="mt-4 text-sm text-gray-600">
            Loading agricultural resources...
          </p>
        </div>
      )}

      {/* ERROR */}
      {isError && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h3 className="font-semibold text-red-800">
            Unable to load agricultural resources
          </h3>
          <p className="mt-2 text-sm text-red-700">
            {error instanceof Error
              ? error.message
              : "An unexpected error occurred while retrieving resources."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </section>
      )}

      {/* RESOURCE CARDS */}
      {!isLoading && !isError && (
        <>
          {filteredSchemes.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                <Search size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-gray-800">
                No matching resources found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-[#27834A] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredSchemes.map((scheme) => {
                const type = getSchemeType(scheme.scheme_type);

                return (
                  <article
                    key={scheme.id}
                    className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-green-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${type.color}`}
                      >
                        {type.icon}
                        {type.label}
                      </span>

                      <span className="text-xs text-gray-400">
                        #{scheme.id}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold leading-snug text-gray-900">
                      {scheme.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-gray-600">
                      {scheme.description}
                    </p>

                    <div className="mt-5 space-y-2 border-t border-gray-100 pt-4">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <MapPin size={15} className="shrink-0" />
                        <span>
                          {scheme.target_state &&
                          scheme.target_state.toLowerCase() !== "all"
                            ? scheme.target_state
                            : "Available nationally"}
                        </span>
                      </div>

                      {scheme.crop_category &&
                        scheme.crop_category !== "All" && (
                          <p className="text-xs text-gray-500">
                            Crop category: {scheme.crop_category}
                          </p>
                        )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedScheme(scheme)}
                      className="mt-5 w-full rounded-lg bg-[#174D35] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#27834A]"
                    >
                      View details
                    </button>
                  </article>
                );
              })}
            </section>
          )}
        </>
      )}

      {/* DETAIL MODAL */}
      {selectedScheme && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedScheme(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scheme-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-6">
              <div>
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    getSchemeType(selectedScheme.scheme_type).color
                  }`}
                >
                  {getSchemeType(selectedScheme.scheme_type).icon}
                  {getSchemeType(selectedScheme.scheme_type).label}
                </span>

                <h2
                  id="scheme-modal-title"
                  className="mt-4 text-xl font-bold text-gray-900"
                >
                  {selectedScheme.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedScheme(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-800">
                  About this resource
                </h3>
                <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                  {selectedScheme.description ||
                    "No additional description is available."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">County coverage</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {selectedScheme.target_state || "National"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Crop category</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {selectedScheme.crop_category || "All crops"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Minimum farm size</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {selectedScheme.min_land_acreage ?? "Not specified"} acres
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Maximum farm size</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {selectedScheme.max_land_acreage ?? "Not specified"} acres
                  </p>
                </div>
              </div>

              {selectedScheme.contact_number && (
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                  <Phone size={19} className="text-[#27834A]" />
                  <div>
                    <p className="text-xs text-gray-500">Contact number</p>
                    <a
                      href={`tel:${selectedScheme.contact_number}`}
                      className="text-sm font-semibold text-[#174D35] hover:underline"
                    >
                      {selectedScheme.contact_number}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                {selectedScheme.link && (
                  <a
                    href={selectedScheme.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#174D35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#27834A]"
                  >
                    Visit official resource
                    <ExternalLink size={16} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedScheme(null)}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isFetching && !isLoading && (
        <p className="text-center text-xs text-gray-400">
          Updating resources...
        </p>
      )}
    </div>
  );
};

export default SchemesPage;
