import { useState } from "react";
import AccountTypeSelector from "./AccountTypeSelector";
import type { AccountRole } from "../utils/accountRole";

interface Props {
  onRoleChange?: (role: AccountRole) => void;
}

export default function RegistrationRoleField({ onRoleChange }: Props) {
  const [role, setRole] = useState<AccountRole>("farmer");

  const changeRole = (next: AccountRole) => {
    setRole(next);
    onRoleChange?.(next);
  };

  return (
    <>
      <AccountTypeSelector value={role} onChange={changeRole} />
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="user_type" value={role} />
    </>
  );
}
