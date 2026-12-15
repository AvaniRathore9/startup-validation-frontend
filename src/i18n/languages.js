export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", dir: "ltr" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", dir: "ltr" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", dir: "ltr" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", dir: "ltr" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", dir: "ltr" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", dir: "ltr" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "es", name: "Spanish", nativeName: "Español", dir: "ltr" },
  { code: "fr", name: "French", nativeName: "Français", dir: "ltr" },
  { code: "de", name: "German", nativeName: "Deutsch", dir: "ltr" },
  { code: "ar", name: "Arabic", nativeName: "العربية", dir: "rtl" },
];

export const LANGUAGE_MAP = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((lang) => [lang.code, lang])
);

export function normalizeLanguageCode(code) {
  const clean = String(code || "en").trim().toLowerCase();
  return LANGUAGE_MAP[clean] ? clean : "en";
}

export function getLanguageMeta(code) {
  return LANGUAGE_MAP[normalizeLanguageCode(code)] || SUPPORTED_LANGUAGES[0];
}

// Instant built-in seeds for top navigation/auth controls so switching feels immediate.
export const SEEDED_TRANSLATIONS = {
  hi: {
    "Features": "विशेषताएँ",
    "How It Works": "यह कैसे काम करता है",
    "Pricing": "मूल्य योजना",
    "Sign In": "साइन इन करें",
    "Get Started Free": "मुफ़्त शुरू करें",
    "Validate Your Idea Free": "अपना आइडिया मुफ़्त जांचें",
    "Sign In to Workspace": "वर्कस्पेस में साइन इन करें",
    "Create Free Account": "मुफ़्त खाता बनाएँ",
    "Welcome back": "वापस स्वागत है",
    "Welcome,": "स्वागत है,",
    "Welcome": "स्वागत है",
    "Back to home": "होम पर वापस जाएँ",
    "Remember me": "मुझे याद रखें",
    "Category": "श्रेणी",
    "Profile Information": "प्रोफ़ाइल जानकारी",
    "Core Info": "मुख्य जानकारी",
    "Market Understanding": "बाज़ार की समझ",
    "Save Preferences": "प्राथमिकताएँ सहेजें",
    "Security & Password": "सुरक्षा और पासवर्ड",
    "Create your account": "अपना खाता बनाएँ",
    "Create Account": "खाता बनाएँ",
    "Overview": "ओवरव्यू",
    "My Ideas": "मेरे आइडियाज",
    "Market Research": "मार्केट रिसर्च",
    "Competitors": "प्रतिस्पर्धी",
    "Analytics": "एनालिटिक्स",
    "Reports": "रिपोर्ट्स",
    "User Profile": "यूज़र प्रोफ़ाइल",
    "Subscription": "सब्सक्रिप्शन",
    "Settings": "सेटिंग्स",
    "Language": "भाषा",
    "Workspace": "वर्कस्पेस",
    "Sign out": "साइन आउट",
    "Logout": "लॉग आउट",
    "Coming Soon": "जल्द आ रहा है",
    "Premium Plan": "प्रीमियम प्लान",
    "Free Plan": "फ्री प्लान",
    "Current Plan": "वर्तमान प्लान",
    "Manage Users": "यूज़र्स प्रबंधन",
    "Submitted Ideas": "सबमिट किए गए आइडियाज",
  },
};
