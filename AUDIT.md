# Audit: National Agro Foods web presence

Prepared 13 Dec 2026 for a concept pitch. Not commissioned by or affiliated with National Agro Foods.

## How to read this

Every finding carries one of three labels:

| Label | Meaning |
|---|---|
| **seen live** | Observed directly on 13 Dec 2026 from this machine. |
| **seen in search copy** | Seen in a stored third-party copy. Here that is always the Internet Archive (Wayback Machine); the capture date is given. Pack facts in this group come from pack photos published on their own sites. |
| **not verified** | From your starting notes or inferred, with no copy I could load. Do not publish until the client confirms. |

Evidence images are in [research/archive-captures/](research/archive-captures/). Snapshot URLs are in [research/sources.md](research/sources.md).

---

## 1. Availability (problem 1)

| Host | DNS (13 Dec 2026) | What happened | Label |
|---|---|---|---|
| nationalagrofoods.com | 118.139.164.231 (GoDaddy hosting range) | Ports 80 and 443 accept a connection, then nothing. HTTPS timed out after 25 s; HTTP returned no bytes in 25 s. The in-app browser reported "closed the connection without sending a page" on both. | seen live |
| vivalite.in | same IP, 118.139.164.231 | HTTPS failed at the TLS handshake (SSL_ERROR_SYSCALL); HTTP timed out; in-app browser failed. | seen live |
| nationalagrofoods.co.in | no DNS record | Domain does not resolve. Whois: created 23 Oct 2025, expiry 23 Oct 2026. So the 2021 site's domain lapsed, was registered again in Oct 2025 by an unknown holder, and has now passed expiry. | seen live (whois); holder **not verified** |

Other whois facts (seen live): nationalagrofoods.com registered 15 Apr 2020, expires 15 Apr 2027 (GoDaddy). vivalite.in registered 3 Aug 2024, expires 3 Aug 2027 (GoDaddy).

**What it means:** the company site and the consumer-brand site sit on one server. When that server fails, as it does today, the whole business disappears from the web at once. Both use plain shared hosting with no visible uptime monitoring.

---

## 2. Sitemap

### 2.1 nationalagrofoods.com

WordPress with the Avada theme and Slider Revolution. Pages were created 10 Dec 2019. Latest stored copy: 12 Jul 2025.

| Menu | URL | Content found? | Label |
|---|---|---|---|
| Home | `/` | yes (12 Jul 2025; also 18 Dec 2021) | seen in search copy |
| About > Company Profile | `/about-us/` | yes (12 Jul 2025) | seen in search copy |
| About > Motto | `/motto/` | yes (13 Apr 2022) | seen in search copy |
| About > Vision & Mission | `/vision-mission/` | yes (20 Apr 2022) | seen in search copy |
| About > Value & Quality Management | `/value-quality-management/` | yes (13 Apr 2022) | seen in search copy |
| Products > Refined Cotton Seed Oil | `/refined-cotton-seed-oil/` | only a redirect was stored | not verified |
| Products > Refined Soyabean Oil | `/refined-soyabean-oil/` | yes (13 Apr 2022) | seen in search copy |
| Products > Palmolein | `/palmolein/` | only a redirect was stored | not verified |
| Products > Vanaspati | `/vanaspati/` | only a redirect was stored | not verified |
| Products > "Mustrad Oil" | `/mustrad-oil/` (misspelt slug) | only a redirect was stored | not verified |
| Customer Zone > Cooking Tips & Tricks | `/cooking-tips-tricks/` | only a redirect was stored | not verified |
| Customer Zone > Health Tips | `/health-tips/` | only a redirect was stored | not verified |
| Customer Zone > Recipe | `/recipe/` | only a redirect was stored | not verified |
| Greetings | URL unknown | not found | not verified |
| Contact Us | `/contact/` | yes (12 Jul 2025) | seen in search copy |

Also publicly reachable in stored copies: `/author/admin/` (exposes the WordPress login name "admin"), `/xmlrpc.php`, `/wp-json/`, `/comments/feed/`.

### 2.2 vivalite.in

One-page Bootstrap agency template. One stored copy: 13 Sep 2024.

| URL | Label |
|---|---|
| `/` (sections: hero, about, three pack sizes, "Features of Cotton Seed Oil", testimonials, vision/mission/motto/values, footer) | seen in search copy |
| `/about.html` | no stored copy: not verified |

### 2.3 nationalagrofoods.co.in

Weblink.In / ExportersIndia portal template. Stored copies: 3 Dec 2021.

Pages: Home, About Us, Brands, Gallery (two albums), Refined Cotton Seed Oil, Refined Soyabean Oil, Refined Palmolein Oil, Vanaspati Ghee, Mustard Oil, Products, Cooking Tips & Tricks, Health Tips, Recipe, Testimonials (a blank "post your testimonial" form), Current Jobs ("No Opening Yet"), Enquiry form, Contact Us, Site Map.

**Is it theirs?** Yes, as of Dec 2021: same address, same email (national2agro@gmail.com), the same Motto and Vision text word for word, and a GST number and contact person on every page. **Who holds the domain since its Oct 2025 re-registration: not verified.**

---

## 3. Content inventory

Facts the new site could use, with source and status. Nothing here goes on the site as fact until the client confirms it.

### 3.1 Company facts

| Fact | Value found | Where | Label |
|---|---|---|---|
| Name | National Agro Foods ("Manufactured, Packed & Marketed by National Agro Foods" on pack labels) | all sites, pack labels | seen in search copy |
| Other names in use | "NAF Oils" (page titles on .com), "NAF", "National Agro Food" (singular, in body copy) | .com | seen in search copy |
| Tagline | "Symbol of Trust & Purity" (in the NAF logo) | .com logo, pack | seen in search copy |
| Address | Khasra No. 269/18, 269/19, 269/22/1, Meham Bhiwani Road, Village Chang, Bhiwani, Haryana 127027 | .com contact (written "269//18" with double slashes), .co.in, pack label (single slashes) | seen in search copy |
| Email 1 | national2agro@gmail.com | .com contact (2025), .co.in (2021), pack labels (2024) | seen in search copy |
| Email 2 | customer.support@nationalagrofoods.com | vivalite.in only (2024) | seen in search copy |
| Phone / WhatsApp | **none published anywhere.** vivalite.in links `tel:(+00)67834598568`, which is a template placeholder. | vivalite.in | seen in search copy |
| GST number | 06AAOFN1159K1ZY (the "F" in the PAN part usually marks a firm rather than a company) | .co.in (2021) | seen in search copy; not checked on the GST portal |
| Contact person | "Mr. Deepak Mittal", listed as "Name of CEO" | .co.in (2021) | seen in search copy; current role not verified |
| Related listing | .co.in contact page links an ExportersIndia profile under a different name, "mittalagrooilindustries" | .co.in (2021) | seen in search copy; relationship not verified |
| Founding year | **2018** ("Year of Establishment", .co.in 2021). **2017** appears in no copy I could load. | .co.in | 2018 seen in search copy; 2017 not verified |
| Certifications | "ISO 22000:2018 Certified" and "HACCP approved" | all three sites, pack labels | the *claim* is seen in search copy; certificate, certifying body, scope and expiry not verified |
| FSSAI licence numbers | 10018064001519 on Viva Lite labels (2024 photos); **10016064000781** on a Wealthy 15 kg tin label (2020 banner image) | pack images | seen in search copy; two different numbers, neither checked on FoSCoS |
| Website printed on packs | www.nationalagrofoods.com | pack label | seen in search copy |
| Built by | .com "Design by Web Aspiration", © 2021; .co.in "Developed & Managed By Weblink.In"; vivalite.in © 2024 | footers | seen in search copy |

### 3.2 Products, brands and packs

| Product | Brand(s) | Packs | Label |
|---|---|---|---|
| Refined cottonseed oil | **Viva Lite GEM** | 1 L pouch, 5 L jerry can, 15 L tin, 15 kg tin | seen in search copy (vivalite.in 2024, with pack photos) |
| Refined cottonseed oil | **Wealthy** ("Wealthy Fit" on the tin) | 15 kg tin | seen in search copy (banner image uploaded 2020) |
| Refined soyabean oil | "Viva Lite Health" | 15 kg tin, 15 L tin, 5 L can, 1 L pouch | seen in search copy (.com 2022, text only; no pack photo) |
| Refined soyabean oil | Uphaar | 15 kg tin, 15 L tin | seen in search copy (.com 2022) |
| Refined soyabean oil | loose | "We sell soyabean oil loose in tankers also" | seen in search copy (.com 2022) |
| Palmolein | none named | none found | not verified |
| Vanaspati | Rass, Uphaar | pouches, poly cans, tins from 500 ml to 15 kg; loose by tanker (your notes) | not verified (no stored vanaspati page). The .co.in template lists "Glass Jar, Plastic Jar, Plastic Packet". |
| Mustard oil | none named | none found; only template fields ("Organic", "Purity 100%") | not verified, including whether it is still made |

Brand marks seen (all low-resolution raster images; no vectors): NAF roundel (sun, leaves, water lines, green/red/yellow), Viva Lite (purple script, yellow swoosh, cartoon chef), Uphaar (Devanagari "उपहार", red and black, "Symbol of Purity"), Wealthy (maroon Devanagari-style Latin lettering), Rass (green script). Four brands, four unrelated visual styles.

### 3.3 Label facts (most reliable source we have)

From the photo of a **Viva Lite GEM 15 kg tin** on vivalite.in (packed 27 Jul 2024). Seen in search copy.

- Ingredients: refined cottonseed oil, permitted antioxidant (TBHQ), vitamin A, vitamin D. Fortified (+F logo).
- Approximate composition per 100 g: energy 900 kcal; carbohydrate 0 g; protein 0 g; cholesterol 0 g; **saturated fatty acids 24 g**; monounsaturated 22 g; polyunsaturated 54 g; trans fatty acid not more than 2%; vitamin A 750 mcg; vitamin D 5 mcg. The label adds that values may vary by season, region and crop.
- "Free from argemone oil". "Not to be sold loose". Best before 9 months from packaging.
- Net contents: 15 kg (16.484 L). That gives about 0.91 kg per litre, so a 15 L tin holds roughly 13.65 kg. This is useful for the bulk calculator, sourced from their own label.
- Also printed: "An ISO 22000:2018 Certified Co.", a HACCP badge, the address and the gmail address. The MRP, batch number and dates in the photo are out of date and must not be reused.

The **Wealthy 15 kg** label (2020 image) shows the same net-content line, "Free from argemone oil" and TBHQ, plus the different FSSAI number above.

### 3.4 Reusable text

| Text | Where | State | Label |
|---|---|---|---|
| Motto, Vision, Mission, Values | .com, .co.in, vivalite.in (identical) | usable after a copy edit. "Trust and respective" should read "respect"; "new products with esteem health benefits" is a health promise and should go. | seen in search copy |
| Product descriptions (cottonseed, soyabean, palmolein, vanaspati) | .com home | short and generic; some wording is risky (section 4.4) | seen in search copy |
| 11 cooking tips | .co.in | generic kitchen tips; fine as a starting point, better rewritten | seen in search copy |
| Recipes: samosa, pakora, shahi paneer | .co.in | **do not reuse.** They name other companies' oils ("Shan Refied Palm oil") and read as copied from other sites. | seen in search copy |

---

## 4. Problems

### 4.1 Fragmented identity (problem 2)

| | nationalagrofoods.com | vivalite.in | nationalagrofoods.co.in |
|---|---|---|---|
| Calls itself | "NAF Oils" / "National Agro Foods - Bhiwani" | "Viva lite is a ISO 22000:2018 Certified … Company" (the brand presented as the company) | "National Agro Foods" |
| Email | national2agro@gmail.com | customer.support@nationalagrofoods.com | national2agro@gmail.com |
| Phone | none | placeholder `(+00)67834598568` | none |
| Brands shown | 4 brand images, none named in the text | Viva Lite only | none named |
| Built by / year | Web Aspiration, © 2021 | template, © 2024 | Weblink.In, 2021 |
| Status today | down (seen live) | down (seen live) | domain does not resolve (seen live) |

Three builders, three templates, two emails, no phone number. A buyer who finds one site cannot tell that the others belong to the same company. The pack labels point to the .com and a gmail address.

### 4.2 Visible errors (problem 3)

| Error | Should be | Where | Label |
|---|---|---|---|
| Mustrad Oil (menu, footer, URL `/mustrad-oil/`) | Mustard Oil | .com 2022 and 2025 | seen in search copy |
| Palmoelin Oil (footer) | Palmolein | .com 2025 | seen in search copy |
| Vansapati (footer) | Vanaspati | .com 2025 | seen in search copy |
| Cholestrol, Blanced, self life | Cholesterol, Balanced, shelf life | your notes; not in any copy I could load (probably on the missing product pages) | not verified |
| "National Agro Food is a ISO 22000:2018…" | National Agro Foods is an ISO 22000:2018… | every site | seen in search copy |
| "spinning mils … to make thread and then cloths" | mills … cloth | .com home 2025 | seen in search copy |
| "having brands , , & to supply" | brand names are images placed inside the sentence, so the text reads empty | .com home and about | seen in search copy |
| "trust and respective" | respect | Vision, all sites | seen in search copy |
| "Refied Palm oil", "linoelic", "iis" | Refined, linoleic, is | .co.in | seen in search copy |
| "More than 1000+ company are using our oil" | grammar, and an unverified number | vivalite.in | seen in search copy |
| **Other companies' brand names in their copy:** "Food Cooked in **Manik** Refined Soyabean Oil", "**Maanik**", "Heat **Shan** Refied Palm oil" | copied text | .com soyabean page 2022; .co.in 2021 | seen in search copy |
| "Sampoorna Poashan" on the pack | Poshan (FSSAI's fortification line) | 5 L and 15 kg Viva Lite labels | seen in search copy (packaging, outside the website) |

### 4.3 Template leftovers that cost trust

- Two testimonials, "Rozy" and "Harun", with **identical** text that praises "their products" in the third person. They look like placeholders. (vivalite.in 2024, seen in search copy)
- "1 K+ … Active Users are connected with us" and "More than 1000+ company are using our oil": no source. (vivalite.in, seen in search copy)
- The placeholder phone number above.
- The Viva Lite hero image carries visible **"pngtree" watermarks** in the oil splash and clouds, so a stock asset was used without a licence. (vivalite.in, seen in search copy; see `research/archive-captures/vivalite-hero-with-pngtree-watermark_…png`)
- The vanaspati product image is a generic stock photo of a spoon in a jar. (.com, seen in search copy)

### 4.4 Risky claims (problem 4)

**Verified rule text** (FSSAI compendium of the Advertising and Claims Regulations, version of 16 Nov 2021):
- Regulation 10(1): no claim may refer to a food's suitability for the *prevention, alleviation, treatment or cure* of a disease, disorder or physiological condition, unless another regulation specifically permits it.
- Regulation 11: reduction-of-disease-risk claims outside those defined in the regulations need prior FSSAI approval.
- **Schedule IIA** lists the only claim wordings pre-approved for edible oils. For cottonseed oil: "Rich in Omega-6 PUFA (linoleic acid)", "Linoleic acid is an essential fatty acid that helps to maintain normal blood cholesterol levels", "Contains tocopherols which are natural antioxidant". "Rich" and "Contains" must also meet the Schedule I thresholds, which needs lab data.
- Regulation 9 / Schedule V restrict words such as "pure", "natural" and "fresh".

**Verified rule text** (FSSAI Prohibition and Restrictions on Sales compendium, version XI, 2 Apr 2025):
- 2.3.4(21): foods that use edible oils or fats as an ingredient may not contain more than **2% industrial trans fatty acids** by mass of total oils/fats, from 1 Jan 2022. FSSAI-hosted reports describe the same 2% cap for oils and fats themselves, vanaspati included. I did not check the standards text for that part.
- 2.3.15(4): no colour resembling ghee may be added to hydrogenated vegetable oil.

| Claim | Where | Label | Problem | What the new site does |
|---|---|---|---|---|
| Cottonseed: "**No Saturated Fat**" | .co.in product page, Dec 2021 | seen in search copy | **False by their own label**, which says 24 g saturated fat per 100 g | dropped |
| Cottonseed: "Reducing Heart Disease", "**Prevents Blood Coagulation**", "Helps Fighting Anti-Aging Process", "Enhanced Blood Circulation", "Reducing Blood Cholesterol Levels" | .co.in, Dec 2021 | seen in search copy | disease and physiological claims (Reg 10) | dropped |
| Cottonseed: "Heart-Healthy", "Skin Benefits", "Natural Preservative", "Rich in Nutrients" | vivalite.in, 2024 | seen in search copy | health claims; "natural" wording | dropped |
| Viva Lite 1 L pouch: "Boost Immune System", "Reduces Blood Cholesterol", "Best Ever & Healthy Oil" | pack photo, vivalite.in | seen in search copy | label claims outside Schedule IIA wording | not shown; concept labels carry no claims. Flag to the client as a packaging risk. |
| "Healthy Oil Wealthy Life!", "Be HEALTHY" | .com banners | seen in search copy | health slogans | dropped |
| Soyabean: "decreases the chance of heart attacks and strokes", "can reduce dangerous cholesterol levels", "Is absorbed less in food" | .com 2022, .co.in 2021 | seen in search copy | disease claims; unsubstantiated | dropped |
| Soyabean: "**High In Protein**" | .co.in 2021 | seen in search copy | false; their own table says protein 0 g | dropped |
| Mustard: "helps to stay away from coronary heart diseases", "reduce hair fall", "protects teeth from germs", "stimulates digestion" | .co.in health tips 2021 | seen in search copy | disease and physiological claims | dropped |
| Palm oil: "increases the metabolic rate", "reddish in color" | .co.in 2021 | seen in search copy | physiological claim; refined palmolein is not red | dropped |
| "Cultivation Type: **Organic**" (cottonseed, mustard) | .co.in 2021 | seen in search copy | an organic claim needs organic certification; none shown | dropped unless certified |
| "Purity 99.99%", "100%", "Complete Purity" | .co.in 2021 | seen in search copy | "pure" wording is restricted and the figure is untestable | dropped |
| Palmolein "Monounsaturated fat 6 g/100 g" | .co.in 2021 | seen in search copy | almost certainly wrong (template field) | dropped |
| Vanaspati "made from **partially-hydrogenated** … oils" | .com home 2025 | seen in search copy | partial hydrogenation is the main source of industrial trans fat; a cap of 2% applies | describe the process only after the client confirms how it is made and what its trans-fat test shows |
| "ISO 22000:2018 Certified", "HACCP approved" | everywhere | seen in search copy | fine if true; we have no certificate | shown as "to be confirmed" until the certificate is supplied |
| Testimonials, "1K+ users", "1000+ companies" | vivalite.in | seen in search copy | unverifiable endorsements | dropped |

**Rule for the concept:** no health or disease claims at all. Product copy covers taste, cooking use, pack, process and label facts the client confirms. Schedule IIA wording can be added later, once the client supplies lab reports and approves.

### 4.5 Weak selling path (problem 5)

- .com: one contact form (Contact Form 7, with a redirect plugin) and a gmail address. No phone, no WhatsApp, no way to choose a product, pack or quantity. (seen in search copy)
- vivalite.in: no form at all; a placeholder phone; two "GET STARTED" buttons; a "Contact us" block with a village name and an email. (seen in search copy)
- .co.in had "Get Best Quote" forms with quantity and "purpose" fields: the closest thing to a bulk enquiry path. It is gone. (seen in search copy)
- Bulk and tanker supply is mentioned in one sentence on the soyabean page and nowhere else. (seen in search copy)

### 4.6 Design

- .com is a stock Avada layout: full-width Revolution Slider with four 1920×600 PNG banners, then a grid of four product cards. Nothing about it is specific to Haryana, oil or this company. (seen in search copy)
- vivalite.in is an agency template; asset names such as `agen2.png` and `man01.png` are template leftovers. (seen in search copy)
- Brand identity is split: the NAF roundel (green, red, yellow), Viva Lite (purple and sky blue with a cartoon chef), Uphaar (red and black Devanagari), Wealthy (maroon), Rass (green). There is no family system tying the brands to the company. (seen in search copy)
- Logos exist only as small rasters. The 2023 NAF logo file is 265×54 px. (seen in search copy)
- The real material is strong and unused: tin and HDPE packs, cotton bolls on the label, Bhiwani's mustard and cotton belt.

### 4.7 Mobile

- .com and vivalite.in declare a responsive viewport. (seen in search copy)
- .co.in sets `maximum-scale=1`, which blocks pinch zoom. (seen in search copy)
- Actual phone rendering could not be checked: the live sites are down and I did not open archive pages in a browser. **Not verified.**

### 4.8 Speed

From the stored HTML (seen in search copy). Real load times are not verified because the sites are down.

- .com home: Avada plus Slider Revolution 6.7.31 plus jQuery. The hero is a slider of 1920×600 PNGs (one is 216 KB); none of the 12 images use lazy loading; the social preview image is a 300×200 JPEG.
- vivalite.in: 13 script files, 8 stylesheets (Bootstrap, Font Awesome Pro, Swiper, WOW, Magnific Popup, Nice Select, Ion Range Slider and more). Product shots are full-size PNGs of 290–565 KB (for example 1844×1926 px). No lazy loading.

### 4.9 SEO

- Page titles disagree: "National Agro Foods - Bhiwani" on the home page, "… - NAF Oils" on inner pages, plain "Viva lite" on vivalite.in. (seen in search copy)
- .com meta descriptions are auto-generated from body text and start with "NATIONAL AGRO FOODS" and blank lines. vivalite.in's description is empty. (seen in search copy)
- Structured data on .com: WebPage, ImageObject, BreadcrumbList and WebSite only. No Organization, LocalBusiness or Product. (seen in search copy)
- The canonical URL is `http://`, not `https://`. In July 2025 the home page was served over plain HTTP without a redirect. (seen in search copy)
- The same Motto, Vision and About text appears on three domains, so search engines see duplicate content. (seen in search copy)
- Product pages target "manufacturer supplier in Bhiwani" keywords (.co.in) but are now gone, along with whatever ranking they had. (seen in search copy)
- Today all three hosts return nothing, so search engines will drop them over time. (seen live)

### 4.10 Accessibility

- Brand names are images inside a sentence, some with empty `alt`, so a screen reader reads "having brands , , &". (seen in search copy)
- The HACCP/ISO badge image has `alt=""`. The certification also appears as footer text. (seen in search copy)
- The About page has two `<h1>`s; .co.in's `<h1>` is "Welcome to our Website". (seen in search copy)
- .co.in blocks zoom (section 4.7). (seen in search copy)
- Contrast and keyboard use could not be tested. (not verified)

### 4.11 Security and upkeep

- `/author/admin/` exposes the administrator username; `xmlrpc.php` is reachable. (seen in search copy, 2022)
- In 2022 the site ran WordPress 5.4.8 and jQuery 1.12.4, both years out of date then. The 2025 copy shows updated plugins. (seen in search copy)
- Where contact-form submissions go is unknown. (not verified)

---

## 5. What the new site must do

1. One domain, one identity: National Agro Foods as the parent; Viva Lite, Wealthy, Uphaar and Rass as its brands. One phone, one WhatsApp, one email on every page.
2. Static hosting on a CDN (Vercel), so the site cannot go down with a shared server.
3. Product facts from the client's current labels and lab reports, shown as real HTML text. No template fields, no health claims.
4. A fast path for bulk and dealer buyers: product, pack and quantity to an enquiry in under a minute.
5. Clean SEO: one canonical HTTPS domain, per-page titles and descriptions, Organization and Product structured data, and 301 redirects from every old URL in section 2.
6. Every image either owned by the client or rendered by us. No watermarked stock.
