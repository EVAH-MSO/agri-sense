import MarketplaceReceipt from "../components/MarketplaceReceipt";
import { useEffect, useState } from "react";
import { api } from "../api/client";

interface OrderItem {
  id: number;
  listing_title?: string;
  crop_name?: string;
  quantity: number | string;
  unit?: string;
  unit_price: number | string;
  subtotal?: number | string;
}

interface Order {
  id: number;
  status?: string;
  payment_status?: string;
  total_amount?: number | string;
  created_at?: string;
  items?: OrderItem[];
}

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/orders/marketplace/")
      .then(({ data }) => {
        setOrders(Array.isArray(data) ? data : data.results || []);
      })
      .catch(() => setError("Unable to load your marketplace orders."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="p-6">Loading your orders...</main>;

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-bold">My Marketplace Orders</h1>
        <p className="text-gray-500">Track produce purchased from farmers.</p>
      </header>

      {error && <p className="text-red-600">{error}</p>}

      {!error && orders.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="font-semibold">No marketplace orders yet</h2>
          <p className="mt-2 text-gray-500">
            Browse the marketplace to purchase produce from farmers.
          </p>
          <a className="mt-4 inline-block rounded-lg bg-green-700 px-5 py-3 text-white"
             href="/marketplace">
            Browse Marketplace
          </a>
        </div>
      )}

      {orders.map(order => (
        <section key={order.id} className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h2 className="font-semibold">Order #{order.id}</h2>
              <p className="text-sm text-gray-500">
                {order.created_at
                  ? new Date(order.created_at).toLocaleString()
                  : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{order.status || "Pending"}</p>
              <p className="text-sm text-gray-500">
                Payment: {order.payment_status || "Pending"}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {(order.items || []).map(item => (
              <div key={item.id} className="flex justify-between gap-4 border-t pt-3">
                <div>
                  <p className="font-medium">
                    {item.listing_title || item.crop_name || "Produce"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {item.quantity} {item.unit || ""}
                  </p>
                </div>
                <p className="font-medium">
                  KES {item.subtotal ?? item.unit_price}
                </p>
              </div>
            ))}
          </div>

          <MarketplaceReceipt order={order} />

          <div className="mt-4 border-t pt-3 text-right font-bold">
            Total: KES {order.total_amount ?? "—"}
          </div>
        </section>
      ))}
    </main>
  );
}
