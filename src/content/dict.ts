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
    dealers: { en: "Dealers and bulk", hi: "डीलर और थोक" },
    kitchen: { en: "Kitchen", hi: "रसोई" },
    quality: { en: "Quality", hi: "गुणवत्ता" },
    about: { en: "About", hi: "हमारे बारे में" },
    contact: { en: "Contact", hi: "संपर्क" },
  },
  rates: { en: "Today's rates", hi: "आज के भाव" },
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
  seeRates: { en: "See today's rates", hi: "आज के भाव देखें" },
  bulkPrice: { en: "Ask for a bulk price", hi: "थोक भाव पूछें" },
  becomeDealer: { en: "Become a dealer", hi: "डीलर बनें" },
  dealerLogin: { en: "Dealer login", hi: "डीलर लॉगिन" },
} satisfies Record<string, L | Record<string, L>>;

export const nav = [
  { href: "/products", label: ui.nav.products },
  { href: "/dealers", label: ui.nav.dealers },
  { href: "/kitchen", label: ui.nav.kitchen },
  { href: "/quality", label: ui.nav.quality },
  { href: "/about", label: ui.nav.about },
  { href: "/contact", label: ui.nav.contact },
];
