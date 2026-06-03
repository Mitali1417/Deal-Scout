import { Sparkles, Link2, Mail, Rabbit, Shield, Bell, TrendingDown, Scale } from "lucide-react";

// ─── App identity ────────────────────────────────────────────────────────────
export const APP_NAME = "DealScout";
export const APP_TAGLINE = "Never Pay Too Much, Ever Again.";
export const APP_DESCRIPTION =
  "Compare prices across Amazon, Flipkart, Myntra & Ajio. Track products and get instant email alerts when prices drop.";

// ─── Routes ───────────────────────────────────────────────────────────────────
export const ROUTES = {
  HOME: "/",
  AUTH: "/auth",
  DASHBOARD: "/dashboard",
  COMPARE: "/compare",
  ERROR: "/error",
};

// ─── Navigation links (landing page) ─────────────────────────────────────────
export const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Compare deals", href: "/compare" },
];

// ─── Authenticated nav ────────────────────────────────────────────────────────
export const AUTH_NAV = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Compare deals", href: "/compare" },
];

// ─── How It Works steps ───────────────────────────────────────────────────────
export const STEPS = [
  {
    step: 1,
    title: "Sign in with Google",
    body: "Your tracked products and price-drop alerts are saved securely to your account.",
    icon: Sparkles,
  },
  {
    step: 2,
    title: "Search or paste a link",
    body: "Enter a product name or URL and compare prices across platforms instantly.",
    icon: Link2,
  },
  {
    step: 3,
    title: "Pick the best deal",
    body: "See all prices side by side with discounts highlighted. Track one or all of them.",
    icon: Scale,
  },
  {
    step: 4,
    title: "Get instant drop alerts",
    body: "When our daily check detects a lower price, you receive an email right away.",
    icon: Mail,
  },
];

// ─── Feature highlights ────────────────────────────────────────────────────────
export const FEATURES = [
  {
    icon: Scale,
    title: "Multi-Platform Compare",
    description:
      "Search once and see prices from Amazon, Flipkart, Myntra, and Ajio side by side — we highlight the best deal.",
  },
  {
    icon: Rabbit,
    title: "Lightning Fast",
    description:
      "Deal Scout reads live pages in seconds so prices always reflect what shoppers see right now.",
  },
  {
    icon: Shield,
    title: "Works on Any Store",
    description:
      "JavaScript-heavy storefronts and single-page apps are handled automatically — no setup needed.",
  },
  {
    icon: Bell,
    title: "Smart Alerts Only",
    description:
      "We only send you an email when the price actually drops, so your inbox stays clean.",
  },
];

// ─── Landing page stats ────────────────────────────────────────────────────────
export const STATS = [
  { value: "4+ Stores", label: "Amazon, Flipkart & more" },
  { value: "Real-time", label: "Live price extraction" },
  { value: "Best Deal", label: "Auto price comparison" },
  { value: "Free", label: "No credit card needed" },
];

// ─── Dashboard empty-state ─────────────────────────────────────────────────────
export const EMPTY_STATE = {
  icon: TrendingDown,
  title: "No products tracked yet",
  description:
    "Paste a product link above, or use Compare deals to search Amazon, Flipkart, Myntra & Ajio at once. We'll email you when prices drop.",
};

// ─── Brand colour (used in JS for recharts etc.) ───────────────────────────────
export const BRAND_COLOR = "#FA5D19";
