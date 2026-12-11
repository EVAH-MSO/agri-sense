import { NavLink } from "react-router-dom";
import { getAccountRole } from "../utils/accountRole";

export default function RoleBasedNavigation() {
  const token = localStorage.getItem("agrisense_access_token");

  if (!token) return null;

  const buyer = getAccountRole() === "buyer";

  const links = buyer
    ? [
        ["Dashboard", "/buyer-dashboard"],
        ["Marketplace", "/marketplace"],
        ["My Orders", "/orders"],
        ["Profile", "/profile"],
      ]
    : [
        ["Dashboard", "/dashboard"],
        ["Agri Store", "/store"],
        ["Marketplace", "/marketplace"],
        ["My Listings", "/my-listings"],
        ["Marketplace Sales", "/marketplace-sales"],
        ["Profile", "/profile"],
      ];

  return (
    <nav className="flex flex-wrap gap-2 border-b bg-white px-5 py-3">
      {links.map(([label, path]) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            `rounded-lg px-3 py-2 text-sm font-medium ${
              isActive
                ? "bg-green-700 text-white"
                : "text-gray-700 hover:bg-green-50"
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
