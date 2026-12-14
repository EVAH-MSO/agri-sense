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
import ManagerDashboardPage from "./pages/ManagerDashboardPage";
import AgronomistDashboardPage from "./pages/AgronomistDashboardPage";
import ManagerInventoryPage from "./pages/ManagerInventoryPage";

import { FarmsPage } from "./pages/FarmsPage";
import { SoilReportPage } from "./pages/SoilReportPage";
import { RecommendationPage } from "./pages/RecommendationPage";
import { StorePage } from "./pages/StorePage";
import { CheckoutPage } from "./pages/CheckoutPage";
import MarketplaceCheckoutPage from "./pages/MarketplaceCheckoutPage";
import RoleAwareOrdersPage from "./pages/RoleAwareOrdersPage";
import OrdersPage from "./pages/OrdersPage";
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

const Layout: React.FC = () => (
  <div className="min-h-screen bg-[#F8FAF7] text-[#25332C] font-sans antialiased">
    <Navbar />
    <main className="mx-auto max-w-7xl px-4 pb-10 pt-6 lg:px-8">
      <Outlet />
    </main>
  </div>
);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* PUBLIC ROUTES */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* AUTHENTICATED APPLICATION */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                {/* ADMIN */}
                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                  <Route path="/admin-panel" element={<AdminPanelPage />} />
                </Route>

                {/* MANAGER */}
                <Route element={<ProtectedRoute allowedRoles={["manager"]} />}>
                  <Route
                    path="/manager-dashboard"
                    element={<ManagerDashboardPage />}
                  />
                  <Route
                    path="/manager/inventory"
                    element={<ManagerInventoryPage />}
                  />
                  <Route path="/manager/orders" element={<OrdersPage />} />
                </Route>

                {/* AGRONOMIST */}
                <Route
                  element={<ProtectedRoute allowedRoles={["agronomist"]} />}
                >
                  <Route
                    path="/agronomist-dashboard"
                    element={<AgronomistDashboardPage />}
                  />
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
                </Route>

                {/* FARMER */}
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
                  <Route path="/my-listings" element={<MyListingsPage />} />
                  <Route
                    path="/marketplace-sales"
                    element={<MarketplaceSalesPage />}
                  />
                  <Route path="/store" element={<StorePage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                </Route>

                {/* BUYER */}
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

                {/* SHARED AGRICULTURAL SCHEMES */}
                <Route
                  element={
                    <ProtectedRoute allowedRoles={["farmer", "agronomist"]} />
                  }
                >
                  <Route path="/schemes" element={<SchemesPage />} />
                </Route>

                {/* SHARED MARKETPLACE BROWSING */}
                <Route
                  element={
                    <ProtectedRoute allowedRoles={["farmer", "buyer"]} />
                  }
                >
                  <Route path="/marketplace" element={<MarketplacePage />} />
                </Route>

                {/* SEPARATE ORDER HISTORIES */}
                <Route
                  element={
                    <ProtectedRoute allowedRoles={["farmer", "buyer"]} />
                  }
                >
                  <Route path="/orders" element={<RoleAwareOrdersPage />} />
                </Route>

                {/* SHARED PROFILE */}
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            {/* UNKNOWN ROUTES */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
