import * as ProfilePageModule from "./ProfilePage";
const ProfilePage: any = (ProfilePageModule as any).default || (ProfilePageModule as any).ProfilePage || (ProfilePageModule as any).Profile || Object.values(ProfilePageModule as any).find((value: any) => typeof value === "function");
export default function RoleAwareProfilePage() {
  return getAccountRole() === "buyer"
    ? <BuyerProfilePage />
    : <ProfilePage />;
}
