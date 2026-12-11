import React, { useCallback, useEffect, useState } from "react";
import { apiClient } from "../api/client";

interface Sale {
  id: number;
  order: number;
  order_number: string;
  buyer_name: string;
  buyer_email: string;
  shipping_address: string;
  payment_status: string;
  order_date: string;
  listing: number;
  listing_title: string;
  crop_name: string;
  unit: string;
  quantity: number | string;
  unit_price: number | string;
  subtotal: number | string;
  fulfillment_status: string;
}

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "ready",
  "dispatched",
  "delivered",
  "cancelled",
];

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  ready: "Ready for collection",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function MarketplaceSalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadSales = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/orders/marketplace-sales/");
      const data = response.data;

      setSales(Array.isArray(data) ? data : (data.results ?? []));
    } catch (err: any) {
      setError(
        err?.response?.data?.detail || "Unable to load your marketplace sales.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSales();
  }, [loadSales]);

  const updateStatus = async (sale: Sale, newStatus: string) => {
    try {
      setUpdatingId(sale.id);
      setError("");
      setSuccess("");

      await apiClient.patch("/orders/marketplace-sales/", {
        item_id: sale.id,
        fulfillment_status: newStatus,
      });

      setSuccess(`Order ${sale.order_number} has been updated.`);
      await loadSales();
    } catch (err: any) {
      setError(
        err?.response?.data?.error || "Unable to update this order item.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatMoney = (amount: number | string) =>
    `KSh ${Number(amount).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Farmer workspace
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Marketplace Sales
          </h1>
          <p className="mt-2 text-gray-600">
            View buyer purchases of your produce and manage fulfilment.
          </p>
        </div>

        <button
          onClick={() => void loadSales()}
          className="rounded-lg border bg-white px-4 py-2 text-sm font-semibold"
        >
          Refresh sales
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Items sold</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {sales.length}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Pending fulfilment</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {
              sales.filter((sale) =>
                [
                  "pending",
                  "confirmed",
                  "processing",
                  "ready",
                  "dispatched",
                ].includes(sale.fulfillment_status),
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Delivered items</p>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {
              sales.filter((sale) => sale.fulfillment_status === "delivered")
                .length
            }
          </p>
        </div>
      </div>

      {loading ? (
        <p className="py-10 text-center text-gray-500">Loading your sales...</p>
      ) : sales.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-white p-12 text-center">
          <h2 className="text-xl font-semibold text-gray-800">
            No marketplace sales yet
          </h2>
          <p className="mt-2 text-gray-500">
            When buyers purchase your listed produce, their orders will appear
            here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {sales.map((sale) => {
            const locked = ["delivered", "cancelled"].includes(
              sale.fulfillment_status,
            );

            return (
              <article
                key={sale.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Order {sale.order_number}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-gray-900">
                      {sale.listing_title}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {sale.crop_name} · {formatDate(sale.order_date)}
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-800">
                    {statusLabels[sale.fulfillment_status] ??
                      sale.fulfillment_status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-gray-500">Buyer</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {sale.buyer_name}
                    </p>
                    <p className="text-sm text-gray-500">{sale.buyer_email}</p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Quantity</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {sale.quantity} {sale.unit}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Unit price</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {formatMoney(sale.unit_price)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Item total</p>
                    <p className="mt-1 font-bold text-green-800">
                      {formatMoney(sale.subtotal)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-gray-50 p-4">
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Delivery / collection address
                  </p>
                  <p className="mt-1 text-sm text-gray-800">
                    {sale.shipping_address}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Payment status:{" "}
                    <span className="font-semibold capitalize">
                      {sale.payment_status}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label
                    htmlFor={`status-${sale.id}`}
                    className="text-sm font-semibold text-gray-700"
                  >
                    Update fulfilment
                  </label>

                  <select
                    id={`status-${sale.id}`}
                    value={sale.fulfillment_status}
                    disabled={locked || updatingId === sale.id}
                    onChange={(e) => void updateStatus(sale, e.target.value)}
                    className="rounded-lg border bg-white px-3 py-2 text-sm disabled:bg-gray-100"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {statusLabels[status]}
                      </option>
                    ))}
                  </select>

                  {updatingId === sale.id && (
                    <span className="text-sm text-gray-500">Updating...</span>
                  )}

                  {locked && (
                    <span className="text-xs text-gray-500">
                      This item is finalised.
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MarketplaceSalesPage;
