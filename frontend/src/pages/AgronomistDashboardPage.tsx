import React from "react";
import { Link } from "react-router-dom";
import {
  Map,
  Sprout,
  Bug,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";

const sections = [
  {
    title: "Farm and soil records",
    description: "Review registered farms and their soil information.",
    path: "/farms",
    icon: Map,
  },
  {
    title: "Crop recommendations",
    description: "Access crop and soil-based agricultural recommendations.",
    path: "/quick-recommendation",
    icon: Sprout,
  },
  {
    title: "Disease detection",
    description: "Use the crop disease identification tools.",
    path: "/disease-detection",
    icon: Bug,
  },
  {
    title: "Agricultural schemes",
    description: "Review relevant agricultural programmes and support.",
    path: "/schemes",
    icon: BookOpen,
  },
];

export default function AgronomistDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
          Agricultural advisory
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Agronomist Dashboard
        </h1>
        <p className="mt-2 text-slate-600">
          Review farm information and support farmers with agricultural advice.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {sections.map(({ title, description, path, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="rounded-xl bg-green-50 p-3 text-green-800">
                <Icon size={25} />
              </div>
              <ArrowUpRight className="text-slate-400 transition group-hover:text-green-700" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-slate-900">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
