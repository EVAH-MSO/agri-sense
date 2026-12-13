import React from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ClipboardList,
  ArrowUpRight,
  Boxes,
} from "lucide-react";

const sections = [
  {
    title: "Manage Agri Store inventory",
    description: "Add products, update prices and stock, and monitor low-stock items.",
    path: "/manager/inventory",
    icon: Package,
  },
  {
    title: "Manage farmer store orders",
    description: "Review farmer purchases and update their order statuses.",
    path: "/manager/orders",
    icon: ClipboardList,
  },
];

export default function ManagerDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
          AgriSense management
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Manager Dashboard
        </h1>
        <p className="mt-2 text-slate-600">
          Manage the Agri Store products, stock, and farmer purchases.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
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

      <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
        <div className="flex items-center gap-3">
          <Boxes className="text-green-800" />
          <p className="font-medium text-green-950">
            Manager access is separate from farmer produce marketplace sales.
          </p>
        </div>
      </div>
    </div>
  );
}
