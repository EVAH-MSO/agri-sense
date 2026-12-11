import { getAccountRole } from "../utils/accountRole";
import BuyerOrdersPage from "./BuyerOrdersPage";
import OrdersPage from "./OrdersPage";

export default function RoleAwareOrdersPage() {
  const role = getAccountRole();

  if (role === "buyer") {
    return <BuyerOrdersPage />;
  }

  return <OrdersPage />;
}
