# Erlbrew Cafe — Local SEO & Social Playbook

Prepared for **Erlbrew Cafe**, San Sebastian, Kawit, Cavite, Philippines.
Website: https://erlbrewcafe.page/ · Prepared 14 December 2026.

The website-content field in the brief was empty, so this audit uses the actual files in this repository and the public business details supplied. Copy is written in the cafe's voice: warm, quiet, specific. No best-seller, capacity, parking, WiFi or pricing claims have been invented. Anything still unconfirmed is marked **[NEEDS INFO]** and collected at the end.

---

## What was changed in this repository

| Area | Change |
|---|---|
| New pages | `server/public/menu.html`, `events.html`, `contact.html` with unique titles, meta descriptions, H1s, canonical tags, schema and static crawlable copy. |
| Routes | `/menu`, `/events`, `/contact` added to `server/server.js`; `.html` versions 301-redirect to clean URLs. |
| Homepage | Title, meta description, canonical, OG/Twitter tags, complete `CafeOrCoffeeShop` schema, H1 kicker, nav links, crawlable hours and menu fallback, phone/email/Threads in the visit section and footer. |
| Crawling | `server/public/robots.txt` and `server/public/sitemap.xml` added. |
| Domain | Every canonical tag, `og:url`, schema `url`/`@id`, sitemap entry, robots.txt directive and documentation reference switched from the old `erlbrew.codigital.services` host to the live `https://erlbrewcafe.page`. The API's CORS allow-list now names only that origin. |
| Crawler files | `robots.txt` and `sitemap.xml` are served `no-cache` instead of 7-day `max-age`, so a sitemap or domain change reaches crawlers instead of being frozen at the edge for a week. |
| Lead form | Public `POST /api/events/inquiries` is now exempt from the admin-session check that was blocking it. |
| Hours | `server/init.sql` seed corrected to daily 8:00 AM–9:00 PM. Production database still needs the migration below. |
| Images | `server/public/og/erlbrew-cafe-kawit.jpg` (1200×630 social card) and `server/public/og/erlbrew-logo-official.jpg` (the existing square logo) added. |

### One database step after deploy

The live `business_hours` table still contains the old split schedule. Run this once in the production database:

```sql
DELETE FROM business_hours;

INSERT INTO business_hours (id, day_label, hours_text, is_highlighted, sort_order) VALUES
(1, 'Monday – Sunday', '8:00 AM – 9:00 PM', 0, 1),
(2, 'Holidays',        'Check our socials', 1, 2);
```

Then open the site and confirm the hours block shows **Monday – Sunday, 8:00 AM – 9:00 PM**.

---

# 1. WEBSITE AUDIT

Ordered by impact. "Status" reflects what is already fixed in this repository versus what still needs a human decision or a production setting.

| # | Problem found | Why it costs you | One-line fix | Status |
|---|---|---|---|---|
| 1 | The whole site was one long homepage; Menu, Events and Visit were only hash anchors. | No page could rank for "cafe in Kawit", "wedding coffee cart Cavite" or "birthday venue Kawit". | Build `/menu`, `/events` and `/contact` with unique titles, H1s and copy, then link them from the nav and homepage. | Fixed |
| 2 | NAP is inconsistent. The website says Unit 1C, Wash 'n Spices Auto Oasis; the Google listing publicly shows "Masaito, Lot 4 Azalea ST"; the phone was missing from the site. | Inconsistent name, address and phone weaken local trust and can hold back the Google local pack. | Pick one canonical address and phone, then update Google Business Profile, website, schema and every social profile to match. | Partial — website/schema updated; Google listing still needs editing |
| 3 | Menu, hours, gallery and about photo were rendered by JavaScript/API calls. The menu showed "Loading." and gallery images were CSS backgrounds with no alt text. | Google can index a page that looks empty, and image search cannot read the gallery. | Server-render the menu and hours, and replace gallery backgrounds with real `<img>` elements, alt text, width and height. | Partial — menu/hours now have static fallbacks; gallery still needs `<img>` conversion |
| 4 | Title was `Erlbrew Café`; the OG title was `Erlbrew Café - Coffee, stilled.` Neither named the city or the category. | Lower click-through in search and social, and weaker relevance for local queries. | Use a title with the brand, category and city, and mirror it in the OG title. | Fixed |
| 5 | Schema was incomplete: `priceRange: "?"`, no phone, hours, URL, menu, logo or Threads link. | Missed local-entity and rich-result signals. | Replace it with a complete `CafeOrCoffeeShop` block including NAP, geo, hours, menu, logo and `sameAs`. | Fixed |
| 6 | One 181 KB HTML file loads Three.js, GSAP, Lenis and three font families; uploads include a 1.1 MB image and 2048 px originals with no WebP or `srcset`. | Mobile LCP is the main ranking and conversion risk, especially on mobile data. | Lazy-load or replace the hero canvas with a poster on small screens, compress images to WebP/AVIF, add `srcset`, and trim font weights. | Open |
| 7 | No canonical, `og:url`, `og:image` or `twitter:image`. | Duplicate or ambiguous URLs and weak social previews. | Add a self-referencing canonical and a 1200×630 OG image with `twitter:card=summary_large_image`. | Fixed |
| 8 | Headings were poetic only: H1 `Coffee, stilled.`, H2s like "The kind of gatherings we join." | Google received no clear location or service context from the headings. | Keep the brand line but add "Specialty coffee & matcha · Kawit, Cavite" to the H1 and use location/service H2s. | Fixed |
| 9 | The public event inquiry form posted to an endpoint protected by admin-session middleware. | A wedding or birthday lead would hit a login wall and leave. | Exempt only `POST /api/events/inquiries` from session auth. | Fixed |
| 10 | No `robots.txt`, no `sitemap.xml`, no Search Console or Analytics, and no tracking for calls, directions or inquiries. | You cannot see which pages or keywords bring visits, or which ones produce leads. | Add robots and sitemap, verify Search Console, install consent-aware GA4 and mark call/direction/inquiry events. | Partial — files added; Search Console/GA4 pending |

### The three fixes that matter most now

1. **Fix the Google address and phone.** The website and the Google listing currently describe the address differently. Choose the wording customers should see, change Google first, then make the site and socials match exactly.
2. **Make the gallery real images.** The design looks fine, but Google cannot read CSS background images. Each gallery item should be an `<img>` with descriptive alt text and dimensions.
3. **Reduce the mobile weight.** Test the homepage on PageSpeed Insights mobile before changing anything else. The hero canvas and large JPEGs are the likely bottlenecks.

---

# 2. ON-PAGE COPY

## URL slugs

| Page | URL | Notes |
|---|---|---|
| Home | `/` | Keep the root as the brand/home page. |
| Menu | `/menu` | Short, stable, no date or `.html`. |
| Events | `/events` | Covers weddings, birthdays, corporate and private events. |
| Contact | `/contact` | NAP, map, hours and inquiry links. |

Do not create separate thin pages for every event type yet. One strong `/events` page can rank for weddings, birthdays and corporate coffee carts. Add child pages only when you have real photos and details for each type.

## Page copy at a glance

| Page | Title tag | Characters | Meta description | Characters |
|---|---|---|---|---|
| Home | `Erlbrew Cafe \| Coffee, Matcha & Events in Kawit` | 47 | `Specialty coffee, matcha, croffles and pastries in Kawit, Cavite. Open daily 8 AM–9 PM. Find us on Azalea St. or ask about our coffee cart.` | 139 |
| Menu | `Menu \| Erlbrew Cafe in Kawit, Cavite` | 36 | `See the full Erlbrew Cafe menu: hot and iced coffee, matcha, fruit soda, croffles and pastries with prices. Kawit, Cavite. Open daily, 8 AM to 9 PM.` | 148 |
| Events | `Events & Mobile Coffee Cart \| Erlbrew Cafe Kawit` | 48 | `Planning a wedding, birthday or company gathering in Kawit? Erlbrew's mobile coffee cart brings fresh coffee and matcha to your event. Ask about your date.` | 155 |
| Contact | `Contact & Visit \| Erlbrew Cafe, Kawit, Cavite` | 45 | `Visit Erlbrew Cafe on Azalea St. corner Advincula Ave., Kawit, Cavite. Open daily 8 AM to 9 PM. Call, message or send an event inquiry.` | 135 |

All titles are under 60 characters and all descriptions are 155 or fewer. The `&` in HTML should be written as `&amp;`.

## Home

**H1 (one H1 element, two visual lines):**
`Specialty coffee & matcha · Kawit, Cavite`
`Coffee, stilled.`

The first line is the small kicker inside the H1; the second is the display line. This keeps the brand line while giving Google a clear location and category.

**Suggested H2s:**
- This season's highlights
- Brewed in Kawit's spirit.
- Coffee & matcha
- Inside the cafe
- Coffee cart for events
- Find us in Kawit

**Intro paragraph — 121 words:**

> Erlbrew Cafe is a small specialty coffee shop in San Sebastian, Kawit, Cavite, on Azalea Street at the corner of Advincula Avenue. We open every day at 8 AM and close at 9 PM, serving hot and iced coffee, Spanish lattes, matcha, fruit soda, croffles and pastries. The room is calm and unhurried — a good place to meet a friend, read a few pages, or take a breath between errands. We also bring our mobile coffee cart to weddings, birthdays, company gatherings, markets and private parties around Kawit and nearby Cavite. If you're looking for a cafe in Kawit with a proper cup and a little quiet, come find us. The full menu and event details are a click away.

## Menu

**H1:** `The Erlbrew menu in Kawit`

**Suggested H2s:**
- Hot coffee
- Iced coffee
- Matcha & non-coffee
- Ice blended
- Fruit soda
- Pastries & light bites
- How to order at Erlbrew.

**Intro paragraph — 126 words:**

> The Erlbrew menu is built around the drinks we actually want to make: espresso pulled to order, Spanish lattes, matcha whisked cold or hot, fruit soda, and croffles with whatever topping sounds right that week. Prices run from ₱35 for a cookie to ₱179 for a large blended drink, so there's a way to stop in for a small treat or settle in for a proper coffee date. We're in San Sebastian, Kawit, Cavite, open daily from 8 AM to 9 PM. Everything is made at the counter, so tell us if you're avoiding dairy, gluten or nuts and we'll check the ingredients with you before you order. The menu below is the same one we serve in the cafe; seasonal drinks appear when they're ready.

## Events

**H1:** `A coffee cart for your wedding, birthday or team day`

**Suggested H2s:**
- A proper coffee bar for weddings and birthdays.
- Weddings, birthdays and company gatherings.
- How the mobile coffee cart works.
- Tell us what you're planning.
- Questions we get asked.

**Intro paragraph — 122 words:**

> Erlbrew's mobile coffee cart brings a working coffee bar to your wedding, birthday, company gathering, market or private party in Kawit, Cavite. We set up at your venue and make espresso drinks, matcha, iced coffee and fruit soda to order, so guests get a fresh cup instead of a flask that's been sitting out. You don't need to plan the menu alone: tell us your date, venue and rough guest count, and we'll suggest a short list that works for the crowd and the time of day. If your event is at the cafe itself, message us and we'll tell you what's possible. Every event is quoted individually, because a small birthday and a full wedding reception don't need the same setup.

## Contact

**H1:** `Visit Erlbrew Cafe in Kawit`

**Suggested H2s:**
- Before you visit our Kawit cafe.
- Find us on Azalea Street in Kawit.
- Come for one cup. Stay for the quiet. (closing CTA)

**Intro paragraph — 108 words:**

> Erlbrew Cafe is at Unit 1C, Wash 'n Spices Auto Oasis, Lot 4 Azalea Street corner Advincula Avenue, San Sebastian, Kawit, Cavite. We're open every day from 8 AM to 9 PM, including weekends. Walk in for coffee, call ahead if you're bringing a group, or send an email if you'd rather plan in writing. The Google Maps pin takes you to the door; if the entrance is unclear, call +63 927 330 0854 and we'll guide you in. For weddings, birthdays, company gatherings and private parties, use the event inquiry form and tell us the date, venue and estimated headcount. We'll reply as soon as we can.

## Internal linking plan

| From | To | Anchor text | Where |
|---|---|---|---|
| Home | `/menu` | See the full menu and prices | Menu section, below the intro |
| Home | `/events` | See event details and check your date | Coffee cart section |
| Home | `/contact` | Plan your visit | Visit section and header CTA |
| Home | `/menu` | View the menu | Hero secondary CTA |
| Menu | `/events` | Bring the cart to your event | "How to order" card |
| Menu | `/contact` | Visit us in Kawit | After the menu note |
| Events | `/menu` | See the full menu | "What we bring" section |
| Events | `/contact` | Call or message us | After the inquiry form |
| Contact | `/menu` | See the menu | Before the map card |
| Contact | `/events` | Ask about your event | Event CTA |
| Footer, all pages | `/`, `/menu`, `/events`, `/contact` | Page names | Footer navigation |
| Google Business Profile | `/menu` | Menu | Menu link field |
| Google Business Profile | `/events` | Coffee cart and events | Appointment/learn-more link |
| Instagram bio | `/` or `/menu` | Menu & visit | Single bio link |
| Facebook CTA | `/contact` | Send message / Plan a visit | Page button |

Use the destination page's real title or a natural phrase. Do not repeat "click here". Every page should be reachable within two clicks of the homepage.

---

# 3. KEYWORDS

Difficulty is an estimate for a new local site with a complete Google Business Profile. It is not a promise; check current volume in a keyword tool before spending on ads.

| # | Keyword | Search intent | Page | Difficulty |
|---|---|---|---|---|
| 1 | cafe in Kawit | Local — ready to visit | Home | Medium |
| 2 | coffee shop in Kawit | Local — ready to visit | Home | Medium |
| 3 | coffee shop near me | Local — immediate | Home / Contact | High |
| 4 | coffee near me open now | Local — immediate | Contact | Medium |
| 5 | best cafe in Kawit | Commercial research | Home | Medium |
| 6 | specialty coffee Kawit | Commercial | Home | Low |
| 7 | matcha latte Kawit | Transactional | Menu | Low |
| 8 | Spanish latte Kawit | Transactional | Menu | Low |
| 9 | croffles Kawit | Transactional | Menu | Low |
| 10 | coffee shop San Sebastian Kawit | Local | Contact | Low |
| 11 | cafe in Cavite | Local discovery | Home | High |
| 12 | coffee cart Kawit | Commercial — event | Events | Low |
| 13 | mobile coffee cart Cavite | Commercial — event | Events | Medium |
| 14 | wedding coffee cart Philippines | Commercial — event | Events | Medium |
| 15 | wedding cafe Kawit | Commercial — event | Events | Medium |
| 16 | birthday venue Kawit | Commercial — event | Events | Medium |
| 17 | event venue Kawit | Commercial — event | Events | High |
| 18 | corporate coffee cart Cavite | Commercial — event | Events | Low |
| 19 | coffee catering Cavite | Commercial — event | Events | Medium |
| 20 | cafe for events Kawit | Commercial — event | Events | Low |

### How to use these

- Put the primary phrase in the title, H1 or first 100 words. Do not force every phrase into one page.
- Home targets 1–6 and 11. Menu targets 7–9. Events targets 12–20. Contact targets 3–4 and 10.
- Add "near me" only where it reads naturally; Google already interprets local intent from the searcher's location.
- Track these as a group in Search Console. A new cafe should expect long-tail local phrases first, not "coffee shop near me" immediately.

---

# 4. TECHNICAL SEO

## 4.1 CafeOrCoffeeShop JSON-LD

Paste this in the `<head>` of the homepage, replacing the existing block. It matches the visible NAP and hours. If the Google address is standardized differently, change the `streetAddress` here and on the contact page at the same time.

```json
{
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  "@id": "https://erlbrewcafe.page/#cafe",
  "name": "Erlbrew Cafe",
  "alternateName": "Erlbrew Café",
  "slogan": "Where every cup tells a story",
  "description": "Specialty coffee, matcha, pastries and a mobile coffee cart for events in San Sebastian, Kawit, Cavite.",
  "url": "https://erlbrewcafe.page/",
  "telephone": "+639273300854",
  "email": "erlbrewcafe@gmail.com",
  "image": [
    "https://erlbrewcafe.page/og/erlbrew-cafe-kawit.jpg"
  ],
  "logo": "https://erlbrewcafe.page/og/erlbrew-logo-official.jpg",
  "priceRange": "₱₱",
  "currenciesAccepted": "PHP",
  "servesCuisine": ["Coffee", "Matcha", "Pastries", "Sandwiches"],
  "foundingDate": "2026",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Unit 1C, Wash 'n Spices Auto Oasis, Lot 4 Azalea St. corner Advincula Ave., San Sebastian",
    "addressLocality": "Kawit",
    "addressRegion": "Cavite",
    "postalCode": "4104",
    "addressCountry": "PH"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 14.4102928,
    "longitude": 120.9010351
  },
  "hasMap": "https://maps.app.goo.gl/y28C4qq5ym1svb9Y7",
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "08:00",
      "closes": "21:00"
    }
  ],
  "sameAs": [
    "https://www.facebook.com/profile.php?id=61590518994157",
    "https://instagram.com/erlbrewcafe",
    "https://www.threads.com/@erlbrewcafe",
    "https://maps.app.goo.gl/y28C4qq5ym1svb9Y7"
  ],
  "hasMenu": "https://erlbrewcafe.page/menu",
  "areaServed": [
    {"@type": "City", "name": "Kawit"},
    {"@type": "AdministrativeArea", "name": "Cavite"}
  ]
}
```

**Validate it** with the Schema Markup Validator and Google's Rich Results Test after deploy. Both should show `CafeOrCoffeeShop` with no errors. Warnings about missing optional properties are acceptable; errors are not.

## 4.2 Events service JSON-LD

Keep this on `/events`, alongside the existing `FAQPage` block. It describes the service, not a specific dated event.

```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://erlbrewcafe.page/events#service",
  "name": "Erlbrew mobile coffee cart",
  "serviceType": "Mobile coffee cart for weddings, birthdays and company events",
  "description": "Erlbrew brings a working coffee bar to weddings, birthdays, company gatherings, markets and private parties in Kawit and nearby Cavite. Espresso drinks, matcha, iced coffee and fruit soda are made to order at the venue.",
  "url": "https://erlbrewcafe.page/events",
  "provider": {
    "@id": "https://erlbrewcafe.page/#cafe"
  },
  "areaServed": [
    {"@type": "City", "name": "Kawit"},
    {"@type": "AdministrativeArea", "name": "Cavite"}
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Event coffee services",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {"@type": "Service", "name": "Wedding coffee cart"}
      },
      {
        "@type": "Offer",
        "itemOffered": {"@type": "Service", "name": "Birthday coffee cart"}
      },
      {
        "@type": "Offer",
        "itemOffered": {"@type": "Service", "name": "Corporate event coffee cart"}
      },
      {
        "@type": "Offer",
        "itemOffered": {"@type": "Service", "name": "Market and private party coffee cart"}
      }
    ]
  }
}
```

Do not add prices or availability until they are real. An empty offer is better than a made-up one.

## 4.3 robots.txt

Deployed at `https://erlbrewcafe.page/robots.txt`:

```txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /admin-login.html
Disallow: /erlbrew-admin.html
Disallow: /api/
Allow: /uploads/
Allow: /og/
Allow: /seo-pages.css

Sitemap: https://erlbrewcafe.page/sitemap.xml
```

## 4.4 sitemap.xml

Deployed at `https://erlbrewcafe.page/sitemap.xml`. Update `lastmod` when a page changes materially.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://erlbrewcafe.page/</loc>
    <lastmod>2026-12-14</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://erlbrewcafe.page/menu</loc>
    <lastmod>2026-12-14</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://erlbrewcafe.page/events</loc>
    <lastmod>2026-12-14</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>https://erlbrewcafe.page/contact</loc>
    <lastmod>2026-12-14</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://erlbrewcafe.page/privacy</loc>
    <lastmod>2026-12-14</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.2</priority>
  </url>
  <url>
    <loc>https://erlbrewcafe.page/terms</loc>
    <lastmod>2026-12-14</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.2</priority>
  </url>
</urlset>
```

If you move to a custom domain, replace every `https://erlbrewcafe.page` with the new origin and resubmit.

## 4.5 Image alt-text examples

Use real descriptions of what is in the frame. Do not stuff keywords. If an image is purely decorative, use `alt=""` instead.

| Image | Suggested alt text |
|---|---|
| Interior counter (`slot-0`) | `Wooden counter and white stools at Erlbrew Cafe in Kawit, with a welcome mirror and coffee menu prints.` |
| Iced matcha (`slot-1`) | `Iced matcha latte in a clear Erlbrew Cafe cup on a wooden tray.` |
| Strawberry croffle (`slot-2`) | `Strawberry cream croffle with chocolate drizzle in a paper-lined wooden tray at Erlbrew Cafe.` |
| S'mores croffle (`slot-3`) | `S'mores croffle with toasted marshmallows and chocolate drizzle in an open kraft box.` |
| Matcha feature (`seasonal-1`) | `Two iced matcha lattes, blueberry and strawberry, in Erlbrew Cafe cups against a green field backdrop.` |
| Logo (`erlbrew-logo-official`) | `Erlbrew Cafe logo with a coffee cup, beans and the words Est. 2026.` |
| Social card (`erlbrew-cafe-kawit`) | `Erlbrew Cafe in Kawit, Cavite, with the tagline Where every cup tells a story.` |
| Event cart photo (when you have one) | `Erlbrew's mobile coffee cart set up at an outdoor wedding in Cavite, with guests waiting for drinks.` |

Rules:
- Describe the subject, not the file name.
- Include "Kawit" only when the photo actually shows the location.
- Keep the hero canvas `aria-hidden="true"`; it is decoration, not content.
- Give every gallery `<img>` a `width`, `height`, `loading="lazy"` and `decoding="async"`; the LCP image should not be lazy.

## 4.6 Speed, mobile, HTTPS and Core Web Vitals checklist

| Area | Target | What to do |
|---|---|---|
| LCP | ≤ 2.5 s on mobile, 75th percentile | Compress the hero image to WebP/AVIF under 200 KB; preload it; do not lazy-load it; consider a static poster instead of the Three.js scene on small screens. |
| INP | ≤ 200 ms | Defer GSAP, Lenis and Three.js; remove unused scripts; avoid long tasks during scroll. |
| CLS | ≤ 0.1 | Set width/height or aspect-ratio on every image and embed; reserve space for the menu and hours. |
| Page weight | Under 1.5 MB on first load, if possible | Convert 2048 px JPEGs to responsive WebP; serve 640/960/1280 widths; lazy-load below-the-fold images. |
| Fonts | 2 families, 2–3 weights each | Drop one family or unused weights; use `font-display: swap`; preload only the font used in the H1. |
| HTML | Smaller than 100 KB | Move inline JS/CSS to cacheable files; minify; remove unused Three.js modules. |
| Mobile | No horizontal scroll at 360 px | Test the nav, form, menu leader rows and map card; tap targets at least 48 px; inputs at least 16 px. |
| HTTPS | Valid certificate, no mixed content | Force HTTPS; add HSTS after confirming all assets load over HTTPS; update old `http://` links. |
| Crawling | No blocked CSS/JS/images | Check robots.txt and the rendered HTML in Search Console's URL Inspection. |
| Caching | HTML revalidates; assets cache | Keep HTML `no-cache`; hash or version CSS/JS; set long cache for images and fonts. |
| Monitoring | Field data, not just lab | Use PageSpeed Insights and Search Console Core Web Vitals; test monthly on a real phone, not only desktop. |

## 4.7 The dedicated domain

**Done.** The site lives on `https://erlbrewcafe.page` — a dedicated domain, not a subdomain of an agency domain. It is easier to remember, safer if an agency relationship changes, and looks more established on menus, receipts and event proposals.

Keep `erlbrewcafe.page` as the canonical host. If you later move to `erlbrewcafe.com`, treat it as a migration:

**Migration plan, in order:**

1. Build and test the full site on the new domain. Keep the same paths: `/`, `/menu`, `/events`, `/contact`.
2. Add a 301 redirect from every old URL to the **same path** on the new domain. Do not send everything to the homepage.
3. Update canonical tags, `og:url`, schema `url`/`@id`, sitemap and robots.txt to the new domain.
4. Update Google Business Profile website, Facebook, Instagram, Threads, email signature and printed materials.
5. Verify the new domain in Search Console, submit the new sitemap, then use **Settings → Change of Address** for the old property.
6. Keep the old domain resolving and redirecting for at least 12 months. Do not delete it.

Express middleware example, placed before the static handler:

```js
app.set('trust proxy', 1);

app.use((req, res, next) => {
  if (req.hostname === 'erlbrewcafe.page') {
    return res.redirect(301, `https://erlbrewcafe.com${req.originalUrl}`);
  }
  next();
});
```

Choose one canonical host (`https://erlbrewcafe.com`, not `www`) and redirect the other. Test with `curl -I` before telling Google anything changed.

> **Note:** `erlbrew.codigital.services` was the previous host. Every canonical tag, `og:url`, schema `url`/`@id`, sitemap entry, robots.txt directive and documentation reference was switched to `https://erlbrewcafe.page` on 14 December 2026, and the API's CORS allow-list now names only that origin. The old host no longer serves the site and is not indexed.

---

# 5. GOOGLE BUSINESS PROFILE

## 5.1 Business description — 648 characters (limit 750)

> Erlbrew Cafe is a small specialty coffee shop in San Sebastian, Kawit, Cavite, on Azalea Street at the corner of Advincula Avenue. We serve hot and iced coffee, Spanish lattes, matcha, fruit soda, croffles, croissants and light bites, open daily from 8 AM to 9 PM. The room is calm and unhurried — a good place to meet a friend, read, or take a breath between errands. Our mobile coffee cart travels to weddings, birthdays, corporate gatherings, markets and private parties around Kawit and nearby Cavite. Tell us your date and headcount and we'll help you plan. Walk in, call 0927 330 0854, or see the full menu at erlbrewcafe.page/menu.

## 5.2 Categories

| Type | Category | Why |
|---|---|---|
| Primary | **Coffee shop** | The main everyday search intent and the category that best matches the menu. |
| Secondary | **Cafe** | Covers "cafe in Kawit" and sit-down searches. |
| Secondary | **Catering service** | Covers the mobile coffee cart and event coffee service. |
| Secondary | **Event venue** | Add only if the cafe itself is regularly booked for events. If events are cart-only, leave this off. |

Do not add "Wedding venue" unless you actually host wedding receptions on site. A mobile cart is a catering service, not a wedding venue.

## 5.3 Services

Add these under Services. Keep descriptions short and factual; do not list prices unless they are standard.

| Service | Description |
|---|---|
| Specialty coffee | Hot and iced espresso drinks, Spanish lattes and flavored lattes. |
| Matcha drinks | Hot or iced matcha lattes, including matcha strawberry and matcha blueberry. |
| Pastries and light bites | Croffles, croissants, cookies, ensaymada and sandwiches. |
| Mobile coffee cart | A working coffee bar at your venue for weddings and private celebrations. |
| Birthday coffee cart | Coffee and matcha service for birthdays in Kawit and nearby Cavite. |
| Corporate coffee cart | Coffee service for company gatherings, launches and team days. |
| Market and private party cart | Coffee service for markets, pop-ups and private parties. |
| Event coffee catering | Custom drink selection for events, quoted by date, venue and headcount. |

**Do not add:** delivery, online ordering, reservations, parking, WiFi, pet-friendly, outdoor seating or wheelchair access until confirmed. Those attributes affect filters and customer expectations.

## 5.4 Ten Google Q&A entries

Post these from the business account, then upvote the useful ones. Google may also show questions from customers; answer those within 48 hours.

**1. Where exactly is Erlbrew Cafe in Kawit?**
> We're at Unit 1C, Wash 'n Spices Auto Oasis, Lot 4 Azalea Street corner Advincula Avenue, San Sebastian, Kawit, Cavite. The Google Maps pin on this listing takes you to the entrance.

**2. What time do you open and close?**
> We're open every day from 8:00 AM to 9:00 PM, including weekends. Holiday changes are posted on our Facebook and Instagram.

**3. Are you open on holidays?**
> Our regular hours are 8:00 AM to 9:00 PM daily. Holiday hours can change, so check our Facebook or Instagram before you visit, or call 0927 330 0854.

**4. Do you serve matcha and non-coffee drinks?**
> Yes. We make hot and iced matcha lattes, matcha strawberry, matcha blueberry, chocolate drinks, fruit soda and ice-blended drinks. The full menu is at erlbrewcafe.page/menu.

**5. Can you bring the coffee cart to my wedding?**
> Yes. Our mobile coffee cart travels to weddings in Kawit and nearby Cavite. Send your date, venue and estimated guest count through erlbrewcafe.page/events and we'll reply with a quote.

**6. Can you do birthdays and company events?**
> Yes. We take inquiries for birthdays, company gatherings, markets and private parties. Tell us the date, venue and headcount and we'll suggest a drink menu that fits.

**7. How much does the mobile coffee cart cost?**
> Every event is quoted individually because the setup depends on the date, venue, guest count and menu. Send the details through our events page and we'll give you a clear quote before you commit.

**8. Do you take reservations?**
> We don't take bookings through the website. Call 0927 330 0854 before bringing a group and we'll confirm what's available.

**9. Can you help with allergies or dietary questions?**
> Tell us before you order. We'll check the ingredients and preparation with you at the counter so you can decide what fits.

**10. How do I see the menu and prices?**
> The full menu with prices is at erlbrewcafe.page/menu. We keep it updated with the drinks and pastries we're serving.

## 5.5 Five Google Posts

Post one per week. Use a real photo, not a stock image. Add the "Learn more" button and link to the page shown.

**Post 1 — Spanish Latte**
> Espresso, milk and a little sweetness, served hot or over ice. The Spanish Latte is one of the drinks we make most often at the counter. Open daily, 8 AM–9 PM in San Sebastian, Kawit. See the full menu: erlbrewcafe.page/menu
>
> Button: Learn more → `/menu`

**Post 2 — Coffee cart for celebrations**
> A wedding, a birthday, a company lunch — the cart works because the coffee is made in front of your guests. Tell us your date, venue and headcount, and we'll help you choose a short menu. Serving Kawit and nearby Cavite. Details: erlbrewcafe.page/events
>
> Button: Learn more → `/events`

**Post 3 — The quiet corner**
> Some people come for the coffee. Some come for twenty quiet minutes. Both are welcome. We're on Azalea Street corner Advincula Avenue, San Sebastian, Kawit, open daily 8 AM–9 PM. Menu: erlbrewcafe.page/menu
>
> Button: Learn more → `/contact`

**Post 4 — Matcha, hot or iced**
> Matcha works hot and over ice. If you like it cold, the matcha strawberry and matcha blueberry are on the menu now. Open daily, 8 AM–9 PM. See the full list: erlbrewcafe.page/menu
>
> Button: Learn more → `/menu`

**Post 5 — Croffles**
> A croffle is a small enough reason to stop. Ours come with strawberry cream, Biscoff, s'mores, chocolate Oreo or banana caramel. Pair one with a Spanish Latte and call it a good afternoon. Open daily, 8 AM–9 PM in Kawit. Menu: erlbrewcafe.page/menu
>
> Button: Learn more → `/menu`

## 5.6 Review plan

**Goal:** steady, honest reviews, not a burst of five-star comments. Google can filter suspicious patterns.

1. **Create the review link** in Google Business Profile → Ask for reviews. Copy the short link.
2. **Put it where people already are:** a small QR card at the counter, on the receipt, and in the Wi-Fi or menu card if you have one. Ask in person after a good interaction: "If you enjoyed it, a short Google review helps people find us."
3. **Ask everyone, not only happy customers.** Do not gate reviews or offer discounts, free drinks or prizes. Google prohibits incentives and can remove reviews.
4. **Reply within 48 hours.** Use the person's name, mention something specific, and keep it short. Do not paste the same reply on every review.
5. **Handle negatives offline.** Apologize for the experience, do not argue about facts, and move the conversation to phone or email.
6. **Check weekly.** Flag spam or abuse through Google; do not ask staff to post fake reviews.
7. **Report monthly:** new reviews, average rating, reply rate, recurring complaints and menu requests.

**Positive review reply template:**

> Thank you, [Name]. It's good to hear the [drink or dish] hit the spot, and we're glad you found us in Kawit. We'll pass this on to the team. Come back soon — there's always something new at the counter.

**Negative review reply template:**

> Thank you for telling us, [Name]. I'm sorry your visit didn't meet the standard we want to give people. I'd like to understand what happened and make it right. Please call us at 0927 330 0854 or email erlbrewcafe@gmail.com and ask for the manager. We'll take it from there.

Keep the public reply to three or four sentences. Never include order details, health information or an argument.

---

# 6. FACEBOOK

## 6.1 Page setup

| Field | Copy |
|---|---|
| Page name | **Erlbrew Cafe** |
| Username | **@erlbrewcafe** → `facebook.com/erlbrewcafe` |
| Category | Coffee shop (add Cafe as a second category) |
| Address | Unit 1C, Wash 'n Spices Auto Oasis, Lot 4 Azalea St. corner Advincula Ave., San Sebastian, Kawit, Cavite 4104 |
| Phone | +63 927 330 0854 |
| Hours | Daily, 8:00 AM–9:00 PM |
| Website | https://erlbrewcafe.page/ |
| CTA button | **Send Message** (primary). Use **Call Now** as the secondary action if the Page layout allows it. |
| Button text alternatives | `Send Message`, `Call Now`, `Learn More` — choose one, not all three. |

**About — 237 characters:**

> Erlbrew Cafe is a specialty coffee shop in San Sebastian, Kawit, Cavite. Hot and iced coffee, matcha, croffles and pastries, open daily 8 AM–9 PM. Our mobile coffee cart serves weddings, birthdays, company gatherings and private parties.

**Short intro — 146 characters:**

> Good coffee, a quiet corner, and a cart that comes to your celebration. Find us on Azalea St. corner Advincula Ave., Kawit. Open daily, 8 AM–9 PM.

## 6.2 Claiming @erlbrewcafe from the numeric URL

Your Page currently uses `facebook.com/profile.php?id=61590518994157`. That is a working Page, but it is not a username. To claim one:

1. Open **Meta Business Suite** → **Settings** → **Page setup** → **Username**, or open the Page → **About** → **Contact and basic info** → **Username**.
2. Enter `erlbrewcafe`. Facebook will show whether it is available.
3. Confirm. The Page will become `facebook.com/erlbrewcafe`.
4. The old `profile.php?id=...` link normally continues to work, but update every public link anyway: website footer, Google Business Profile, Instagram bio, Threads bio, receipts, menu and event proposals.

If `@erlbrewcafe` is unavailable, try `@erlbrewcafekawit`, `@erlbrew.cafe` or `@erlbrewcafeph`. Usernames are unique across Facebook, so check before printing anything.

Eligibility rules change. The Page usually needs to be published and complete, and Facebook may require a minimum following before it grants a username. If the option is greyed out, finish the Page (cover, profile photo, About, location, hours), invite a few real followers, and try again.

## 6.3 Ten Facebook post captions

Every caption includes the location, hours and menu link. Swap the photo; keep the words.

**1 — Hello from the cafe**
> We're Erlbrew Cafe, on Azalea Street corner Advincula Avenue in San Sebastian, Kawit. Hot coffee, iced coffee, matcha and croffles, made at the counter. Open daily, 8 AM–9 PM. If you haven't found us yet, the menu is here: https://erlbrewcafe.page/menu

**2 — Spanish Latte**
> The Spanish Latte: espresso, milk and a little sweetness. Good hot in the morning, good over ice in the afternoon. We're in San Sebastian, Kawit, open daily 8 AM–9 PM. Full menu: https://erlbrewcafe.page/menu

**3 — Matcha**
> Matcha, whisked to order. Hot when the rain is loud, iced when the day is warm. We're on Azalea St. corner Advincula Ave., Kawit, open daily 8 AM–9 PM. See the matcha list: https://erlbrewcafe.page/menu

**4 — Croffles**
> A croffle and a coffee is a perfectly good reason to leave the house. Strawberry cream, Biscoff, s'mores, chocolate Oreo, banana caramel — pick one. San Sebastian, Kawit. Open daily, 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu

**5 — Coffee cart**
> Planning a wedding, birthday or company gathering? Our mobile coffee cart brings the bar to your venue and makes the drinks in front of your guests. Kawit and nearby Cavite. Tell us your date: https://erlbrewcafe.page/events — cafe open daily, 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu

**6 — A quiet hour**
> Some visits are for catching up. Some are for sitting by the window with a book and one long cup. We're in San Sebastian, Kawit, open daily 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu

**7 — Birthdays**
> A birthday coffee cart is a simple thing: good drinks, a line of guests, and a reason to stay and talk. We take cart inquiries for birthdays around Kawit and Cavite. Details: https://erlbrewcafe.page/events — cafe open daily, 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu

**8 — Behind the counter**
> Every espresso is pulled when you order it. That's the whole trick. Come watch the machine work at Azalea St. corner Advincula Ave., San Sebastian, Kawit. Open daily, 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu

**9 — Weekend hours**
> Saturday or Sunday, the door opens at 8 and the last cup is at 9. No rush, no reservation needed for a small group. San Sebastian, Kawit. Menu: https://erlbrewcafe.page/menu

**10 — Directions**
> The pin takes you to the door: https://maps.app.goo.gl/y28C4qq5ym1svb9Y7. We're at Unit 1C, Wash 'n Spices Auto Oasis, Lot 4 Azalea St. corner Advincula Ave., San Sebastian, Kawit. Open daily 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu

---

# 7. INSTAGRAM

## 7.1 Profile

| Field | Copy | Notes |
|---|---|---|
| Name field | **Erlbrew Cafe \| Kawit** | 20 characters. The name field is searchable; keep the city here. |
| Username | **@erlbrewcafe** | Already in use. |
| Bio | See below | 137 characters, under the 150 limit. |
| Link | `https://erlbrewcafe.page/` | Homepage gives access to menu, events and contact. If menu traffic is the priority, use `/menu`. |

**Bio — 137 characters:**

> Specialty coffee & matcha in Kawit, Cavite ☕
> Open daily 8 AM–9 PM
> Weddings, birthdays & events — ask about our coffee cart
> ↓ Menu & visit

**Highlight names:** `Menu` · `Events` · `The Space` · `Reviews` · `Seasonal` · `Behind the Bar`

Keep covers in the same cream/ink/gold palette. Add a Story highlight for "Visit" if you want directions and hours in one tap.

## 7.2 Ten Instagram captions with alt text

Use 8–12 hashtags from the sets below. Put the location tag on every post. The alt text goes in Instagram's "Write alt text" field, not in the caption.

**1 — Welcome / interior**
> A small room in San Sebastian, Kawit, with coffee on the counter and nowhere to be for the next twenty minutes. Open daily, 8 AM–9 PM. Menu link in bio.
>
> Alt: `Wooden counter and white stools at Erlbrew Cafe in Kawit, with a welcome mirror and coffee menu prints.`

**2 — Spanish Latte**
> Espresso, milk, a little sweetness. The Spanish Latte is the drink we make when someone says "surprise me." Hot or iced, daily 8 AM–9 PM in Kawit. Menu link in bio.
>
> Alt: `A Spanish latte in a clear Erlbrew Cafe cup on a wooden table, with a soft coffee shop background.`

**3 — Matcha**
> Matcha, hot or iced. The strawberry one is pink at the bottom and green on top, which is reason enough. San Sebastian, Kawit. Open daily 8 AM–9 PM. Menu link in bio.
>
> Alt: `Iced matcha latte in a clear Erlbrew Cafe cup on a wooden tray, with a matcha packet beside it.`

**4 — Croffles**
> A croffle is a croissant that went to waffle school. Strawberry cream, Biscoff, s'mores, chocolate Oreo, banana caramel. Kawit, daily 8 AM–9 PM. Menu link in bio.
>
> Alt: `Strawberry cream croffle with chocolate drizzle in a paper-lined wooden tray at Erlbrew Cafe.`

**5 — Coffee cart**
> We brought the bar to the celebration. Espresso, matcha and iced coffee, made to order for your guests. Weddings, birthdays and company events around Kawit and Cavite. Cafe open daily 8 AM–9 PM. Inquiry link in bio.
>
> Alt: `Erlbrew mobile coffee cart set up at an event, with cups and a coffee menu on the counter.`

**6 — The quiet corner**
> The table by the wall is for the people who order one drink and stay for an hour. We don't mind. San Sebastian, Kawit. Open daily, 8 AM–9 PM. Menu link in bio.
>
> Alt: `A quiet corner table at Erlbrew Cafe with a cup of coffee and a book.`

**7 — Birthday / celebration**
> Birthdays deserve good coffee, not a flask that's been sitting out. Ask us about the cart for your celebration in Kawit or nearby Cavite. Details in bio. Cafe open daily 8 AM–9 PM.
>
> Alt: `A birthday coffee cart setup with cups, a menu board and fresh drinks at Erlbrew Cafe.`

**8 — Behind the bar**
> The grinder starts, the espresso runs, and the room smells like the beginning of the day. Open daily from 8 AM in San Sebastian, Kawit. Menu link in bio.
>
> Alt: `Espresso pouring from the machine into a cup at Erlbrew Cafe in Kawit.`

**9 — Fruit soda**
> For the days when coffee is not the answer: strawberry, lychee, blueberry or lemon soda, cold and bright. Kawit, daily 8 AM–9 PM. Menu link in bio.
>
> Alt: `Four fruit sodas in clear glasses on a cafe table at Erlbrew Cafe.`

**10 — Visit**
> Azalea Street corner Advincula Avenue, San Sebastian, Kawit. Open every day, 8 AM–9 PM. Come for one cup. Stay for the quiet. Menu and map in bio.
>
> Alt: `The entrance and sign of Erlbrew Cafe on Azalea Street in San Sebastian, Kawit, Cavite.`

## 7.3 Three hashtag sets

Use 8–12 tags per post, not all 30. Rotate sets so the account does not look automated. Check current post volume in the Instagram search bar before treating "small" or "medium" as fixed.

**Set A — small and local (use most often)**

`#erlbrewcafe #kawitcafe #kawitcoffee #sansebastiankawit #kawitcavite #kawitfoodie #kawiteats #cavitecafe #cavitecoffee #coffeecartkawit`

**Set B — medium, Cavite and nearby**

`#cavitefood #cavitefoodie #coffeeshopcavite #matchalatteph #crofflesph #weddingcoffeecart #mobilecoffeecart #eventcoffeecart #phcoffeeshop #supportlocalcafe`

**Set C — broad, coffee and events**

`#specialtycoffee #matchalover #coffeelover #croffle #cafephilippines #coffeetime #icedmatcha #weddingph #eventplanningph #coffeeshop`

---

# 8. THREADS

Five short posts for **@erlbrewcafe**. Conversational, no hard sell, one or two hashtags at most.

**1.**
> Small thing we noticed: the cafe is loudest at 8 AM and quietest around 3. Both are good. We're in San Sebastian, Kawit, open daily 8–9.

**2.**
> If you're the person who orders the same drink every time, we like you. Tell us your usual and we'll try to remember it. ☕

**3.**
> A coffee cart at a wedding is a strange, lovely thing. Guests line up, then stay to talk. If you're planning one in Kawit or nearby Cavite, our DMs are open.

**4.**
> Matcha question we get a lot: hot or iced? Both. The iced one with strawberry is the one people photograph. Menu link in bio.

**5.**
> We're open today until 9. Azalea St. corner Advincula Ave., San Sebastian, Kawit. Come sit for a while. #erlbrewcafe #kawitcafe

---

# 9. 30-DAY CONTENT CALENDAR

**Dates:** 15 December 2026 – 13 January 2027.
**How to use:** post at the same time each day where possible; keep the first line short; put the location tag on every Instagram and Facebook post; use 8–12 hashtags from the sets above. "Seasonal feature" means a real menu item, not a discount. Do not publish a price, promo or holiday-hours claim until the owner confirms it.

| Date | Platform | Type | Topic | Caption | Hashtags |
|---|---|---|---|---|---|
| Tue 15 Dec | Instagram | Reel | Welcome to Erlbrew | Coffee, matcha and a quiet corner in San Sebastian, Kawit. Open daily 8 AM–9 PM. Menu link in bio. | #erlbrewcafe #kawitcafe #cavitecoffee |
| Wed 16 Dec | Facebook | Photo | Menu launch | The full menu is on the website now: coffee, matcha, croffles and pastries with prices. Kawit, open daily 8 AM–9 PM. https://erlbrewcafe.page/menu | #ErlbrewCafe #KawitCafe #CaviteCoffee |
| Thu 17 Dec | Threads | Text | What's your usual? | Tell us your usual order. We're collecting a very serious list. | #erlbrewcafe #kawit |
| Fri 18 Dec | Google Business | Photo | Seasonal pairing | A Spanish Latte and a Biscoff Croffle. A good December pair, no discount needed. Open daily 8 AM–9 PM in Kawit. See the menu: erlbrewcafe.page/menu | #ErlbrewCafe #SpanishLatte #KawitCafe |
| Sat 19 Dec | Instagram | Carousel | Hot vs iced | Same drink, two moods. Swipe for the hot and iced versions of the Spanish Latte. Kawit, daily 8 AM–9 PM. Menu link in bio. | #erlbrewcafe #kawitcoffee #icedlatte |
| Sun 20 Dec | Facebook | Photo | Sunday in Kawit | The door opens at 8, the last cup is at 9. Come sit for a while. San Sebastian, Kawit. Menu: https://erlbrewcafe.page/menu | #ErlbrewCafe #KawitCafe #SundayCoffee |
| Mon 21 Dec | Instagram | Story | Coffee or matcha? | Poll: coffee or matcha? Tap one. We're open until 9 tonight. | #erlbrewcafe #matcha #coffee |
| Tue 22 Dec | Instagram | Reel | Croffle close-up | Strawberry cream, chocolate drizzle, a little mess. That's the point. Kawit, daily 8 AM–9 PM. Menu link in bio. | #croffles #kawitcafe #erlbrewcafe |
| Wed 23 Dec | Facebook | Photo | Coffee cart at celebrations | Weddings, birthdays, company gatherings. The cart comes to you. Kawit and nearby Cavite. Ask about your date: https://erlbrewcafe.page/events | #WeddingCoffeeCart #Kawit #ErlbrewCafe |
| Thu 24 Dec | Threads | Text | Christmas Eve | Regular hours today: 8 AM–9 PM. If that changes, we'll post it here first. | #erlbrewcafe #kawit |
| Fri 25 Dec | Instagram | Story | Merry Christmas | Merry Christmas from all of us in Kawit. We're here until 9 tonight. | #erlbrewcafe #kawitcafe |
| Sat 26 Dec | Facebook | Photo | Behind the counter | Every espresso is pulled when you order it. That's the whole trick. San Sebastian, Kawit, open daily 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu | #ErlbrewCafe #KawitCafe #Espresso |
| Sun 27 Dec | Instagram | Carousel | How to order | Walk in, order at the counter, find a seat. Bringing a group? Call ahead. Planning an event? The cart page has the details. Kawit, daily 8 AM–9 PM. | #erlbrewcafe #kawitcafe #cavitecoffee |
| Mon 28 Dec | Threads | Text | The quiet corner | The table by the wall is for one drink and one long pause. We saved it for you. | #erlbrewcafe #kawit |
| Tue 29 Dec | Google Business | Update | Book the cart for 2027 | Planning a 2027 wedding or birthday? Our mobile coffee cart serves Kawit and nearby Cavite. Send your date, venue and headcount: erlbrewcafe.page/events | #ErlbrewCafe #CoffeeCart #Kawit |
| Wed 30 Dec | Instagram | Reel | Matcha strawberry | Pink at the bottom, green on top. The matcha strawberry is on the menu. Kawit, daily 8 AM–9 PM. Menu link in bio. | #matchalatte #kawitcafe #erlbrewcafe |
| Thu 31 Dec | Instagram | Story | Last cup of 2026 | Last cup of the year. We're open until 9 tonight. Thank you for finding us in Kawit. | #erlbrewcafe #kawitcafe #2026 |
| Fri 1 Jan | Facebook | Photo | Happy New Year | Happy New Year from Erlbrew Cafe. We're open today, 8 AM–9 PM, on Azalea St. corner Advincula Ave., Kawit. Menu: https://erlbrewcafe.page/menu | #ErlbrewCafe #KawitCafe #NewYear |
| Sat 2 Jan | Instagram | Carousel | December frames | A few frames from the month: the counter, the cups, the people who stayed. Kawit, daily 8 AM–9 PM. Menu link in bio. | #erlbrewcafe #kawitcafe #cafevibes |
| Sun 3 Jan | Threads | Text | 2027 orders | What are you drinking in 2027? We're taking notes. | #erlbrewcafe #kawit |
| Mon 4 Jan | Google Business | Photo | Croffles | Strawberry cream, Biscoff, s'mores, chocolate Oreo, banana caramel. Pick a croffle, add a coffee. Open daily 8 AM–9 PM in Kawit. Menu: erlbrewcafe.page/menu | #ErlbrewCafe #Croffles #KawitCafe |
| Tue 5 Jan | Instagram | Reel | Iced Spanish Latte | The iced Spanish Latte, made in front of you. Kawit, daily 8 AM–9 PM. Menu link in bio. | #spanishlatte #kawitcoffee #erlbrewcafe |
| Wed 6 Jan | Facebook | Photo | Event inquiry | A coffee cart makes the room feel looked after. Tell us your date, venue and headcount: https://erlbrewcafe.page/events. Cafe open daily 8 AM–9 PM in Kawit. | #CoffeeCart #Kawit #ErlbrewCafe |
| Thu 7 Jan | Instagram | Story | Cart Q&A | Question sticker: what do you want to know about the coffee cart? Ask us. | #erlbrewcafe #kawitcafe |
| Fri 8 Jan | Instagram | Carousel | Menu 101: hot coffee | 8 oz or 12 oz. Americano from ₱69, Spanish Latte from ₱109. The full list is at the link in bio. Kawit, daily 8 AM–9 PM. | #erlbrewcafe #kawitcafe #coffeemenu |
| Sat 9 Jan | Facebook | Photo | Customer feature | Some orders become traditions. The iced Spanish Latte and a Biscoff croffle, again. If this is you, say hi next time. Kawit, daily 8 AM–9 PM. Menu: https://erlbrewcafe.page/menu | #ErlbrewCafe #KawitCafe #Regulars |
| Sun 10 Jan | Threads | Text | Sunday plan | Sunday plan: coffee, a croffle, no big decisions. Open 8–9 in San Sebastian, Kawit. | #erlbrewcafe #kawitcafe |
| Mon 11 Jan | Google Business | Update | Review ask | If we made your day a little better, a short Google review helps other people in Kawit find us. Thank you. | #ErlbrewCafe #KawitCafe |
| Tue 12 Jan | Instagram | Reel | Closing routine | The last cups, the chairs up, the quiet after a busy day. Open daily from 8 AM in Kawit. Menu link in bio. | #erlbrewcafe #kawitcafe #behindthescenes |
| Wed 13 Jan | Facebook | Photo | Visit us | Azalea St. corner Advincula Ave., San Sebastian, Kawit. Open daily 8 AM–9 PM. The menu is here: https://erlbrewcafe.page/menu | #ErlbrewCafe #KawitCafe #CaviteCoffee |

**Content mix check:** 5 Reels, 4 carousels, 8 Facebook photos, 4 Stories, 4 Google Business posts and 5 Threads text posts. Menu items appear throughout the month; events appear five times; behind-the-scenes twice; seasonal and holiday content six times. The seasonal pairing on 18 December is a feature, not a discount — confirm any real offer before posting it.

---

# 10. TRACKING PLAN

## 10.1 Google Search Console

1. Go to Search Console → Add property → **Domain** → enter `erlbrewcafe.page`.
2. Add the DNS TXT record in Cloudflare (or the current DNS host). Wait for verification.
3. Add a second **URL-prefix** property for `https://erlbrewcafe.page/` if you want page-level reports immediately.
4. Submit `https://erlbrewcafe.page/sitemap.xml`.
5. Use **URL Inspection** on `/`, `/menu`, `/events`, `/contact` and click **Request indexing** for each.
6. Check **Pages** for excluded URLs, **Core Web Vitals** for mobile, and **Enhancements** for Local business, Breadcrumbs and FAQ.
7. Turn on email alerts. Review the **Queries** report weekly.

## 10.2 Google Analytics 4

1. Create a GA4 property and a web data stream for `https://erlbrewcafe.page`.
2. Copy the Measurement ID (`G-XXXXXXXXXX`). Do not guess it.
3. Add the consent-aware snippet below in the `<head>` of every page, before other scripts.
4. Update the cookie banner. The current banner says the site uses no analytics; that will be false once GA4 is live.
5. Mark these as key events: `generate_lead` (event inquiry success), `click_call`, `click_directions`, `click_menu`, `view_menu`, `view_events`, `social_click`.
6. Link GA4 to Search Console: Admin → Product links → Search Console links.
7. Test in Realtime and DebugView before trusting reports.

```html
<!-- GA4: replace G-XXXXXXXXXX with the real Measurement ID -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

When the visitor chooses "Allow analytics" in the banner, call:

```js
gtag('consent', 'update', { analytics_storage: 'granted' });
```

**Suggested cookie-banner copy:**

> We use a few essential cookies to keep this site running. With your permission, we also use Google Analytics to see which pages help people find us. No ads. You can change your choice anytime.

Buttons: **Allow analytics** / **Essential only**. Update the privacy and cookie pages to match.

## 10.3 What to check weekly

| Metric | Where | What good looks like | What to do if it is not |
|---|---|---|---|
| Impressions and clicks | Search Console → Performance | Clicks trending up month over month; CTR 2–6% for local queries | Improve title/meta for pages with impressions but low CTR |
| Average position | Search Console | Top 10 for long-tail local phrases within 3 months | Add internal links and a short FAQ section to the weak page |
| Indexed pages | Search Console → Pages | `/`, `/menu`, `/events`, `/contact` indexed, no errors | Inspect the URL, fix canonical/noindex, request indexing |
| Menu and events page views | GA4 → Pages and screens | Menu is a top-three page; events gets steady views | Add links from the homepage and Google Business Profile |
| Event inquiries | GA4 `generate_lead` | At least 1–3 real inquiries per week once traffic starts | Test the form, check spam, add a phone alternative |
| Calls and directions | GA4 events + Google Business Profile | Direction requests higher than calls for a walk-in cafe | Make the address and map link more prominent |
| Google reviews | Google Business Profile | New reviews every week; reply rate near 100% | Ask in person, add a QR card, reply to every review |
| Form errors / 404s | Server logs + GA4 | No repeated 404s on menu/events/contact | Fix links and redirects |

## 10.4 What to check monthly

| Metric | Where | What good looks like after 3 months |
|---|---|---|
| Keyword visibility | Search Console → Queries | 5–10 local phrases in the top 10, including "cafe in Kawit" variants |
| Organic sessions | GA4 | Steady growth from the baseline; 300–800 sessions/month is a reasonable early range for a new local cafe |
| Engagement rate | GA4 | 40%+ engaged sessions; menu and contact pages are not bounce dead-ends |
| Event leads | GA4 + inbox | 3–10 qualified inquiries/month, with date, venue and headcount |
| Google reviews | Google Business Profile | 15–30 new reviews in the first 3 months, rating 4.6+ if service is consistent |
| Local actions | Google Business Profile | Calls, direction requests and website clicks all increasing month over month |
| Core Web Vitals | Search Console | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile on mobile |
| Index coverage | Search Console | No unexpected "Crawled — currently not indexed" or soft 404s on the four core pages |
| Citations / NAP | Manual check | Facebook, Instagram, Google and website show the same address and phone |
| Content freshness | Manual | At least 4 new posts/month; menu prices updated when they change |

## 10.5 A realistic "good" after 3 months

- All four core pages are indexed and show in Search Console with no errors.
- The Google Business Profile has the correct address, phone, hours, category, services and 10 Q&As.
- 15–30 new Google reviews, with a reply to every one. Do not promise a 5.0 rating; promise a response.
- Search Console shows growing impressions and 5–10 local phrases in the top 10. "Coffee shop near me" may still be volatile; long-tail phrases like "coffee cart Kawit" should move first.
- GA4 shows 300–800 organic sessions/month and 3–10 real event inquiries/month. If inquiries are lower, fix the form and add a phone CTA before adding more content.
- Mobile Core Web Vitals pass: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Facebook and Instagram have a claimed username, complete profiles, consistent hours and a menu link that works.

These are directions, not guarantees. Local rankings depend on proximity, competition, review volume and how consistently the profile and site are maintained.

---

# [NEEDS INFO]

Please confirm these before publishing. I did not invent answers for them.

1. **Canonical address.** The website says `Unit 1C, Wash 'n Spices Auto Oasis, Lot 4 Azalea St. corner Advincula Ave., San Sebastian, Kawit 4104`. The public Google listing shows `Masaito, Lot 4 Azalea ST, Cor Advincula Ave, Kawit, 4104 Cavite`. Which is correct for customers? Update Google first, then the site, schema and socials.
2. **Phone number.** `+63 927 330 0854` is publicly listed on Google but was not on the website. Confirm it is the number you want published, and whether calls or messages are preferred.
3. **Signature items / best sellers.** The example "Pistachio Latte" is not on the current menu. Which items should be featured as signatures? Until confirmed, the copy features real menu items without calling them best sellers.
4. **Target customers.** Students, remote workers, couples, event clients, families? This affects captions and which amenities to verify.
5. **Competitors.** Up to three nearby cafes or event venues, if you want a comparison or local-pack plan.
6. **Logo usage.** The square `Est. 2026` logo in uploads appears to be the official mark. Confirm it can be used on Google, schema and social profiles.
7. **Parking, WiFi, outlets, accessibility, outdoor seating, pet policy.** These are common Google attributes and customer questions. Do not add them until confirmed.
8. **Takeout, delivery and reservations.** The site says walk in and call ahead for groups, but does not promise delivery or table booking.
9. **Event details.** Capacity at the cafe, travel radius, minimum spend, packages, lead time, deposit and cancellation policy. The events page currently asks for a custom quote, which is accurate but thin.
10. **Allergens and dietary options.** Dairy-free milk, decaf, gluten-free options, nut warnings and cross-contact policy.
11. **Holiday hours.** The site says "check our socials" for holidays. Confirm Christmas, New Year and local fiesta hours before posting the calendar.
12. **GA4 Measurement ID** and who owns the Google Analytics, Search Console, Google Business Profile and social accounts.
13. **Custom domain decision.** Is `erlbrewcafe.com` available and approved for purchase? If yes, the migration plan above applies.
14. **Customer photos and quotes.** Written permission before featuring a customer or reposting their photo.
15. **Seasonal promo details.** The calendar uses seasonal features, not discounts. If you want a real promo, confirm the offer, dates, price and terms first.
16. **Official business name and any registered trade name** for Google and legal pages.
