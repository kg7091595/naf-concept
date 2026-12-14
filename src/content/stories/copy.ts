import type { NeededKey } from "@/content/company";
import type { Locale } from "@/content/i18n";
import type { Story } from "@/components/story/framing";
import cottonseed from "./cottonseed.json";
import soyabean from "./soyabean.json";
import mustard from "./mustard.json";
import palmolein from "./palmolein.json";
import vanaspati from "./vanaspati.json";

/**
 * Text for each product's 3D scroll story. One beat per scene in the story JSON (after the intro pose).
 * Facts only from src/content/products.ts and AUDIT.md; anything unknown points to CONTENT-NEEDED.md.
 */
type Beat = { h: string; p: string };
type Lang = { alt: string[]; beats: Beat[]; brands?: { id: string; label: string }[] };
export type StoryCopy = {
  story: Story;
  posters: string;
  /** Placeholder under a beat (0-based beat index). */
  notes: Record<number, NeededKey>;
  /** A beat that lists the packs from products.ts, optionally for one brand. */
  packList?: { beat: number; brand?: string };
} & Record<Locale, Lang>;

export const stories: Record<string, StoryCopy> = {
  "cottonseed-oil": {
    story: cottonseed as unknown as Story,
    posters: "/posters/cottonseed",
    notes: { 1: "packSizes", 2: "process", 4: "cookingUse" },
    packList: { beat: 3, brand: "Viva Lite GEM" },
    en: {
      alt: [
        "Viva Lite GEM 15 kg tin of refined cottonseed oil, turned to show its front label",
        "Close view of the tin's yellow screw cap and wire handle",
        "The 15 kg tin among cotton bolls, with cottonseeds in the air around it",
        "Four packs in a row: 1 litre pouch, 5 litre jerry can, 15 litre tin and 15 kg tin",
        "Puris frying in oil in a black kadhai, with the 15 kg tin behind",
      ],
      beats: [
        { h: "The 15 kg tin", p: "Viva Lite GEM refined cottonseed oil. The label says the 15 kg tin holds 16.48 litres. The same tin is also sold as Wealthy." },
        { h: "Tin, cap and handle", p: "A square tinplate tin with a screw cap and a wire handle. The model follows the standard Indian 15 kg tin size." },
        { h: "From the cotton seed", p: "Cottonseed oil comes from the seed inside the cotton boll, once the cotton fibre has been taken off." },
        { h: "Four packs", p: "Viva Lite GEM comes in four packs, from a 1 litre pouch to a 15 kg tin." },
        { h: "Into the kadhai", p: "Light and neutral, so the food keeps its own taste. Made for frying and everyday cooking." },
      ],
      brands: [
        { id: "vivalite", label: "Viva Lite GEM" },
        { id: "wealthy", label: "Wealthy" },
      ],
    },
    hi: {
      alt: [
        "Viva Lite GEM रिफाइंड बिनौला तेल का 15 किलो टिन, सामने का लेबल दिखाते हुए",
        "टिन के पीले पेंच वाले ढक्कन और तार के हैंडल का पास से दृश्य",
        "कपास के डोडों के बीच 15 किलो टिन, चारों ओर हवा में बिनौले",
        "चार पैक एक लाइन में: 1 लीटर पाउच, 5 लीटर जैरी कैन, 15 लीटर टिन और 15 किलो टिन",
        "काली कड़ाही में तेल में तलती पूरियाँ, पीछे 15 किलो टिन",
      ],
      beats: [
        { h: "15 किलो का टिन", p: "Viva Lite GEM रिफाइंड बिनौला तेल। लेबल के अनुसार 15 किलो टिन में 16.48 लीटर तेल होता है। यही टिन Wealthy के नाम से भी बिकता है।" },
        { h: "टिन, ढक्कन और हैंडल", p: "पेंच वाले ढक्कन और तार के हैंडल वाला चौकोर टिन। मॉडल भारत के मानक 15 किलो टिन के नाप पर बना है।" },
        { h: "बिनौले से", p: "बिनौला तेल कपास के डोडे के अंदर के बीज से आता है, जब कपास का रेशा अलग कर लिया जाता है।" },
        { h: "चार पैक", p: "Viva Lite GEM चार पैक में आता है, 1 लीटर पाउच से 15 किलो टिन तक।" },
        { h: "कड़ाही में", p: "हल्का और सादा, ताकि खाने का अपना स्वाद बना रहे। तलने और रोज़ के खाने के लिए।" },
      ],
      brands: [
        { id: "vivalite", label: "Viva Lite GEM" },
        { id: "wealthy", label: "Wealthy" },
      ],
    },
  },

  "soyabean-oil": {
    story: soyabean as unknown as Story,
    posters: "/posters/soyabean",
    notes: { 0: "soyaPacks", 1: "process", 3: "bulk", 4: "cookingUse" },
    packList: { beat: 2, brand: "Uphaar" },
    en: {
      alt: [
        "Uphaar 15 kg tin of refined soyabean oil, turned to show its front label",
        "The Uphaar tin with dry soya pods on the floor and soya beans in the air around it",
        "Two Uphaar tins side by side: 15 litre and 15 kg",
        "A road tanker with a plain steel tank, shown as a small model",
        "Pakoras frying in oil in a black kadhai, with the Uphaar tin behind",
      ],
      beats: [
        { h: "The Uphaar tin", p: "Refined soyabean oil, sold as Uphaar. National Agro Foods' 2022 soyabean page lists it in 15 kg and 15 litre tins." },
        { h: "From the soya bean", p: "Soyabean oil comes from the soya bean, the seed inside these dry pods." },
        { h: "Two tins", p: "Two sizes of the square tin: 15 kg and 15 litres." },
        { h: "Loose, by tanker", p: "For bulk buyers, soyabean oil is also sold loose by tanker." },
        { h: "Into the kadhai", p: "For everyday cooking and frying." },
      ],
    },
    hi: {
      alt: [
        "उपहार रिफाइंड सोयाबीन तेल का 15 किलो टिन, सामने का लेबल दिखाते हुए",
        "उपहार टिन, नीचे सूखी सोयाबीन की फलियाँ और चारों ओर हवा में सोयाबीन के दाने",
        "उपहार के दो टिन साथ-साथ: 15 लीटर और 15 किलो",
        "सादे स्टील टैंक वाला टैंकर, छोटे मॉडल के रूप में",
        "काली कड़ाही में तेल में तलते पकौड़े, पीछे उपहार टिन",
      ],
      beats: [
        { h: "उपहार टिन", p: "रिफाइंड सोयाबीन तेल, उपहार के नाम से। National Agro Foods के 2022 के सोयाबीन पेज पर यह 15 किलो और 15 लीटर टिन में दर्ज है।" },
        { h: "सोयाबीन से", p: "सोयाबीन तेल सोयाबीन से आता है, इन सूखी फलियों के अंदर के बीज से।" },
        { h: "दो टिन", p: "चौकोर टिन के दो साइज़: 15 किलो और 15 लीटर।" },
        { h: "टैंकर में खुला", p: "थोक खरीदारों के लिए सोयाबीन तेल टैंकर में खुला भी मिलता है।" },
        { h: "कड़ाही में", p: "रोज़ के खाने और तलने के लिए।" },
      ],
    },
  },

  "mustard-oil": {
    story: mustard as unknown as Story,
    posters: "/posters/mustard",
    notes: { 1: "process", 2: "mustardPacks", 4: "cookingUse" },
    en: {
      alt: [
        "A field of flowering mustard plants",
        "Mustard plants close up, with small mustard seeds in the air",
        "A plain tin with a placeholder label: brand and pack to be confirmed",
        "A small iron tadka pan with oil, mustard seeds, dried red chillies and curry leaves",
        "A brown and cream ceramic pickle jar beside the tadka pan",
      ],
      beats: [
        { h: "A winter crop", p: "Mustard is a winter crop in Haryana. In flower, the fields turn yellow." },
        { h: "Seeds in the pod", p: "The oil comes from the small seeds inside the pods." },
        { h: "Brand and pack to confirm", p: "We found no brand or pack for National Agro Foods' mustard oil, or whether it is still made. The tin is a placeholder until they confirm." },
        { h: "For tadka", p: "Heated for tadka, with mustard seeds, dried red chillies and curry leaves." },
        { h: "And pickles", p: "And for pickles, and the sharp taste of North Indian cooking." },
      ],
    },
    hi: {
      alt: [
        "फूलों से भरा सरसों का खेत",
        "पास से सरसों के पौधे, हवा में सरसों के छोटे दाने",
        "प्लेसहोल्डर लेबल वाला सादा टिन: ब्रांड और पैक की पुष्टि बाकी",
        "लोहे का छोटा तड़का पैन: तेल, सरसों के दाने, सूखी लाल मिर्च और करी पत्ते",
        "तड़का पैन के पास भूरे और क्रीम रंग की चीनी मिट्टी की अचार की बरनी",
      ],
      beats: [
        { h: "सर्दियों की फ़सल", p: "सरसों हरियाणा में सर्दियों की फ़सल है। फूल आने पर खेत पीले हो जाते हैं।" },
        { h: "फलियों में दाने", p: "तेल फलियों के अंदर के छोटे दानों से आता है।" },
        { h: "ब्रांड और पैक की पुष्टि बाकी", p: "National Agro Foods के सरसों तेल का कोई ब्रांड या पैक नहीं मिला, न यह कि यह अभी भी बनता है। पुष्टि होने तक यह टिन सिर्फ़ एक प्लेसहोल्डर है।" },
        { h: "तड़के के लिए", p: "तड़के के लिए गर्म करें: सरसों के दाने, सूखी लाल मिर्च और करी पत्ते के साथ।" },
        { h: "और अचार", p: "और अचार के लिए, और उत्तर भारतीय खाने के तीखे स्वाद के लिए।" },
      ],
    },
  },

  palmolein: {
    story: palmolein as unknown as Story,
    posters: "/posters/palmolein",
    notes: { 0: "palmPacks", 2: "process", 3: "cookingUse" },
    en: {
      alt: [
        "A plain tin with a placeholder label: brand and pack to be confirmed",
        "An oil palm fruit bunch beside the tin",
        "The palm fruit bunch close up, with loose fruits in the air",
        "Samosas frying in oil in a black kadhai, with the tin behind",
      ],
      beats: [
        { h: "Brand to confirm", p: "Refined palmolein is listed on the old site, with no brand or pack. The tin is a placeholder until National Agro Foods confirms." },
        { h: "From the oil palm", p: "Palm oil comes from the fruit of the oil palm, which grows in bunches like this one." },
        { h: "The liquid part", p: "Palmolein is the liquid part of palm oil, separated from the more solid part." },
        { h: "For deep frying", p: "For deep frying and commercial kitchens." },
      ],
    },
    hi: {
      alt: [
        "प्लेसहोल्डर लेबल वाला सादा टिन: ब्रांड और पैक की पुष्टि बाकी",
        "टिन के पास ऑयल पाम के फलों का गुच्छा",
        "पाम के फलों का गुच्छा पास से, हवा में अलग फल",
        "काली कड़ाही में तेल में तलते समोसे, पीछे टिन",
      ],
      beats: [
        { h: "ब्रांड की पुष्टि बाकी", p: "रिफाइंड पामोलीन पुरानी साइट पर दर्ज है, पर बिना ब्रांड या पैक के। National Agro Foods की पुष्टि तक यह टिन सिर्फ़ एक प्लेसहोल्डर है।" },
        { h: "ऑयल पाम से", p: "पाम तेल ऑयल पाम के फल से आता है, जो ऐसे गुच्छों में उगता है।" },
        { h: "तरल हिस्सा", p: "पामोलीन पाम तेल का तरल हिस्सा है, जिसे गाढ़े हिस्से से अलग किया जाता है।" },
        { h: "डीप फ्राई के लिए", p: "डीप फ्राई और कमर्शियल किचन के लिए।" },
      ],
    },
  },

  vanaspati: {
    story: vanaspati as unknown as Story,
    posters: "/posters/vanaspati",
    notes: { 0: "vanaspatiPacks", 4: "cookingUse" },
    packList: { beat: 2 },
    en: {
      alt: [
        "Rass 15 kg tin of vanaspati, turned to show its front label",
        "A steel katori of vanaspati with a spoon beside it",
        "Three packs: a pouch, a poly can and a 15 kg tin",
        "A steel thali of boondi laddoos",
        "Puris frying in a black kadhai, with the Rass tin behind",
      ],
      beats: [
        { h: "Rass and Uphaar", p: "Vanaspati, sold as Rass and Uphaar according to the client's notes. Still to be confirmed. Switch the label to see both." },
        { h: "Spooned, not poured", p: "Vanaspati is a solid fat at room temperature, so it is spooned rather than poured." },
        { h: "Pouch to tin", p: "Pouches, poly cans and tins, from 500 ml to 15 kg, according to the client's notes. Sizes still to be confirmed." },
        { h: "For sweets", p: "For sweets and baking." },
        { h: "And frying", p: "And for frying." },
      ],
      brands: [
        { id: "rass", label: "Rass" },
        { id: "uphaar", label: "Uphaar" },
      ],
    },
    hi: {
      alt: [
        "रस वनस्पति का 15 किलो टिन, सामने का लेबल दिखाते हुए",
        "स्टील की कटोरी में वनस्पति, पास में चम्मच",
        "तीन पैक: पाउच, पॉली कैन और 15 किलो टिन",
        "स्टील की थाली में बूंदी के लड्डू",
        "काली कड़ाही में तलती पूरियाँ, पीछे रस का टिन",
      ],
      beats: [
        { h: "रस और उपहार", p: "वनस्पति, क्लाइंट के नोट्स के अनुसार रस और उपहार के नाम से। पुष्टि बाकी। दोनों देखने के लिए लेबल बदलें।" },
        { h: "डाला नहीं, चम्मच से", p: "वनस्पति कमरे के तापमान पर जमा रहता है, इसलिए इसे डाला नहीं, चम्मच से निकाला जाता है।" },
        { h: "पाउच से टिन तक", p: "क्लाइंट के नोट्स के अनुसार पाउच, पॉली कैन और टिन, 500 मि.ली. से 15 किलो तक। साइज़ की पुष्टि बाकी।" },
        { h: "मिठाई के लिए", p: "मिठाई और बेकिंग के लिए।" },
        { h: "और तलने के लिए", p: "और तलने के लिए।" },
      ],
      brands: [
        { id: "rass", label: "रस" },
        { id: "uphaar", label: "उपहार" },
      ],
    },
  },
};
