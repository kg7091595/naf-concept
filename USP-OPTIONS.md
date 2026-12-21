# Phase 1A: the standout feature

> **Out of date (21 Dec 2026):** these options were written for a dealer business. See the note in [DECISIONS.md](DECISIONS.md).

> **Decision (13 Dec 2026): C, the Dealer Rate Board.** It overrides the recommendation below. The spec is in [DECISIONS.md](DECISIONS.md).

What a founder of a regional oil business worries about: dealer orders that arrive as vague phone calls, buyers' trust, refilled or look-alike tins, daily price swings, and shelf space against national brands. Three ideas follow, then a recommendation.

---

## A. Bulk Order Desk (recommended)

A buyer picks **product, brand, pack and quantity** in four taps. The page shows live totals: number of packs, total kg, total litres, and a picture of the load stacking up tin by tin. They add buyer type (dealer, retailer, hotel or caterer, industrial user, tanker), district and when they need it. One button turns it into a clean, numbered enquiry ready for WhatsApp or email.

- **Dealer reorder link:** the order becomes a short link. A dealer saves it and reorders the same mix in two taps next month.
- **No prices on the site.** Rates move daily, so the sales team replies with today's rate. That keeps upkeep at zero and keeps prices away from competitors.
- **Joined to the 3D stories:** every product story ends with "Get a bulk price", which opens the Order Desk with that product already chosen.

| | |
|---|---|
| Founder's benefit | Every enquiry arrives complete (what, how much, where, who) on the phone the team already uses. Quotes go out the same day. Dealers reorder without a phone call. Answers problem 5 directly. |
| What they must do | Give one WhatsApp number and confirm the pack list once. Nothing daily. |
| Build effort | About 2 to 3 days. Runs in the browser with no database. In real use the message opens in WhatsApp on the buyer's own phone; nothing is stored on a server. |
| Facts it needs | Pack sizes (already printed on their packs) and the kg-to-litre ratio from their own label: 15 kg = 16.484 L for cottonseed. Ratios for other oils stay marked "to confirm". |
| Demo mode | Nothing is sent. A phone mock-up shows the message exactly as their sales WhatsApp would receive it. |

**60-second demo:** "Open the link on your phone. Tap *Bulk price*. Cottonseed, Viva Lite, 15 kg tin. Slide to 300 tins and watch the load fill up: 4,500 kg. Choose Dealer and Rohtak, tap *Send*. This is the message your sales phone receives: product, pack, quantity, total weight, district, reference NAF-1213-0042. Tap *Save reorder link*. That's what a dealer keeps for next month."

---

## B. Pack Check

A buyer scans the QR code, or types the batch number, from a tin or pouch. The page shows that batch's product, pack, packing date and best-before date. A "Report a suspicious pack" button sends a photo and the district to the company.

| | |
|---|---|
| Founder's benefit | A visible stand against refilled tins and look-alikes. Dealers can show a buyer that stock is genuine. Reports show where fakes turn up. |
| What they must do | Upload every production batch (batch number, product, pack, date), daily or per run. Real protection needs a unique code on each pack, which is a change to the packing line. |
| Build effort | About 3 to 4 days, plus a batch-upload routine. |
| Weakness | With batch numbers alone, a copied number passes the check. It only works if staff keep the batch list current. |
| 60-second demo | Type a sample batch, see the batch card, tap Report and see the report preview. |

---

## C. Dealer Rate Board

A dealer-only page with today's rate for each pack, in-stock flags and a 30-day rate chart. Dealers get a WhatsApp nudge when a rate changes.

| | |
|---|---|
| Founder's benefit | Fewer "what's today's rate?" calls. Dealers see a transparent, professional supplier. |
| What they must do | Someone updates rates every day, or at every change, and manages dealer logins. |
| Build effort | About 3 days, plus a login and an admin screen. |
| Weakness | Daily upkeep. Depends on price data we don't have. Publishing rates is a commercial decision; competitors could see them. |
| 60-second demo | Log in as a sample dealer, see the rates and chart, change one rate, watch the nudge appear. |

---

## Recommendation: A, the Bulk Order Desk

- It is the only one of the three that works fully in the demo with sample data **and** needs no daily upkeep afterwards.
- It depends only on facts already printed on their own packs.
- It solves the problem the brief names (no quick way to choose product, pack and quantity), and the founder sees the result where the team already works: WhatsApp.
- B and C can be offered later as paid add-ons once the client trusts you, because both need data only the client can keep current.
