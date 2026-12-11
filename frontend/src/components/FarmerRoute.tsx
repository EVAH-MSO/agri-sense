import { Navigate } from "react-router-dom";
import { getAccountRole } from "../utils/accountRole";

export default function FarmerRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = localStorage.getItem("agrisense_access_token");
  const role = getAccountRole();

  if (!token) return <Navigate to="/login" replace />;

  if (role !== "farmer" && role !== "admin") {
    return <Navigate to="/buyer-dashboard" replace />;
  }

  return <>{children}</>;
}
