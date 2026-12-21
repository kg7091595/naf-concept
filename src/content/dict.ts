import type { L } from "./i18n";

/** Interface strings. Page copy lives with each page. */
export const ui = {
  concept: {
    // Must read exactly this in English (brief). Hindi is shown alongside on Hindi pages.
    en: "Concept proposal by Divora. Not the official website of National Agro Foods.",
    hi: "Divora का कॉन्सेप्ट प्रस्ताव। यह National Agro Foods की आधिकारिक वेबसाइट नहीं है।",
  },
  skip: { en: "Skip to content", hi: "सामग्री पर जाएँ" },
  menu: { en: "Menu", hi: "मेन्यू" },
  language: { en: "Language", hi: "भाषा" },
  home: { en: "National Agro Foods, home", hi: "नेशनल एग्रो फ़ूड्स, होम" },
  nav: {
    products: { en: "Products", hi: "उत्पाद" },
    supply: { en: "Bulk supply", hi: "थोक सप्लाई" },
    passport: { en: "Tanker Passport", hi: "टैंकर पासपोर्ट" },
    quality: { en: "Quality", hi: "गुणवत्ता" },
    about: { en: "About", hi: "हमारे बारे में" },
    contact: { en: "Contact", hi: "संपर्क" },
  },
  toBeSupplied: { en: "To be supplied", hi: "जानकारी बाकी" },
  toConfirm: { en: "to confirm", hi: "पुष्टि बाकी" },
  hindiReview: {
    en: "Hindi text is our draft and needs a native review before launch (CN-52).",
    hi: "हिंदी पाठ हमारा ड्राफ़्ट है; लॉन्च से पहले किसी मूल हिंदी भाषी से जाँच ज़रूरी है (CN-52)।",
  },
  demoForm: {
    en: "Demo form. Nothing you type is sent or saved.",
    hi: "डेमो फ़ॉर्म। आप जो लिखेंगे वह न भेजा जाएगा, न सहेजा जाएगा।",
  },
  requestQuote: { en: "Request a quote", hi: "कोटेशन माँगें" },
} satisfies Record<string, L | Record<string, L>>;

export const nav = [
  { href: "/products", label: ui.nav.products },
  { href: "/supply", label: ui.nav.supply },
  { href: "/passport", label: ui.nav.passport },
  { href: "/quality", label: ui.nav.quality },
  { href: "/about", label: ui.nav.about },
  { href: "/contact", label: ui.nav.contact },
];
