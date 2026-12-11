import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMarketplaceCart,
  saveMarketplaceCart,
  clearMarketplaceCart,
} from "../utils/marketplaceCart";

export default function MarketplaceCartPage() {
  const [items, setItems] = useState(getMarketplaceCart());

  useEffect(() => {
    saveMarketplaceCart(items);
  }, [items]);

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      setItems(current => current.filter(item => item.id !== id));
      return;
    }
    setItems(current =>
      current.map(item => item.id === id ? { ...item, quantity } : item)
    );
  };

  const total = items.reduce(
    (sum, item) => sum + Number(item.quantity) * Number(item.unit_price),
    0
  );

  const removeItem = (id: number) =>
    setItems(current => current.filter(item => item.id !== id));

  const emptyCart = () => {
    clearMarketplaceCart();
    setItems([]);
  };

  return (
    <main className="mx-auto max-w-5xl p-4 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marketplace Cart</h1>
          <p className="text-sm text-gray-500">Review produce before checkout.</p>
        </div>
        <Link to="/marketplace" className="text-sm font-semibold text-green-700">
          Continue shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <section className="rounded-xl border bg-white p-8 text-center">
          <h2 className="text-lg font-semibold">Your cart is empty</h2>
          <p className="my-2 text-gray-500">Browse produce listed by farmers.</p>
          <Link to="/marketplace" className="inline-block rounded-lg bg-green-700 px-5 py-3 text-white">
            Browse marketplace
          </Link>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="space-y-3">
            {items.map(item => (
              <article key={item.id} className="rounded-xl border bg-white p-4">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{item.title || item.crop_name}</h2>
                    <p className="text-sm text-gray-500">
                      Farmer: {item.seller_name || "Marketplace seller"}
                    </p>
                    <p className="text-sm text-gray-600">
                      KES {Number(item.unit_price).toLocaleString()} / {item.unit}
                    </p>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-sm text-red-600">
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <label className="text-sm">
                    Quantity
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={item.quantity}
                      onChange={e => updateQuantity(item.id, Number(e.target.value))}
                      className="ml-3 w-24 rounded-lg border p-2"
                    />
                  </label>
                  <strong>
                    KES {(Number(item.quantity) * Number(item.unit_price)).toLocaleString()}
                  </strong>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-xl border bg-white p-5">
            <h2 className="text-lg font-bold">Order summary</h2>
            <div className="my-4 flex justify-between">
              <span>Items ({items.length})</span>
              <strong>KES {total.toLocaleString()}</strong>
            </div>
            <div className="mb-5 flex justify-between border-t pt-4 text-lg font-bold">
              <span>Total</span>
              <span>KES {total.toLocaleString()}</span>
            </div>
            <Link
              to="/marketplace-checkout"
              className="block rounded-lg bg-green-700 px-4 py-3 text-center font-semibold text-white"
            >
              Proceed to checkout
            </Link>
            <button onClick={emptyCart} className="mt-3 w-full text-sm text-red-600">
              Clear cart
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
