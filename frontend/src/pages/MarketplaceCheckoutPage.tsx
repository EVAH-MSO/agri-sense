import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiClient } from "../api/client";

interface MarketplaceCartItem {
  id: number;
  title: string;
  crop_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  cart_quantity: number;
  seller_name?: string;
}

interface MarketplaceOrderPayload {
  items: {
    listing_id: number;
    quantity: number;
  }[];
  shipping_address: string;
}

const CART_STORAGE_KEY = "agrisense_marketplace_cart";

const readMarketplaceCart = (): MarketplaceCartItem[] => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item: any) => {
      return (
        Number.isFinite(Number(item?.id)) &&
        Number(item?.cart_quantity) > 0 &&
        Number(item?.price_per_unit) >= 0
      );
    });
  } catch {
    return [];
  }
};

const MarketplaceCheckoutPage: React.FC = () => {
  const navigate = useNavigate();

  const [cart] = useState<MarketplaceCartItem[]>(readMarketplaceCart);
  const [shippingAddress, setShippingAddress] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + Number(item.price_per_unit) * Number(item.cart_quantity),
        0,
      ),
    [cart],
  );

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (cart.length === 0) {
      setErrorMessage("Your marketplace cart is empty.");
      return;
    }

    if (!shippingAddress.trim()) {
      setErrorMessage("Enter your delivery or collection address.");
      return;
    }

    const items = cart.map((item) => ({
      listing_id: Number(item.id),
      quantity: Number(item.cart_quantity),
    }));

    if (
      items.some(
        (item) =>
          !Number.isFinite(item.listing_id) ||
          !Number.isFinite(item.quantity) ||
          item.quantity <= 0,
      )
    ) {
      setErrorMessage("Your cart contains an invalid item or quantity.");
      return;
    }

    const payload: MarketplaceOrderPayload = {
      items,
      shipping_address: shippingAddress.trim(),
    };

    try {
      setIsSubmitting(true);

      const response = await apiClient.post("/orders/marketplace/", payload);

      // Clear only the marketplace cart.
      localStorage.removeItem(CART_STORAGE_KEY);

      window.dispatchEvent(new Event("agrisense-cart-updated"));

      navigate("/orders", {
        replace: true,
        state: {
          marketplaceOrder: response.data,
          orderCreated: true,
        },
      });
    } catch (error: any) {
      const data = error.response?.data;

      if (typeof data === "string") {
        setErrorMessage(data);
      } else if (data?.detail) {
        setErrorMessage(String(data.detail));
      } else if (data?.items) {
        setErrorMessage(
          Array.isArray(data.items) ? data.items.join(" ") : String(data.items),
        );
      } else if (data && typeof data === "object") {
        setErrorMessage(Object.values(data).flat().map(String).join(" "));
      } else {
        setErrorMessage(
          "We could not place your order. Please check your connection and try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-8 text-center">
        <h1 className="text-2xl font-black text-[#174D35]">
          Your marketplace cart is empty
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Add produce from the marketplace before checking out.
        </p>

        <Link
          to="/marketplace"
          className="inline-block mt-5 rounded-xl bg-[#174D35] px-5 py-3 text-white font-bold hover:bg-[#103D29]"
        >
          Return to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[#27834A]">
          AgriSense Kenya
        </p>

        <h1 className="text-3xl font-black text-[#174D35] mt-2">
          Marketplace Checkout
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Review your produce order and provide your delivery or collection
          address.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4">
        <h2 className="font-bold text-[#174D35]">Order summary</h2>

        {cart.map((item) => (
          <div
            key={item.id}
            className="flex justify-between gap-4 border-b border-gray-100 pb-3"
          >
            <div>
              <p className="font-bold text-gray-800">{item.title}</p>

              <p className="text-xs text-gray-500 mt-1">
                {item.crop_name} · {item.cart_quantity} {item.unit}
              </p>

              <p className="text-xs text-gray-500">
                Farmer: {item.seller_name || "Marketplace farmer"}
              </p>

              <p className="text-xs text-gray-500">
                KSh {formatPrice(Number(item.price_per_unit))} per {item.unit}
              </p>
            </div>

            <p className="font-bold text-[#174D35] whitespace-nowrap">
              KSh{" "}
              {formatPrice(
                Number(item.price_per_unit) * Number(item.cart_quantity),
              )}
            </p>
          </div>
        ))}

        <div className="flex justify-between text-lg font-black text-[#174D35]">
          <span>Total</span>
          <span>KSh {formatPrice(total)}</span>
        </div>

        <p className="text-xs text-gray-500">
          Delivery or collection charges are not included in this total.
        </p>
      </div>

      <form
        onSubmit={submitOrder}
        className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4"
      >
        <h2 className="font-bold text-[#174D35]">
          Delivery or collection details
        </h2>

        <div>
          <label
            htmlFor="shippingAddress"
            className="block text-sm font-semibold text-gray-700 mb-2"
          >
            Address / Collection location
          </label>

          <textarea
            id="shippingAddress"
            value={shippingAddress}
            onChange={(event) => setShippingAddress(event.target.value)}
            placeholder="For example: Mwea, Kirinyaga County, near..."
            rows={4}
            required
            className="w-full rounded-xl border border-gray-300 p-3 text-sm outline-none focus:border-[#27834A]"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-[#174D35] px-5 py-3 font-bold text-white hover:bg-[#103D29] disabled:opacity-60"
        >
          {isSubmitting ? "Placing order..." : "Place Marketplace Order"}
        </button>

        <p className="text-xs text-gray-500">
          Payment integration is not enabled yet. This step submits the order
          for creation; payment handling must be implemented separately.
        </p>
      </form>
    </div>
  );
};

export default MarketplaceCheckoutPage;
