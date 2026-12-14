import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getDashboardPathForRole,
  normalizeAccountRole,
} from "../utils/accountRole";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
}) => {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F1EA]">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#4C7A45] border-t-transparent" />
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = normalizeAccountRole(user);

  if (
    allowedRoles &&
    !allowedRoles.map((item) => item.trim().toLowerCase()).includes(role)
  ) {
    return <Navigate to={getDashboardPathForRole(role)} replace />;
  }

  return <Outlet />;
};
