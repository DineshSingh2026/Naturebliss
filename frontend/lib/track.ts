// Anonymous page and add-to-cart counts; no cookies or identifiers.
export function track(kind: "view" | "cart", key: string) {
  navigator.sendBeacon?.("/api/track", new Blob([JSON.stringify({ kind, key })], { type: "application/json" }));
}
