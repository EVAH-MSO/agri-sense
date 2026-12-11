export interface MarketplaceCartItem {
  id: number;
  title: string;
  crop_name?: string;
  quantity: number;
  unit: string;
  unit_price: number;
  seller_name?: string;
}

const CART_KEY = "agrisense_marketplace_cart";

export function getMarketplaceCart(): MarketplaceCartItem[] {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveMarketplaceCart(items: MarketplaceCartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function addMarketplaceItem(item: MarketplaceCartItem) {
  const cart = getMarketplaceCart();
  const existing = cart.find(entry => entry.id === item.id);

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push(item);
  }

  saveMarketplaceCart(cart);
  return cart;
}

export function clearMarketplaceCart() {
  localStorage.removeItem(CART_KEY);
}

export function marketplaceCartTotal(items = getMarketplaceCart()) {
  return items.reduce(
    (total, item) => total + item.quantity * item.unit_price,
    0
  );
}
