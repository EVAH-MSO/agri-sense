import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/Navbar";

import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { BuyerDashboardPage } from "./pages/BuyerDashboardPage";

import { FarmsPage } from "./pages/FarmsPage";
import { SoilReportPage } from "./pages/SoilReportPage";
import { RecommendationPage } from "./pages/RecommendationPage";
import { StorePage } from "./pages/StorePage";
import { CheckoutPage } from "./pages/CheckoutPage";
import MarketplaceCheckoutPage from "./pages/MarketplaceCheckoutPage";
import { OrdersPage } from "./pages/OrdersPage";
import { SchemesPage } from "./pages/SchemesPage";
import { AdminPanelPage } from "./pages/AdminPanelPage";
import { QuickRecommendationPage } from "./pages/QuickRecommendationPage";
import { DiseaseDetectionPage } from "./pages/DiseaseDetectionPage";
import { MarketplacePage } from "./pages/MarketplacePage";
import { ProfilePage } from "./pages/ProfilePage";

import MyListingsPage from "./pages/MyListingsPage";
import MarketplaceSalesPage from "./pages/MarketplaceSalesPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#25332C] font-sans antialiased">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 pb-10 pt-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* All authenticated routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                {/* Buyer-only routes */}
                <Route element={<ProtectedRoute allowedRoles={["buyer"]} />}>
                  <Route
                    path="/buyer-dashboard"
                    element={<BuyerDashboardPage />}
                  />

                  <Route
                    path="/marketplace-checkout"
                    element={<MarketplaceCheckoutPage />}
                  />
                </Route>

                {/* Farmer-only routes */}
                <Route element={<ProtectedRoute allowedRoles={["farmer"]} />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/farms" element={<FarmsPage />} />

                  <Route
                    path="/quick-recommendation"
                    element={<QuickRecommendationPage />}
                  />

                  <Route
                    path="/disease-detection"
                    element={<DiseaseDetectionPage />}
                  />

                  <Route path="/report/:soilId" element={<SoilReportPage />} />

                  <Route
                    path="/recommendations/:soilId"
                    element={<RecommendationPage />}
                  />

                  <Route path="/schemes" element={<SchemesPage />} />

                  {/* Farmer marketplace management */}
                  <Route path="/my-listings" element={<MyListingsPage />} />

                  <Route
                    path="/marketplace-sales"
                    element={<MarketplaceSalesPage />}
                  />
                </Route>

                {/* Shared authenticated routes */}
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/store" element={<StorePage />} />

                {/* Existing Agri Store checkout — do not replace */}
                <Route path="/checkout" element={<CheckoutPage />} />

                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/profile" element={<ProfilePage />} />

                {/* Admin and manager routes */}
                <Route
                  element={
                    <ProtectedRoute allowedRoles={["admin", "manager"]} />
                  }
                >
                  <Route path="/admin-panel" element={<AdminPanelPage />} />
                </Route>
              </Route>
            </Route>

            {/* Unknown routes */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
