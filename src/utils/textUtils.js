export function decodeHtmlEntities(value) {
  if (value == null) return "";
  const str = String(value);
  if (!str.includes("&")) return str;
  if (typeof document !== "undefined") {
    const el = document.createElement("textarea");
    el.innerHTML = str;
    return el.value;
  }
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&apos;/g, "'");
}

export function formatEnumLabel(value) {
  if (!value) return "";
  const map = {
    ITUNES_APPS: "App Store India",
    INDIA_NEWS: "Google News India",
    WIKIPEDIA: "Wikipedia",
    STACK_EXCHANGE: "Stack Exchange",
    DUCKDUCKGO: "DuckDuckGo",
    OPENALEX: "OpenAlex Research",
    HACKER_NEWS: "Hacker News",
    OSM_OVERPASS: "OpenStreetMap",
    OSM_CACHE: "OSM Cache",
    OSM_API_V06: "OpenStreetMap",
    PHOTON_OSM: "Photon OSM",
    GROCERY_SUPERMARKET: "Grocery & Supermarkets",
    RESTAURANT_CAFE: "Restaurants & Cafes",
    CLOTHING_RETAIL: "Clothing & Retail",
    HOSPITAL_CLINIC: "Hospitals & Clinics",
    SCHOOL_COLLEGE: "Schools & Colleges",
    BANK_ATM: "Banks & ATMs",
    SALON_BEAUTY: "Salons & Beauty",
    HOTEL_ACCOMMODATION: "Hotels & Accommodation",
    OFFICE_OTHER: "Offices & Services",
  };
  if (map[value]) return map[value];
  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
