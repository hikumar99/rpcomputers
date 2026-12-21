# RP Computers website

A static website for RP Computers (Ameerpet, Hyderabad). Plain HTML, CSS, and JS with zero runtime dependencies and no build step required for Cloudflare Pages.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: hero, everyday devices strip, weighted service categories, plain-English symptom selector, how it works & policies, business offers, about & Hyderabad coverage, FAQ, booking form |
| `services.html` | All service categories at a glance |
| `repairs.html` | Repairs & Speed Upgrades: laptop, desktop, data recovery, SSD upgrade, cooling care, printers, UPS/inverters, pickup & drop |
| `networking.html` | Home Wi-Fi & Security: Wi-Fi, mesh Wi-Fi, backup internet line, office cabling, CCTV, biometrics, smart home |
| `business-it.html` | Office & Business IT: AMC, managed IT, SLA comparison table, remote support, cloud backup, email & domain, software & licences, security |
| `rentals.html` | Rentals & Events: laptop/desktop rental, event & exam setups, projectors, rent-to-own |
| `sales-care.html` | Buying, Selling & Care: new PCs, used PCs, buyback & e-waste, student pack, family care plan |
| `guides.html` | Helpful PC Care Guides |
| `brochure.html` | Printable 1-page A4 Business IT & Rentals brochure (`Print / Save as PDF`) |
| `404.html` | "Not found" page (Cloudflare Pages uses it automatically) |

Shared navigation and footer partials live in `partials/header.html` and `partials/footer.html`. Run `python3 scripts/build.py` after editing either partial to sync all pages (and `python3 scripts/build.py --check` to verify).

Every "Book this" button links to `index.html?service=...#contact`, which pre-fills the booking form. The form validates the phone number and prepares a WhatsApp booking message, so no server is needed.

## Deploy: GitHub + Cloudflare Pages

1. Initialize Git (`git init`), create a GitHub repository (for example `rpcomputers-site`), and push every file in this folder to `main`.
2. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repository.
3. Build settings: Framework preset **None**, Build command *(empty)*, Build output directory `/`.
4. Click **Save and Deploy**. The site goes live at `https://<project-name>.pages.dev`. Pages also work without `.html` (for example `/repairs`).
5. Turn on **Cloudflare Web Analytics** in the Cloudflare dashboard for privacy-friendly, cookie-free page & CTA traffic insights.
6. Optional: **Custom domains → Set up a domain** (and configure a domain email to replace `rpcomputers@ymail.com`).

## Before you go live

- Confirm the phone numbers. WhatsApp uses **9652444208** (`WHATSAPP` in `js/main.js` and `wa.me` links).
- Confirm opening hours (**9:00 AM – 9:00 PM daily**) and accepted payment modes (**UPI, Cards, NEFT/IMPS, Cash**).
- Add real storefront/team photos in `#about` (`index.html`) and verified customer review quotes + your Google Business Profile URL in `#contact`.
- Remove any service you don't actually offer yet (`<article class="svc">`).
- If your URL isn't `rpcomputers.pages.dev`, update `robots.txt`, `sitemap.xml`, and the canonical/OG URLs in the HTML files.
