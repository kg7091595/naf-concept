import type { L } from "./i18n";

/**
 * Company facts. Each one says where it came from. Nothing here is invented:
 * where a fact is missing the site shows a placeholder with its CONTENT-NEEDED id.
 */
export const company = {
  name: { en: "National Agro Foods", hi: "नेशनल एग्रो फ़ूड्स" } satisfies L,
  /** Printed on the 2024 Viva Lite GEM label and the old .com contact page. Format to confirm (CN-08). */
  address: {
    en: "Khasra No. 269/18, 269/19, 269/22/1, Meham Bhiwani Road, Village Chang, Bhiwani, Haryana 127027",
    hi: "खसरा नं. 269/18, 269/19, 269/22/1, महम भिवानी रोड, गाँव चांग, भिवानी, हरियाणा 127027",
  } satisfies L,
  addressParts: {
    streetAddress: "Khasra No. 269/18, 269/19, 269/22/1, Meham Bhiwani Road, Village Chang",
    addressLocality: "Bhiwani",
    addressRegion: "Haryana",
    postalCode: "127027",
    addressCountry: "IN",
  },
  place: { en: "Village Chang, Bhiwani, Haryana", hi: "गाँव चांग, भिवानी, हरियाणा" } satisfies L,
  /** The tagline in their logo. */
  tagline: { en: "Symbol of Trust & Purity", hi: "Symbol of Trust & Purity" } satisfies L,
  brands: ["Viva Lite", "Wealthy", "Uphaar", "Rass"],
};

/** Placeholders the site shows until the client supplies the fact. Ids match CONTENT-NEEDED.md. */
export const needed = {
  phone: { id: "CN-01", label: { en: "Sales phone number", hi: "बिक्री फ़ोन नंबर" } },
  whatsapp: { id: "CN-02", label: { en: "WhatsApp Business number", hi: "WhatsApp बिज़नेस नंबर" } },
  email: { id: "CN-03", label: { en: "Email address to publish", hi: "प्रकाशित करने के लिए ईमेल" } },
  founded: { id: "CN-04", label: { en: "Year the company was founded", hi: "स्थापना का वर्ष" } },
  people: { id: "CN-06", label: { en: "Founders and partners, if they want to be named", hi: "संस्थापक और साझेदार, यदि वे नाम देना चाहें" } },
  map: { id: "CN-09", label: { en: "Map pin for the plant", hi: "प्लांट का मैप पिन" } },
  iso: { id: "CN-10", label: { en: "ISO 22000:2018 certificate: body, number, scope, expiry", hi: "ISO 22000:2018 प्रमाणपत्र: संस्था, नंबर, दायरा, समाप्ति" } },
  haccp: { id: "CN-11", label: { en: "HACCP certificate: body, number, expiry", hi: "HACCP प्रमाणपत्र: संस्था, नंबर, समाप्ति" } },
  fssai: { id: "CN-12", label: { en: "Current FSSAI licence number", hi: "वर्तमान FSSAI लाइसेंस नंबर" } },
  labReports: { id: "CN-28", label: { en: "Lab reports per product", hi: "हर उत्पाद की लैब रिपोर्ट" } },
  process: { id: "CN-29", label: { en: "How the oil is refined, and plant photos", hi: "तेल कैसे रिफाइन होता है, और प्लांट की तस्वीरें" } },
  bulk: { id: "CN-30", label: { en: "Tanker sizes, minimum order, delivery area, lead time", hi: "टैंकर साइज़, न्यूनतम ऑर्डर, डिलीवरी क्षेत्र, समय" } },
  regions: { id: "CN-31", label: { en: "Regions where dealers are supplied", hi: "किन क्षेत्रों में डीलरों को सप्लाई" } },
  rateTerms: { id: "CN-32", label: { en: "Whether rates include GST and freight", hi: "भाव में GST और भाड़ा शामिल है या नहीं" } },
  packSizes: { id: "CN-44", label: { en: "Real pack sizes, caps and seals", hi: "पैक के असली नाप, ढक्कन और सील" } },
  motto: { id: "CN-50", label: { en: "Approved motto, vision and mission text", hi: "मंज़ूर किया हुआ मोटो, विज़न और मिशन" } },
  recipes: { id: "CN-51", label: { en: "Recipes they own, or approval for new ones", hi: "उनकी अपनी रेसिपी, या नई रेसिपी की मंज़ूरी" } },
  soyaPacks: { id: "CN-22", label: { en: "Soyabean: current brands and packs", hi: "सोयाबीन: वर्तमान ब्रांड और पैक" } },
  palmPacks: { id: "CN-23", label: { en: "Palmolein: brand, packs and uses", hi: "पामोलीन: ब्रांड, पैक और उपयोग" } },
  vanaspatiPacks: { id: "CN-24", label: { en: "Vanaspati: brands, packs, how it is made", hi: "वनस्पति: ब्रांड, पैक, कैसे बनता है" } },
  mustardPacks: { id: "CN-25", label: { en: "Mustard oil: still made? Brand and packs", hi: "सरसों तेल: क्या अभी बनता है? ब्रांड और पैक" } },
  cookingUse: { id: "CN-55", label: { en: "Approved cooking uses for each oil", hi: "हर तेल के मंज़ूर किए गए खाना पकाने के उपयोग" } },
} as const;

export type NeededKey = keyof typeof needed;
