import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Store,
  Package,
  ShoppingCart,
  ArrowRight,
  UserRound,
  Leaf,
  ShoppingBasket,
  Search,
} from "lucide-react";

const CART_STORAGE_KEY = "agrisense_cart";

interface CartItem {
  listing_id: number;
  quantity: number;
}

export const BuyerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  const buyerName = user?.first_name || user?.username || "Buyer";

  useEffect(() => {
    const updateCartCount = () => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const cart: CartItem[] = savedCart ? JSON.parse(savedCart) : [];

        setCartCount(
          cart.reduce((total, item) => total + Number(item.quantity || 0), 0),
        );
      } catch {
        setCartCount(0);
      }
    };

    updateCartCount();

    window.addEventListener("storage", updateCartCount);
    window.addEventListener("agrisense-cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("agrisense-cart-updated", updateCartCount);
    };
  }, []);

  const dashboardLinks = [
    {
      title: "Explore Marketplace",
      description: "Browse fresh produce listed by farmers across Kenya.",
      path: "/marketplace",
      icon: Store,
      color: "bg-green-100 text-green-700",
    },
    {
      title: "Shopping Cart",
      description: "Review selected produce and quantities before checkout.",
      path: "/marketplace",
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-700",
      badge: cartCount > 0 ? `${cartCount} items` : "Empty",
    },
    {
      title: "My Orders",
      description: "View your purchases and follow their progress.",
      path: "/orders",
      icon: Package,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "My Profile",
      description: "View and update your account information.",
      path: "/profile",
      icon: UserRound,
      color: "bg-purple-100 text-purple-700",
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-3xl bg-[#174D35] p-7 md:p-10 text-white">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold mb-5">
            <ShoppingBasket size={15} />
            AgriSense Buyer Account
          </div>

          <h1 className="text-3xl md:text-4xl font-black leading-tight">
            Welcome back, {buyerName}!
          </h1>

          <p className="mt-3 text-sm md:text-base text-green-100 leading-relaxed max-w-xl">
            Discover fresh agricultural produce from Kenyan farmers, compare
            available products and manage your purchases in one place.
          </p>

          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 mt-7 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#174D35] hover:bg-green-50 transition"
          >
            Start Shopping
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="absolute right-[-25px] bottom-[-45px] opacity-10">
          <Leaf size={250} />
        </div>
      </section>

      <section>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#25332C]">
              Your Shopping Dashboard
            </h2>
            <p className="text-sm text-[#718078] mt-1">
              Browse produce, review your cart and manage your orders.
            </p>
          </div>

          <Link
            to="/profile"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#27834A] hover:underline"
          >
            <UserRound size={16} />
            Account Profile
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-5 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center text-green-700">
              <Store size={22} />
            </div>
            <p className="text-sm text-[#718078] mt-4">Marketplace</p>
            <p className="text-lg font-bold text-[#25332C] mt-1">
              Explore Produce
            </p>
            <Link
              to="/marketplace"
              className="text-xs font-semibold text-[#27834A] mt-2 inline-flex items-center gap-1"
            >
              Browse listings <ArrowRight size={13} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-5 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-700">
              <ShoppingCart size={22} />
            </div>
            <p className="text-sm text-[#718078] mt-4">Shopping Cart</p>
            <p className="text-2xl font-bold text-[#25332C] mt-1">
              {cartCount}
            </p>
            <p className="text-xs text-[#8A978E] mt-1">Items selected</p>
            <Link
              to="/marketplace"
              className="text-xs font-semibold text-[#27834A] mt-2 inline-flex items-center gap-1"
            >
              Review cart <ArrowRight size={13} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-5 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
              <Package size={22} />
            </div>
            <p className="text-sm text-[#718078] mt-4">My Orders</p>
            <p className="text-lg font-bold text-[#25332C] mt-1">
              Purchase History
            </p>
            <Link
              to="/orders"
              className="text-xs font-semibold text-[#27834A] mt-2 inline-flex items-center gap-1"
            >
              View orders <ArrowRight size={13} />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E2EAE3] bg-white p-5 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700">
              <UserRound size={22} />
            </div>
            <p className="text-sm text-[#718078] mt-4">My Account</p>
            <p className="text-lg font-bold text-[#25332C] mt-1">
              Profile Details
            </p>
            <Link
              to="/profile"
              className="text-xs font-semibold text-[#27834A] mt-2 inline-flex items-center gap-1"
            >
              View profile <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-[#25332C]">Quick Access</h2>
          <p className="text-sm text-[#718078] mt-1">
            Choose where you want to go.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {dashboardLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.path}
                className="group flex items-center gap-4 rounded-2xl border border-[#E2EAE3] bg-white p-5 shadow-sm hover:shadow-md hover:border-[#B7D5BF] transition"
              >
                <div
                  className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={23} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-[#25332C]">{item.title}</h3>
                    {"badge" in item && (
                      <span className="text-[10px] rounded-full bg-green-50 text-green-700 px-2 py-1 font-bold">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#718078] mt-1">
                    {item.description}
                  </p>
                </div>

                <ArrowRight
                  size={19}
                  className="shrink-0 text-[#A0ADA4] group-hover:text-[#27834A] group-hover:translate-x-1 transition"
                />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCE9DE] bg-[#EAF4EC] p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-white flex items-center justify-center text-[#27834A]">
              <Search size={23} />
            </div>

            <div>
              <h3 className="font-bold text-lg text-[#174D35]">
                Find your next produce supplier
              </h3>
              <p className="text-sm text-[#567461] mt-1 max-w-xl">
                Explore produce listings, compare prices and find farmers
                offering the products you need.
              </p>
            </div>
          </div>

          <Link
            to="/marketplace"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174D35] px-5 py-3 text-sm font-bold text-white hover:bg-[#103D29] transition whitespace-nowrap"
          >
            Browse Marketplace
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default BuyerDashboardPage;
