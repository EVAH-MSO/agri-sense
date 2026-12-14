import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { normalizeAccountRole } from "../utils/accountRole";

import {
  Sprout,
  LayoutDashboard,
  Map,
  ShoppingBag,
  Landmark,
  ShieldAlert,
  Bell,
  LogOut,
  Menu,
  X,
  Store,
  Activity,
  User as UserIcon,
  ChevronDown,
  ShoppingBasket,
  ClipboardList,
  Package,
  Leaf,
  Settings,
  ArrowUpRight,
} from "lucide-react";

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Use the same role normalization as ProtectedRoute.
  const role = user ? normalizeAccountRole(user) : "farmer";

  const isBuyer = role === "buyer";
  const isAdmin = role === "admin";
  const isManager = role === "manager";
  const isAgronomist = role === "agronomist";
  const isFarmer = role === "farmer";

  const dashboardPath =
    role === "admin"
      ? "/admin-panel"
      : role === "manager"
        ? "/manager-dashboard"
        : role === "agronomist"
          ? "/agronomist-dashboard"
          : role === "buyer"
            ? "/buyer-dashboard"
            : "/dashboard";

  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
  const displayName = user?.username || user?.email || "My Account";

  const navLinks: NavItem[] = isAdmin
    ? [
        { path: "/admin-panel", label: "Administration", icon: ShieldAlert },
        { path: "/profile", label: "My Profile", icon: UserIcon },
      ]
    : isManager
      ? [
          {
            path: "/manager-dashboard",
            label: "Overview",
            icon: LayoutDashboard,
          },
          { path: "/manager/inventory", label: "Inventory", icon: Package },
          {
            path: "/manager/orders",
            label: "Store Orders",
            icon: ClipboardList,
          },
          { path: "/profile", label: "My Profile", icon: UserIcon },
        ]
      : isAgronomist
        ? [
            {
              path: "/agronomist-dashboard",
              label: "Overview",
              icon: LayoutDashboard,
            },
            { path: "/farms", label: "Farm Records", icon: Map },
            {
              path: "/quick-recommendation",
              label: "Crop Advisor",
              icon: Sprout,
            },
            {
              path: "/disease-detection",
              label: "Plant Health",
              icon: Activity,
            },
            { path: "/schemes", label: "Agricultural Schemes", icon: Landmark },
            { path: "/profile", label: "My Profile", icon: UserIcon },
          ]
        : isBuyer
          ? [
              {
                path: "/buyer-dashboard",
                label: "Overview",
                icon: LayoutDashboard,
              },
              {
                path: "/marketplace",
                label: "Marketplace",
                icon: ShoppingBasket,
              },
              { path: "/orders", label: "My Orders", icon: ClipboardList },
              { path: "/profile", label: "My Profile", icon: UserIcon },
            ]
          : [
              { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
              { path: "/farms", label: "My Farms", icon: Map },
              {
                path: "/quick-recommendation",
                label: "Crop Advisor",
                icon: Sprout,
              },
              {
                path: "/disease-detection",
                label: "Plant Health",
                icon: Activity,
              },
              {
                path: "/marketplace",
                label: "Marketplace",
                icon: ShoppingBasket,
              },
              { path: "/my-listings", label: "My Listings", icon: Package },
              {
                path: "/marketplace-sales",
                label: "Sales",
                icon: ClipboardList,
              },
              { path: "/store", label: "Agri Supplies", icon: Store },
              { path: "/schemes", label: "Resources", icon: Landmark },
              { path: "/orders", label: "Store Orders", icon: ShoppingBag },
              { path: "/profile", label: "My Profile", icon: UserIcon },
            ];

  const isActive = (path: string) => {
    if (path === dashboardPath || path === "/admin-panel") {
      return location.pathname === path;
    }

    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
    setNotificationsOpen(false);
  };

  const handleLogout = async () => {
    closeMenus();
    await logout();
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(target)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenus();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    closeMenus();
  }, [location.pathname]);

  const renderNavLinks = (mobile = false) => (
    <>
      {navLinks.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.path);

        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={closeMenus}
            aria-current={active ? "page" : undefined}
            className={`
              group relative flex shrink-0 items-center transition-all duration-200
              ${
                mobile
                  ? "w-full justify-start gap-3 rounded-xl border px-4 py-3 text-[13px] font-semibold"
                  : "justify-center gap-2 rounded-[10px] border px-3 py-1.5 text-[12px] font-semibold"
              }
              ${
                active
                  ? "border-[#cfe2cb] bg-[#e9f2e8] text-[#205c3b]"
                  : "border-[#e3eae2] bg-white text-[#58695d] hover:border-[#d8e6d4] hover:bg-[#f0f5ef] hover:text-[#205c3b]"
              }
            `}
          >
            <span
              className={`
                flex shrink-0 items-center justify-center rounded-md transition-colors
                ${mobile ? "h-7 w-7" : "h-[24px] w-[24px]"}
                ${
                  active
                    ? "bg-[#cfe2cb] text-[#205c3b]"
                    : "bg-[#eef2ed] text-[#66766a] group-hover:bg-[#e3ebdf] group-hover:text-[#205c3b]"
                }
              `}
            >
              <Icon size={mobile ? 18 : 16} strokeWidth={active ? 2.3 : 1.9} />
            </span>

            <span className="whitespace-nowrap">{item.label}</span>

            {active && !mobile && (
              <span className="absolute bottom-1 left-3 right-3 h-[2px] rounded-full bg-[#4c9257]" />
            )}
          </Link>
        );
      })}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e3eae2] bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-8">
        {/* BRAND */}
        <Link
          to={dashboardPath}
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="relative flex h-[44px] w-[44px] items-center justify-center rounded-xl bg-gradient-to-br from-[#17452e] to-[#438a55] text-white shadow-md transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:rotate-[-4deg]">
            <Sprout size={25} strokeWidth={2.2} />
            <span className="absolute -bottom-1 -right-1 flex h-[19px] w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#b5d47d] text-[#17452e]">
              <Leaf size={11} />
            </span>
          </div>

          <div className="leading-tight">
            <h1 className="text-[21px] font-extrabold tracking-tight text-[#243b2b]">
              Agri<span className="text-[#438a51]">Sense</span>
            </h1>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.19em] text-[#879488]">
              Smart Agriculture
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className="hidden 2xl:flex flex-1 items-center justify-center gap-2 overflow-x-auto px-2 scrollbar-hide"
        >
          {renderNavLinks()}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* NOTIFICATIONS */}
          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((previous) => !previous);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              aria-haspopup="true"
              className={`flex h-[41px] w-[41px] items-center justify-center rounded-xl border transition-colors ${
                notificationsOpen
                  ? "border-[#d0e1cd] bg-[#edf5eb] text-[#205c3b]"
                  : "border-[#e3eae2] bg-white text-[#647468] hover:bg-[#edf5eb] hover:text-[#205c3b]"
              }`}
            >
              <Bell size={19} strokeWidth={1.9} />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-[52px] z-50 w-[310px] overflow-hidden rounded-2xl border border-[#e6ece4] bg-white shadow-2xl animate-slide-down">
                <div className="flex items-center justify-between border-b border-[#edf1eb] px-5 py-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#293c2d]">
                      Notifications
                    </h3>
                    <p className="mt-0.5 text-xs text-[#899489]">
                      Your latest updates
                    </p>
                  </div>
                  <span className="rounded-full bg-[#edf5e9] px-2.5 py-1 text-[10px] font-bold text-[#367648]">
                    Updates
                  </span>
                </div>

                <div className="px-5 py-9 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f5ed] text-[#65916a]">
                    <Bell size={25} />
                  </div>
                  <p className="text-sm font-semibold text-[#405143]">
                    You're all caught up
                  </p>
                  <p className="mt-1 text-xs text-[#899489]">
                    New updates will appear here.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* PROFILE */}
          <div className="relative hidden sm:block" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((previous) => !previous);
                setNotificationsOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-haspopup="true"
              className={`flex min-h-[45px] items-center gap-2 rounded-xl border p-1 pr-2.5 transition-all ${
                profileOpen
                  ? "border-[#d0e1cd] bg-[#f7faf6] shadow-sm"
                  : "border-[#e3eae2] bg-white hover:bg-[#f7faf6]"
              }`}
            >
              <div className="flex h-[35px] w-[35px] items-center justify-center rounded-lg border border-[#dcebd7] bg-[#edf5e9] text-[#205c3b]">
                <UserIcon size={19} />
              </div>

              <div className="hidden max-w-[125px] text-left lg:block">
                <p className="truncate text-[12px] font-bold text-[#344536]">
                  {displayName}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#879488]">
                  {roleLabel} Account
                </p>
              </div>

              <ChevronDown
                size={15}
                className={`text-[#839083] transition-transform duration-200 ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-[54px] z-50 w-[270px] overflow-hidden rounded-2xl border border-[#e6ece4] bg-white shadow-2xl animate-slide-down">
                <div className="bg-gradient-to-br from-[#174a32] to-[#347c4b] px-5 py-5 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/15">
                      <UserIcon size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {displayName}
                      </p>
                      <p className="mt-1 text-[11px] capitalize text-white/75">
                        {roleLabel} Account
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#d4e8cf]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#b7e17d]" />
                    Account active
                  </div>
                </div>

                <div className="p-2">
                  <Link
                    to="/profile"
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#56665a] transition hover:bg-[#eff6ec] hover:text-[#205c3b]"
                  >
                    <UserIcon size={17} />
                    <span>My Profile</span>
                    <ArrowUpRight size={14} className="ml-auto opacity-40" />
                  </Link>

                  {isFarmer && (
                    <>
                      <Link
                        to="/farms"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#56665a] transition hover:bg-[#eff6ec] hover:text-[#205c3b]"
                      >
                        <Map size={17} />
                        My Farms
                      </Link>
                      <Link
                        to="/my-listings"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#56665a] transition hover:bg-[#eff6ec] hover:text-[#205c3b]"
                      >
                        <Package size={17} />
                        My Listings
                      </Link>
                      <Link
                        to="/marketplace-sales"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#56665a] transition hover:bg-[#eff6ec] hover:text-[#205c3b]"
                      >
                        <ClipboardList size={17} />
                        Marketplace Sales
                      </Link>
                      <Link
                        to="/orders"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#56665a] transition hover:bg-[#eff6ec] hover:text-[#205c3b]"
                      >
                        <ShoppingBag size={17} />
                        Store Orders
                      </Link>
                    </>
                  )}

                  {isBuyer && (
                    <Link
                      to="/orders"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#56665a] transition hover:bg-[#eff6ec] hover:text-[#205c3b]"
                    >
                      <ClipboardList size={17} />
                      My Orders
                    </Link>
                  )}

                  <div className="my-2 border-t border-[#edf1eb]" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold text-[#c34d46] transition hover:bg-[#fff1ef]"
                  >
                    <LogOut size={17} />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMobileOpen((previous) => !previous)}
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            className="flex h-[41px] w-[41px] items-center justify-center rounded-xl border border-[#e3eae2] bg-white text-[#647468] hover:bg-[#edf5eb] hover:text-[#205c3b] 2xl:hidden"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileOpen && (
        <div className="border-t border-[#e3eae2] bg-white shadow-xl animate-slide-down 2xl:hidden">
          <div className="mx-auto max-w-7xl px-4 pb-5 pt-3 sm:px-6">
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#e1ebdd] bg-gradient-to-r from-[#edf5e9] to-[#f7f8ed] p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-[43px] w-[43px] items-center justify-center rounded-xl border border-[#dcebd7] bg-[#edf5e9] text-[#205c3b]">
                  <UserIcon size={21} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#344536]">
                    {displayName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#718078]">
                    {roleLabel} Account
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#397a4b] shadow-sm">
                Active
              </span>
            </div>

            <nav
              aria-label="Mobile navigation"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {renderNavLinks(true)}
            </nav>

            <div className="mt-4 border-t border-[#e8eee6] pt-3">
              <Link
                to="/profile"
                onClick={closeMenus}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-semibold text-[#657368] hover:bg-[#f0f5ed] hover:text-[#205c3b]"
              >
                <Settings size={17} />
                Account Settings
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#bd4d45] transition hover:bg-[#fff0ee]"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
