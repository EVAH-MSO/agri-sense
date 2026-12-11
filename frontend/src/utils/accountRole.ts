export type AccountRole = "buyer" | "farmer" | "admin";

export function normalizeAccountRole(user: any): AccountRole {
  const role = String(
    user?.role || user?.user_type || user?.account_type || "farmer"
  ).toLowerCase();

  if (role.includes("admin")) return "admin";
  if (role.includes("buyer") || role.includes("customer")) return "buyer";
  return "farmer";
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
