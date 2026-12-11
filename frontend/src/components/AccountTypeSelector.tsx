import type { AccountRole } from "../utils/accountRole";

interface Props {
  value: AccountRole;
  onChange: (role: AccountRole) => void;
}

export default function AccountTypeSelector({ value, onChange }: Props) {
  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">
        Choose your account type
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onChange("farmer")}
          className={`rounded-xl border p-4 text-left transition ${
            value === "farmer"
              ? "border-green-600 bg-green-50 ring-2 ring-green-200"
              : "border-gray-200 bg-white hover:border-green-400"
          }`}
        >
          <span className="block font-semibold text-gray-900">Farmer</span>
          <span className="mt-1 block text-sm text-gray-500">
            Manage your farm, list produce and sell to buyers.
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChange("buyer")}
          className={`rounded-xl border p-4 text-left transition ${
            value === "buyer"
              ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200"
              : "border-gray-200 bg-white hover:border-blue-400"
          }`}
        >
          <span className="block font-semibold text-gray-900">Buyer</span>
          <span className="mt-1 block text-sm text-gray-500">
            Browse farmer produce, place orders and track purchases.
          </span>
        </button>
      </div>
    </div>
  );
}
