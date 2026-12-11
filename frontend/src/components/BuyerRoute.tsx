import { Navigate } from "react-router-dom";
import { getAccountRole } from "../utils/accountRole";

export default function BuyerRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = localStorage.getItem("agrisense_access_token");

  if (!token) return <Navigate to="/login" replace />;

  if (getAccountRole() !== "buyer") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
