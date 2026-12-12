import { getAccountRole } from "../utils/accountRole";
import { ProfilePage } from "./ProfilePage";
import BuyerProfilePage from "./BuyerProfilePage";

export default function RoleAwareProfilePage() {
  return getAccountRole() === "buyer"
    ? <BuyerProfilePage />
    : <ProfilePage />;
}
