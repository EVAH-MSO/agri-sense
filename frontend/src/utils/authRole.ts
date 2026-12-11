import {
  normalizeAccountRole,
  saveAccountUser,
  type AccountRole,
} from "./accountRole";

export function persistAuthenticatedUser(
  response: any,
  selectedRole?: AccountRole
) {
  const user =
    response?.user ||
    response?.data?.user ||
    response?.data ||
    response;

  if (!user || typeof user !== "object") {
    throw new Error("Authentication response did not contain a user.");
  }

  return saveAccountUser(user, selectedRole);
}

export function authenticatedRole(user: any): AccountRole {
  return normalizeAccountRole(user);
}
