# Decisions

Answers to the Phase 1 questions, 13 Dec 2026.

| # | Question | Decision |
|---|---|---|
| 1 | Who pitches | Agency **Divora**, pitched by **Divyansh Khattar**. Kartik builds and does not appear. No fixed pitch date, so timelines use relative weeks. |
| 2 | Standout feature | **Dealer Rate Board** (spec below) |
| 3 | Main audience | **Dealers** |
| 4 | Brands | **All four**: Viva Lite, Wealthy, Uphaar, Rass, under National Agro Foods |
| 5 | Logos and artwork | **None supplied.** Use the archived NAF logo raster small in the header, marked as the old file. 3D packs carry new concept labels marked "Concept label": brand and product name only; no claims, licence numbers or nutrition table. No redrawn logos. |
| 6 | Language | **Full English / Hindi switch** on every page. Hindi is drafted by us and marked for native review (CN-52). |
| 7 | WhatsApp | **No real number.** Everything is shown on an in-page phone mock-up; nothing is sent. |
| 8 | Hosting | Deployed on Vercel at https://naf-concept.vercel.app (15 Dec 2026), linked to the GitHub repo so every push to `main` redeploys. Open to anyone with the link: Kartik removed the passcode gate and Vercel sign-in protection. Still `noindex` (meta tag, `X-Robots-Tag` header and `robots.txt`) and still carries the concept banner. |
| 9 | Before and after | Our call: Internet Archive captures of the old sites, each labelled with its capture date, plus today's "can't connect" screen. |
| 10 | Vercel project and repo | Vercel project `naf-concept` in the Hackstreet Boys team. Kartik asked (15 Dec 2026) for the GitHub repo to be public under the MIT licence; the licence covers the code only (see LICENSE and NOTICE). |

> **Replaced (21 Dec 2026):** the company supplies food manufacturers, not dealers. The Dealer Rate Board, dealer pages, public sample rates and Kitchen page have been removed from the site. The main audience is now factory purchase and quality teams. The spec below is kept only as history.
>
> **New standout feature (chosen 21 Dec 2026): the Tanker Passport.** One page per bulk tanker, opened by a QR code: lab results checked against the buyer's own limits, seal numbers, last three loads, wash record and weight, then accept or raise a query at the gate.
> - It runs on sample data in the browser and sends nothing. Data: `src/content/passport.ts`.
> - Not known yet: whether National Agro Foods tests each lot and keeps these records (CN-57, CN-58). Do not present it as something they do today.
> - Only soyabean oil and vanaspati are shown by tanker; the other oils are to be confirmed (CN-56).
> - Retail packs (pouches and jerry cans) are removed from the text, labels, models and still images. Only 15 kg and 15 L tins and tankers remain.
> - The QR codes use `SITE_URL`, so they open the live site only when that is set in the build.
> - Live version: needs logins, a database and someone at the plant to enter each load.

## Dealer Rate Board: concept spec

**Who sees what**
- Public pages: a "Dealers: see today's rates" entry point and a "Become a dealer" enquiry. No prices are public.
- Dealer area, behind a dealer login (demo: one sample dealer, with its passcode shown on the login screen).

**Dealer view**
1. **Today's rate card:** every product × brand × pack with a rate per pack, the change since the last update (up, down or same) and a stock flag (in stock / limited / out). A "Rates published at 9:40 am" stamp sits on top. If rates are more than 24 hours old, the card says so plainly and asks the dealer to confirm before ordering.
2. **30-day movement:** a small chart per product.
3. **Order at today's rate:** tap quantities on the rate card and see totals (packs, kg, litres, value at the displayed rate). Whether rates include GST and freight is marked "to confirm" (CN-32). The result is a numbered order request formatted for WhatsApp, shown on the phone mock-up. Nothing is sent.
4. **Rate-change nudge:** shown in the mock-up as the message a dealer would receive. A real version needs either a WhatsApp Business account or a manual broadcast list; that is the client's choice later.

**Staff view**
- An "Update rates" screen built for a phone: one row per pack, a number field, and one Publish button. The target is under a minute a day. In the demo, changing a rate here updates the dealer card and flips its arrow live, which is the 60-second moment for the founder.

**Data in the demo**
- Every rate, stock flag and chart point is **sample data**, labelled on screen: "Sample rates for demonstration. Not real prices."
- Pack sizes come from the client's own packs. Totals in kg and litres use their label's ratio (15 kg = 16.484 L for cottonseed); other oils are marked "to confirm".

**What the client must accept** (to say in the proposal)
- Someone publishes rates every working day, or whenever a rate changes.
- A live version needs a small database and dealer logins: a modest monthly hosting cost and a short setup phase after approval. The concept itself runs entirely in the browser.

**60-second demo**
"Open the link and tap *Dealer login*. This is what your dealer in Rohtak sees at 9:40 am: today's rate for every pack, what moved since yesterday, and what's in stock. Tap 40 Viva Lite 15 kg tins and 20 Uphaar 15 L tins, then *Order at today's rate*. This is the message your sales phone receives. Now switch to *Update rates*, the screen your office uses, and raise the 15 kg tin by ₹20. Back on the dealer card it has already changed, with the arrow up, and every dealer gets this nudge."
