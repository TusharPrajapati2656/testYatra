const STORAGE_KEY = "yatra-wishlist-items";
const EVENT_NAME = "yatra-wishlist-updated";

export function getWishlistItems() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(items) ? items : [];
  } catch { return []; }
}

export function isWishlisted(id) { return getWishlistItems().some((item) => item.id === id); }

export function toggleWishlistItem(item) {
  const items = getWishlistItems();
  const exists = items.some((saved) => saved.id === item.id);
  const next = exists ? items.filter((saved) => saved.id !== item.id) : [{ ...item, savedAt: new Date().toISOString() }, ...items];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT_NAME));
  return !exists;
}

export function subscribeWishlist(callback) {
  window.addEventListener(EVENT_NAME, callback);
  return () => window.removeEventListener(EVENT_NAME, callback);
}
