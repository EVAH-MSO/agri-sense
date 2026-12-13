export type AccountRole =
  | "admin"
  | "manager"
  | "agronomist"
  | "farmer"
  | "buyer";

export function normalizeAccountRole(user: any): AccountRole {
  const rawRole = String(
    user?.role || user?.user_type || user?.account_type || "farmer"
  ).toLowerCase().trim();

  if (rawRole.includes("admin")) return "admin";
  if (rawRole.includes("manager")) return "manager";
  if (rawRole.includes("agronomist")) return "agronomist";
  if (rawRole.includes("buyer") || rawRole.includes("customer")) return "buyer";

  return "farmer";
}

export function getDashboardPathForRole(role: unknown): string {
  switch (String(role || "").toLowerCase().trim()) {
    case "admin":
      return "/admin-panel";
    case "manager":
      return "/manager-dashboard";
    case "agronomist":
      return "/agronomist-dashboard";
    case "buyer":
      return "/buyer-dashboard";
    default:
      return "/dashboard";
  }
}

export function saveAccountUser(user: any, selectedRole?: AccountRole) {
  const role = selectedRole || normalizeAccountRole(user);

  const updatedUser = {
    ...user,
    role,
    user_type: user?.user_type || role,
    account_type: user?.account_type || role,
  };

  localStorage.setItem("agrisense_user", JSON.stringify(updatedUser));
  return updatedUser;
}

export function getAccountRole(): AccountRole {
  try {
    const user = JSON.parse(
      localStorage.getItem("agrisense_user") || "{}"
    );
    return normalizeAccountRole(user);
  } catch {
    return "farmer";
  }
}
