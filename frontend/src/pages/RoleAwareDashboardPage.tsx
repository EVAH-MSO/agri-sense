import { getAccountRole } from "../utils/accountRole";
import { DashboardPage } from "./DashboardPage";
import { BuyerDashboardPage } from "./BuyerDashboardPage";

export default function RoleAwareDashboardPage() {
  return getAccountRole() === "buyer"
    ? <BuyerDashboardPage />
    : <DashboardPage />;
}
