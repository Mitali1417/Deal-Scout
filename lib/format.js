export function formatPrice(amount, currency = "INR") {
  const code = (currency || "INR").toString().toUpperCase();
  const n = Number(amount);
  if (!Number.isFinite(n)) return `${code} ${amount}`;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code.length === 3 ? code : "INR",
      maximumFractionDigits: 0,
    }).format(n);
  } catch {
    return `${code} ${n.toFixed(0)}`;
  }
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function getStoreName(url) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "Store";
  }
}
