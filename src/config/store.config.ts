
// =============================================================================
// CENTRAL SETTINGS: change the supermarket name, colors, labels and defaults here.
// Texts of buttons/menus/messages are in /messages/ar.json and /messages/en.json
// =============================================================================

export const storeConfig = {
  // CUSTOMIZE: Change the supermarket name here (used when the backend has no store name saved).
  name: { ar: "بدوي ماركت", en: "Badawy Market" },

  // The backend returns this name before the admin saves store settings; we treat it as "not set".
  backendDefaultName: "Badawy Market",

  // CUSTOMIZE: Change the website title and default descriptions here.
  title: { ar: "بدوي ماركت | تسوق بسهولة", en: "Badawy Market | Shop with ease" },
  description: {
    ar: "تصفح منتجات بدوي ماركت وعروضنا اليومية وتواصل معنا بسهولة.",
    en: "Browse Badawy Market products and daily offers, and contact us easily.",
  },

  // CUSTOMIZE: Replace /public/logo.svg with your logo (or change the path here).
  logoPath: "/logo.svg",

  // CUSTOMIZE: Default images used when the backend has no image.
  defaultProductImage: "/placeholder.svg",

  // CUSTOMIZE: Change the main website colors here (they become CSS variables).
  colors: {
    primary: "#0066cc",
    primaryHover: "#0052a3",
    secondary: "#003b70",
    accent: "#ffcc00",
    background: "#ffffff",
    surface: "#f5f6f8",
    text: "#222222",
    muted: "#6b7280",
    border: "#e5e7eb",
  },

  // CUSTOMIZE: Currency display. The backend returns plain numbers (EGP).
  currency: {
    symbol: { ar: "ج.م", en: "EGP" },
    // "ar-EG" shows Arabic-Indic digits (٣٥). Use "en-US" to always show 35.
    numberLocale: { ar: "ar-EG", en: "en-US" },
  },

  // CUSTOMIZE: Used only when the backend has no value saved for them.
  contactFallback: {
    phone: "",
    whatsapp: "",
    address: { ar: "", en: "" },
    facebookUrl: "",
    instagramUrl: "",
  },

  // CUSTOMIZE: Menu items. `labelKey` points to /messages/*.json
  navigation: [
    { href: "/", labelKey: "nav.home" },
    { href: "/products", labelKey: "nav.products" },
    { href: "/categories", labelKey: "nav.categories" },
    { href: "/contact", labelKey: "nav.contact" },
  ],

  // CUSTOMIZE: Sizes of lists.
  pageSize: { products: 12, featured: 8, homeProducts: 8, admin: 20 },

  // Seconds the public pages are cached before asking the backend again.
  revalidateSeconds: 60,
} as const;

export type Locale = "ar" | "en";
