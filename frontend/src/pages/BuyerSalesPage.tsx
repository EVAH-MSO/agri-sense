import { useEffect, useState } from "react";
import api from "../api/client";

export default function BuyerSalesPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/orders/marketplace/sales/")
      .then((response) => {
        const data = response.data;
        setOrders(Array.isArray(data) ? data : data.results || []);
      })
      .catch(() => setError("Unable to load your marketplace sales."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="p-8">Loading sales...</main>;

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-slate-900">Marketplace Sales</h1>
        <p className="mt-2 text-slate-500">
          Orders placed by buyers for produce from your listings.
        </p>

        {error && <p className="mt-5 text-red-600">{error}</p>}

        {!error && orders.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center text-slate-500">
            No marketplace sales yet.
          </div>
        )}

        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Order {order.order_number || order.id}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Buyer: {order.buyer_name || "Marketplace buyer"}
                  </p>
                </div>
                <span className="h-fit rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-700">
                  {order.status || "Pending"}
                </span>
              </div>

              <div className="mt-4 divide-y">
                {(order.items || []).map((item: any) => (
                  <div key={item.id} className="flex justify-between gap-3 py-3 text-sm">
                    <span>{item.listing_title} · {item.quantity} {item.listing_unit}</span>
                    <strong>KES {Number(item.total_price || 0).toLocaleString()}</strong>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
