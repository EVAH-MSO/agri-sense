import React, { useEffect, useState } from "react";
import { apiClient } from "../api/client";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

interface Product {
  id: number;
  name: string;
  category: string;
  price_per_unit: string | number;
  unit: string;
  stock: number;
  reorder_level: number;
  description?: string | null;
  image_url?: string | null;
  is_low_stock?: boolean;
}

const emptyForm = {
  name: "",
  category: "Fertilizers",
  price_per_unit: "",
  unit: "kg",
  stock: "0",
  reorder_level: "20",
  description: "",
  image_url: "",
};

export default function ManagerInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const loadProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/inventory/products/");
      const data = response.data;
      setProducts(Array.isArray(data) ? data : data.results || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
        "Unable to load inventory. Check your account permissions and backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price_per_unit: String(product.price_per_unit),
      unit: product.unit,
      stock: String(product.stock),
      reorder_level: String(product.reorder_level),
      description: product.description || "",
      image_url: product.image_url || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      price_per_unit: Number(form.price_per_unit),
      stock: Number(form.stock),
      reorder_level: Number(form.reorder_level),
    };

    if (
      !payload.name.trim() ||
      !payload.unit.trim() ||
      !Number.isFinite(payload.price_per_unit) ||
      payload.price_per_unit < 0 ||
      !Number.isInteger(payload.stock) ||
      payload.stock < 0 ||
      !Number.isInteger(payload.reorder_level) ||
      payload.reorder_level < 0
    ) {
      setError("Enter a product name, valid price, stock and reorder level.");
      setSaving(false);
      return;
    }

    try {
      if (editingId !== null) {
        await apiClient.patch(
          `/inventory/products/${editingId}/`,
          payload
        );
        setSuccess("Product updated successfully.");
      } else {
        await apiClient.post("/inventory/products/", payload);
        setSuccess("Product added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadProducts();
    } catch (err: any) {
      const data = err?.response?.data;
      setError(
        typeof data === "object"
          ? Object.entries(data)
              .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
              .join(" | ")
          : "Unable to save product. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Remove "${product.name}" from the Agri Store?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiClient.delete(`/inventory/products/${product.id}/`);
      setSuccess("Product removed from the active inventory.");
      await loadProducts();
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
        "Unable to remove this product."
      );
    }
  };

  const lowStockCount = products.filter(
    (product) =>
      product.is_low_stock ??
      product.stock <= product.reorder_level
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Manager workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Agri Store Inventory
          </h1>
          <p className="mt-2 text-slate-600">
            Manage products, prices and stock available to farmers.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          <Plus size={18} />
          Add product
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Package className="text-green-700" size={23} />
          <p className="mt-3 text-sm text-slate-500">Active products</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {products.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <AlertTriangle className="text-amber-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">Low-stock products</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {lowStockCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <RefreshCw className="text-blue-700" size={23} />
          <p className="mt-3 text-sm text-slate-500">Inventory records</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {products.length}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {success}
        </div>
      )}

      {showForm && (
        <div className="rounded-2xl border border-green-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              {editingId === null ? "Add new product" : "Edit product"}
            </h2>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Product name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
                placeholder="e.g. Maize seeds"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3"
              >
                {["Seeds", "Fertilizers", "Pesticides", "Equipment", "Fuel", "Crops"].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Price per unit (KES)
              <input
                required
                min="0"
                step="0.01"
                type="number"
                value={form.price_per_unit}
                onChange={(e) => setForm({ ...form, price_per_unit: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Unit
              <input
                required
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
                placeholder="kg, litre, bag, piece"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Available stock
              <input
                required
                min="0"
                step="1"
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Reorder level
              <input
                required
                min="0"
                step="1"
                type="number"
                value={form.reorder_level}
                onChange={(e) => setForm({ ...form, reorder_level: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
              />
            </label>

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
              />
            </label>

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Image URL (optional)
              <input
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"
              />
            </label>

            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button
                disabled={saving}
                type="submit"
                className="rounded-xl bg-green-800 px-6 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : editingId === null ? "Save product" : "Update product"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-900">Product inventory</h2>
          <button
            onClick={loadProducts}
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading inventory...</div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No active products found. Add your first product.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Stock status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => {
                  const low = product.is_low_stock ??
                    product.stock <= product.reorder_level;

                  return (
                    <tr key={product.id}>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {product.name}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {product.category}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        KES {Number(product.price_per_unit).toLocaleString()} / {product.unit}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {product.stock} {product.unit}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          low
                            ? "bg-amber-100 text-amber-800"
                            : "bg-green-100 text-green-800"
                        }`}>
                          {low ? "Low stock" : "In stock"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(product)}
                            title="Edit product"
                            className="rounded-lg border border-slate-200 p-2 text-blue-700 hover:bg-blue-50"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            title="Remove product"
                            className="rounded-lg border border-slate-200 p-2 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
