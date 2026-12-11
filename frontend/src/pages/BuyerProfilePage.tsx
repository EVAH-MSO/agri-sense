import { useEffect, useState } from "react";

export default function BuyerProfilePage() {
  const [user, setUser] = useState<any>({});

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem("agrisense_user") || "{}"));
    } catch {
      setUser({});
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("agrisense_access_token");
    localStorage.removeItem("agrisense_refresh_token");
    localStorage.removeItem("agrisense_user");
    window.location.href = "/login";
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-gray-800">Buyer Profile</h1>
          <p className="text-gray-500">Manage your AgriSense account.</p>
        </header>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl">
              👤
            </div>
            <div>
              <h2 className="text-xl font-bold">
                {user.first_name || user.username || "Buyer"}
                {user.last_name ? ` ${user.last_name}` : ""}
              </h2>
              <p className="text-sm text-gray-500">Buyer Account</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500">Email address</p>
              <p className="font-medium">{user.email || "Not provided"}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Phone number</p>
              <p className="font-medium">
                {user.phone_number || user.phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Account type</p>
              <p className="font-medium">Buyer</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold">Account actions</h2>
          <a href="/orders" className="block border-b py-3 text-green-700">
            View my marketplace orders →
          </a>
          <a href="/marketplace" className="block py-3 text-green-700">
            Browse marketplace →
          </a>
        </section>

        <button
          onClick={logout}
          className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
        >
          Log out
        </button>
      </div>
    </main>
  );
}
