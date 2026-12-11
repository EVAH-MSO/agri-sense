import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { apiClient } from "../api/client";

import { ClayCard } from "../components/ClayCard";
import { ClayInput } from "../components/ClayInput";
import { PasswordInput } from "../components/PasswordInput";
import { ClayButton } from "../components/ClayButton";

import { Sprout, LogIn } from "lucide-react";

export const LoginPage: React.FC = () => {
  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const successMessage = (location.state as { message?: string } | null)
    ?.message;

  const getDashboardRoute = (role: string): string => {
    switch (role?.toLowerCase()) {
      case "buyer":
        return "/buyer-dashboard";

      case "admin":
      case "manager":
        return "/admin-panel";

      case "farmer":
      default:
        return "/dashboard";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await apiClient.post("/auth/login/", {
        username: username.trim(),
        password,
      });

      const authenticatedUser = response.data.user;

      if (!authenticatedUser || !authenticatedUser.role) {
        throw new Error("The server did not return a valid user role.");
      }

      login(response.data.access, response.data.refresh, authenticatedUser);

      const destination = getDashboardRoute(authenticatedUser.role);

      navigate(destination, { replace: true });
    } catch (err: any) {
      const serverMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message;

      setError(serverMessage || "Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAF7] p-4">
      <div className="max-w-md w-full">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-[#174D35] mx-auto flex items-center justify-center text-white shadow-lg mb-4">
            <Sprout className="w-10 h-10" />
          </div>

          <h1 className="text-3xl font-black text-[#25332C] tracking-tight">
            AgriSense
          </h1>

          <p className="text-sm font-semibold text-[#64736A] mt-1">
            Agricultural Marketplace and Intelligence Platform
          </p>

          <p className="text-xs text-[#849188] mt-2">
            Connecting farmers and produce buyers across Kenya
          </p>
        </div>

        {/* Login form */}
        <ClayCard className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="text-center mb-4">
              <h2 className="text-xl font-bold text-[#25332C]">Welcome Back</h2>

              <p className="text-sm text-[#64736A] mt-1">
                Sign in to access your AgriSense account.
              </p>
            </div>

            {successMessage && (
              <div className="p-3 rounded-xl bg-green-100 border border-green-300 text-green-800 text-xs font-semibold">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 text-xs font-semibold">
                {error}
              </div>
            )}

            <ClayInput
              label="Username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <ClayButton
              type="submit"
              className="w-full mt-2 bg-[#174D35] hover:bg-[#103D29]"
              disabled={loading}
              icon={<LogIn className="w-4 h-4" />}
            >
              {loading ? "Signing in..." : "Sign In"}
            </ClayButton>

            <div className="text-center pt-2 text-xs text-[#64736A]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-[#27834A] hover:underline"
              >
                Register as Farmer or Buyer
              </Link>
            </div>
          </form>
        </ClayCard>

        <p className="text-center text-xs text-[#849188] mt-6">
          AgriSense Kenya · Smarter Agriculture, Better Markets
        </p>
      </div>
    </div>
  );
};
