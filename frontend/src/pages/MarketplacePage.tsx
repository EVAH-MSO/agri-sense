import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Store,
  Plus,
  MapPin,
  Phone,
  Filter,
  CheckCircle2,
  ShoppingCart,
  Trash2,
  Minus,
  ArrowRight,
  Package,
} from "lucide-react";

import { marketplaceService } from "../api/marketplaceService";
import { useAuth } from "../context/AuthContext";
import { ClayCard } from "../components/ClayCard";
import { ClayButton } from "../components/ClayButton";
import { ClayInput } from "../components/ClayInput";
import { ClayModal } from "../components/ClayModal";
import { getCleanImageUrl, getFallbackImage } from "../utils/imageUtils";

// Separate from the farmer-store cart.
const CART_STORAGE_KEY = "agrisense_marketplace_cart";

interface Listing {
  id: number;
  title: string;
  crop_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  location: string;
  description?: string;
  contact_phone?: string;
  seller_name?: string;
  image_url?: string;
  status?: string;
}

interface CartItem extends Listing {
  cart_quantity: number;
}

const cropOptions = [
  "Maize",
  "Beans",
  "Rice",
  "Potatoes",
  "Tomatoes",
  "Avocado",
  "Bananas",
  "Onions",
  "Green Grams",
  "Sorghum",
  "Millet",
  "Coffee",
  "Tea",
  "Macadamia",
  "Other",
];

const readCart = (): CartItem[] => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        item &&
        Number.isFinite(Number(item.id)) &&
        Number(item.cart_quantity) > 0,
    );
  } catch {
    return [];
  }
};

export const MarketplacePage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const role = user?.role?.toLowerCase();
  const isFarmer = role === "farmer";
  const isBuyer = role === "buyer";

  const [selectedCrop, setSelectedCrop] = useState("All");
  const [activeTab, setActiveTab] = useState<"all" | "my_listings">("all");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(readCart);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [createForm, setCreateForm] = useState({
    title: "",
    crop_name: "Maize",
    quantity: 50,
    unit: "Kg",
    price_per_unit: 0,
    location: "",
    description: "",
    contact_phone: user?.phone || "",
    image_url: "",
  });

  // Save only the marketplace cart.
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event("agrisense-cart-updated"));
  }, [cart]);

  useEffect(() => {
    if (!isFarmer) {
      setActiveTab("all");
    }
  }, [isFarmer]);

  const {
    data: listingsData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "marketplace_listings",
      selectedCrop,
      isFarmer && activeTab === "my_listings",
    ],
    queryFn: () =>
      marketplaceService.getListings({
        crop: selectedCrop !== "All" ? selectedCrop : undefined,
        my_listings: isFarmer && activeTab === "my_listings" ? true : undefined,
      }),
  });

  const listings: Listing[] = Array.isArray(listingsData)
    ? listingsData
    : listingsData?.results || [];

  // Create a farmer listing.
  const createMutation = useMutation({
    mutationFn: marketplaceService.createListing,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["marketplace_listings"],
      });

      setIsCreateModalOpen(false);

      setCreateForm({
        title: "",
        crop_name: "Maize",
        quantity: 50,
        unit: "Kg",
        price_per_unit: 0,
        location: "",
        description: "",
        contact_phone: user?.phone || "",
        image_url: "",
      });

      setSuccessMessage("Your produce listing has been published.");
      setErrorMessage("");
    },

    onError: (err: any) => {
      const responseData = err.response?.data;

      setErrorMessage(
        responseData?.detail ||
          (typeof responseData === "object"
            ? Object.values(responseData).flat().join(" ")
            : null) ||
          "Could not publish your listing. Check the details and try again.",
      );
    },
  });

  // Delete a farmer's own listing.
  const deleteMutation = useMutation({
    mutationFn: marketplaceService.deleteListing,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["marketplace_listings"],
      });

      setSuccessMessage("Your listing has been deleted.");
      setErrorMessage("");
    },

    onError: (err: any) => {
      setErrorMessage(
        err.response?.data?.detail || "Could not delete this listing.",
      );
    },
  });

  // Add produce to the buyer's marketplace cart.
  const addToCart = (listing: Listing) => {
    setErrorMessage("");
    setSuccessMessage("");

    if (Number(listing.quantity) <= 0) {
      setErrorMessage("This produce is currently unavailable.");
      return;
    }

    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === listing.id);

      if (existing) {
        if (Number(existing.cart_quantity) + 1 > Number(listing.quantity)) {
          setErrorMessage("You have selected all the available quantity.");
          return currentCart;
        }

        return currentCart.map((item) =>
          item.id === listing.id
            ? {
                ...item,
                quantity: Number(listing.quantity),
                price_per_unit: Number(listing.price_per_unit),
                cart_quantity: Number(item.cart_quantity) + 1,
              }
            : item,
        );
      }

      return [
        ...currentCart,
        {
          ...listing,
          quantity: Number(listing.quantity),
          price_per_unit: Number(listing.price_per_unit),
          cart_quantity: 1,
        },
      ];
    });

    setSuccessMessage(`${listing.title} added to your cart.`);
  };

  // Change the quantity of a cart item.
  const updateCartQuantity = (listingId: number, amount: number) => {
    setCart((currentCart) =>
      currentCart
        .map((item) => {
          if (item.id !== listingId) return item;

          const nextQuantity = Number(item.cart_quantity) + amount;

          if (nextQuantity < 1) return item;

          if (nextQuantity > Number(item.quantity)) {
            return item;
          }

          return {
            ...item,
            cart_quantity: nextQuantity,
          };
        })
        .filter((item) => Number(item.cart_quantity) > 0),
    );
  };

  // Remove an item from the marketplace cart.
  const removeFromCart = (listingId: number) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== listingId),
    );
  };

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + Number(item.price_per_unit) * Number(item.cart_quantity),
        0,
      ),
    [cart],
  );

  const cartItemCount = cart.reduce(
    (total, item) => total + Number(item.cart_quantity),
    0,
  );

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="space-y-8 pb-16">
      {/* Page heading */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#27834A]">
            <Store size={17} />
            AgriSense Kenya Marketplace
          </div>

          <h1 className="text-3xl font-black text-[#174D35] mt-2">
            Produce Marketplace
          </h1>

          <p className="text-sm text-[#718078] mt-2 max-w-2xl">
            Discover agricultural produce from farmers across Kenya. Compare
            products, check availability and find produce that meets your needs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isFarmer && (
            <>
              <div className="flex bg-[#F0F6F1] p-1 rounded-xl border border-[#DCE9DE]">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    activeTab === "all"
                      ? "bg-[#174D35] text-white"
                      : "text-[#567461]"
                  }`}
                >
                  All Produce
                </button>

                <button
                  onClick={() => setActiveTab("my_listings")}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                    activeTab === "my_listings"
                      ? "bg-[#174D35] text-white"
                      : "text-[#567461]"
                  }`}
                >
                  My Listings
                </button>
              </div>

              <ClayButton
                className="bg-[#174D35] hover:bg-[#103D29]"
                icon={<Plus size={16} />}
                onClick={() => setIsCreateModalOpen(true)}
              >
                Post Produce
              </ClayButton>
            </>
          )}

          {isBuyer && (
            <ClayButton
              className="bg-[#174D35] hover:bg-[#103D29]"
              icon={<ShoppingCart size={17} />}
              onClick={() => setIsCartModalOpen(true)}
            >
              Cart ({cartItemCount})
            </ClayButton>
          )}
        </div>
      </section>

      {/* Notifications */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm flex items-center gap-2">
          <CheckCircle2 size={18} />

          <span>{successMessage}</span>

          <button
            onClick={() => setSuccessMessage("")}
            className="ml-auto font-bold"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between gap-3">
          <span>{errorMessage}</span>

          <button
            onClick={() => setErrorMessage("")}
            className="font-bold"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {/* Crop filters */}
      <ClayCard className="p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#25332C] mb-3">
          <Filter size={17} className="text-[#27834A]" />
          Filter produce
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", ...cropOptions.filter((crop) => crop !== "Other")].map(
            (crop) => (
              <button
                key={crop}
                onClick={() => setSelectedCrop(crop)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                  selectedCrop === crop
                    ? "bg-[#174D35] text-white"
                    : "bg-[#F0F6F1] text-[#567461] hover:bg-[#E2EFE4]"
                }`}
              >
                {crop}
              </button>
            ),
          )}
        </div>
      </ClayCard>

      {/* Listings */}
      {isLoading ? (
        <div className="py-16 text-center text-sm text-[#718078]">
          Loading produce listings...
        </div>
      ) : isError ? (
        <ClayCard className="p-8 text-center">
          <p className="font-bold text-red-700">
            Could not load marketplace listings.
          </p>

          <p className="text-sm text-[#718078] mt-2">
            {error instanceof Error ? error.message : "Please try again."}
          </p>

          <button
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ["marketplace_listings"],
              })
            }
            className="mt-4 text-sm font-bold text-[#27834A]"
          >
            Try again
          </button>
        </ClayCard>
      ) : listings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <ClayCard
              key={listing.id}
              hoverable
              className="p-0 overflow-hidden flex flex-col"
            >
              <div className="relative h-48 bg-[#E5F0E7]">
                <img
                  src={getCleanImageUrl(
                    listing.image_url,
                    listing.crop_name || listing.title,
                  )}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                  onError={(event) => {
                    const image = event.currentTarget;
                    image.onerror = null;
                    image.src = getFallbackImage(
                      listing.crop_name || listing.title,
                    );
                  }}
                />

                <div className="absolute top-3 right-3 bg-white/95 px-3 py-2 rounded-xl text-sm font-black text-[#174D35] shadow-sm">
                  KSh {formatPrice(Number(listing.price_per_unit))} /{" "}
                  {listing.unit}
                </div>

                <div className="absolute bottom-3 left-3 bg-[#174D35]/90 text-white px-3 py-1 rounded-full text-xs font-bold">
                  {listing.crop_name}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-[#25332C]">
                  {listing.title}
                </h3>

                <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-xs text-[#718078]">
                  <span className="flex items-center gap-1">
                    <Package size={14} className="text-[#27834A]" />
                    {listing.quantity} {listing.unit} available
                  </span>

                  <span className="flex items-center gap-1">
                    <MapPin size={14} className="text-[#27834A]" />
                    {listing.location}
                  </span>
                </div>

                {listing.description && (
                  <p className="text-sm text-[#718078] mt-3 line-clamp-3">
                    {listing.description}
                  </p>
                )}

                <div className="mt-auto pt-4">
                  <div className="border-t border-[#E2EAE3] pt-3 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#718078]">
                      Farmer:{" "}
                      <strong className="text-[#25332C]">
                        {listing.seller_name || "AgriSense Farmer"}
                      </strong>
                    </span>

                    {listing.contact_phone && (
                      <a
                        href={`tel:${listing.contact_phone}`}
                        className="flex items-center gap-1 text-[#27834A] font-bold"
                      >
                        <Phone size={13} />
                        Contact
                      </a>
                    )}
                  </div>

                  <div className="mt-4">
                    {isBuyer ? (
                      <ClayButton
                        size="sm"
                        className="w-full bg-[#174D35] hover:bg-[#103D29]"
                        icon={<ShoppingCart size={16} />}
                        onClick={() => addToCart(listing)}
                      >
                        Add to Cart
                      </ClayButton>
                    ) : isFarmer && activeTab === "my_listings" ? (
                      <ClayButton
                        size="sm"
                        variant="outline"
                        className="w-full text-red-700 hover:bg-red-50"
                        icon={<Trash2 size={15} />}
                        loading={deleteMutation.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Delete "${listing.title}" from your listings?`,
                            )
                          ) {
                            deleteMutation.mutate(listing.id);
                          }
                        }}
                      >
                        Delete Listing
                      </ClayButton>
                    ) : (
                      <div className="rounded-xl bg-[#F0F6F1] p-3 text-center text-xs text-[#567461]">
                        Produce listed by a farmer
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </ClayCard>
          ))}
        </div>
      ) : (
        <ClayCard className="p-12 text-center">
          <Package size={36} className="mx-auto text-[#8A978E]" />

          <h3 className="font-bold text-[#25332C] mt-3">
            No produce listings found
          </h3>

          <p className="text-sm text-[#718078] mt-2">
            Try another crop filter or check back later for new listings.
          </p>

          {isFarmer && activeTab === "my_listings" && (
            <ClayButton
              className="mt-4 bg-[#174D35]"
              icon={<Plus size={16} />}
              onClick={() => setIsCreateModalOpen(true)}
            >
              Post Your First Listing
            </ClayButton>
          )}
        </ClayCard>
      )}

      {/* Farmer create listing modal */}
      {isFarmer && (
        <ClayModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Post Produce for Sale"
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setErrorMessage("");

              if (
                !createForm.title.trim() ||
                !createForm.location.trim() ||
                createForm.quantity <= 0 ||
                createForm.price_per_unit <= 0
              ) {
                setErrorMessage(
                  "Enter a title, location, valid quantity and valid price.",
                );
                return;
              }

              createMutation.mutate(createForm);
            }}
            className="space-y-4"
          >
            <ClayInput
              label="Listing Title"
              placeholder="e.g. Fresh maize harvest"
              value={createForm.title}
              onChange={(event) =>
                setCreateForm({
                  ...createForm,
                  title: event.target.value,
                })
              }
              required
            />

            <div>
              <label className="text-xs font-bold text-[#567461] block mb-2">
                Crop
              </label>

              <select
                className="clay-input w-full"
                value={createForm.crop_name}
                onChange={(event) =>
                  setCreateForm({
                    ...createForm,
                    crop_name: event.target.value,
                  })
                }
              >
                {cropOptions.map((crop) => (
                  <option key={crop} value={crop}>
                    {crop}
                  </option>
                ))}
              </select>
            </div>

            <ClayInput
              label="Location / County / Market"
              placeholder="e.g. Mwea, Kirinyaga County"
              value={createForm.location}
              onChange={(event) =>
                setCreateForm({
                  ...createForm,
                  location: event.target.value,
                })
              }
              required
            />

            <div className="grid grid-cols-3 gap-3">
              <ClayInput
                label="Quantity"
                type="number"
                value={createForm.quantity}
                onChange={(event) =>
                  setCreateForm({
                    ...createForm,
                    quantity: Number(event.target.value),
                  })
                }
                required
              />

              <div>
                <label className="text-xs font-bold text-[#567461] block mb-2">
                  Unit
                </label>

                <select
                  className="clay-input w-full"
                  value={createForm.unit}
                  onChange={(event) =>
                    setCreateForm({
                      ...createForm,
                      unit: event.target.value,
                    })
                  }
                >
                  <option value="Kg">Kg</option>
                  <option value="Bag">Bag</option>
                  <option value="Tonne">Tonne</option>
                  <option value="Crate">Crate</option>
                  <option value="Bunch">Bunch</option>
                  <option value="Piece">Piece</option>
                </select>
              </div>

              <ClayInput
                label="Price (KSh)"
                type="number"
                value={createForm.price_per_unit}
                onChange={(event) =>
                  setCreateForm({
                    ...createForm,
                    price_per_unit: Number(event.target.value),
                  })
                }
                required
              />
            </div>

            <ClayInput
              label="Contact Phone"
              value={createForm.contact_phone}
              onChange={(event) =>
                setCreateForm({
                  ...createForm,
                  contact_phone: event.target.value,
                })
              }
            />

            <ClayInput
              label="Produce Image URL (optional)"
              placeholder="https://..."
              value={createForm.image_url}
              onChange={(event) =>
                setCreateForm({
                  ...createForm,
                  image_url: event.target.value,
                })
              }
            />

            <div>
              <label className="text-xs font-bold text-[#567461] block mb-2">
                Description / Quality Details
              </label>

              <textarea
                className="clay-input w-full min-h-[100px]"
                placeholder="Describe the produce, quality, harvest date and collection details."
                value={createForm.description}
                onChange={(event) =>
                  setCreateForm({
                    ...createForm,
                    description: event.target.value,
                  })
                }
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <ClayButton
                variant="outline"
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </ClayButton>

              <ClayButton
                type="submit"
                className="bg-[#174D35] hover:bg-[#103D29]"
                loading={createMutation.isPending}
              >
                Publish Listing
              </ClayButton>
            </div>
          </form>
        </ClayModal>
      )}

      {/* Buyer marketplace cart */}
      {isBuyer && (
        <ClayModal
          isOpen={isCartModalOpen}
          onClose={() => setIsCartModalOpen(false)}
          title={`Your Shopping Cart (${cartItemCount})`}
        >
          <div className="space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart size={38} className="mx-auto text-[#8A978E]" />

                <p className="font-bold text-[#25332C] mt-3">
                  Your cart is empty
                </p>

                <p className="text-sm text-[#718078] mt-1">
                  Browse the marketplace and add produce you want to purchase.
                </p>

                <ClayButton
                  className="mt-4 bg-[#174D35]"
                  onClick={() => setIsCartModalOpen(false)}
                >
                  Continue Shopping
                </ClayButton>
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 border border-[#E2EAE3] rounded-xl p-3"
                    >
                      <img
                        src={getCleanImageUrl(
                          item.image_url,
                          item.crop_name || item.title,
                        )}
                        alt={item.title}
                        className="w-20 h-20 rounded-lg object-cover bg-[#E5F0E7]"
                        onError={(event) => {
                          const image = event.currentTarget;
                          image.onerror = null;
                          image.src = getFallbackImage(item.crop_name);
                        }}
                      />

                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm text-[#25332C]">
                          {item.title}
                        </h4>

                        <p className="text-xs text-[#718078] mt-1">
                          KSh {formatPrice(Number(item.price_per_unit))} /{" "}
                          {item.unit}
                        </p>

                        <p className="text-xs text-[#718078]">
                          Farmer: {item.seller_name || "AgriSense Farmer"}
                        </p>

                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateCartQuantity(item.id, -1)}
                            className="w-7 h-7 rounded-lg bg-[#F0F6F1] flex items-center justify-center"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>

                          <span className="text-sm font-bold">
                            {item.cart_quantity}
                          </span>

                          <button
                            onClick={() => updateCartQuantity(item.id, 1)}
                            disabled={
                              Number(item.cart_quantity) >=
                              Number(item.quantity)
                            }
                            className="w-7 h-7 rounded-lg bg-[#F0F6F1] flex items-center justify-center disabled:opacity-40"
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>

                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="ml-auto text-red-600 p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="text-right text-xs font-bold text-[#174D35]">
                        KSh{" "}
                        {formatPrice(
                          Number(item.price_per_unit) *
                            Number(item.cart_quantity),
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#E2EAE3] pt-4">
                  <div className="flex justify-between font-bold text-[#25332C]">
                    <span>Cart Total</span>
                    <span>KSh {formatPrice(cartTotal)}</span>
                  </div>

                  <p className="text-xs text-[#8A978E] mt-2">
                    Delivery or collection charges, if applicable, are not
                    included.
                  </p>

                  <Link
                    to="/marketplace-checkout"
                    onClick={() => setIsCartModalOpen(false)}
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#174D35] px-5 py-3 text-sm font-bold text-white hover:bg-[#103D29]"
                  >
                    Proceed to Checkout
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </>
            )}
          </div>
        </ClayModal>
      )}
    </div>
  );
};

export default MarketplacePage;
