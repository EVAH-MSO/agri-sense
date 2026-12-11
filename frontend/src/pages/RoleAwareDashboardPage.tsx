import * as DashboardPageModule from "./DashboardPage";
const DashboardPage: any = (DashboardPageModule as any).default || (DashboardPageModule as any).DashboardPage || (DashboardPageModule as any).Dashboard || Object.values(DashboardPageModule as any).find((value: any) => typeof value === "function");
export default function RoleAwareDashboardPage() {
  return getAccountRole() === "buyer"
    ? <BuyerDashboardPage />
    : <DashboardPage />;
}
