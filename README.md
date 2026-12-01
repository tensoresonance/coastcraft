# COASTCRAFT — Tsim Bei Tsui Eco-Digital Twin

*Your Story Created Here is Your Relationship To This Place*

**EcoTourism → Philanthropy Tourism → Ownership Revitalisation**

Prototype website for the EMAHK Sustainable Tourism for Tomorrow — Tsim Bei Tsui Challenge.

Live site (GitHub Pages): https://tensoresonance.github.io/coastcraft/

## What is on the page

1. **Hero** — challenge badge, title, progression line, slogan and two calls to action.
2. **Interactive Eco-Digital Twin Map** — Deep Bay map with three toggleable zones, three workshop pins and a floating "Live Digital Twin Log" widget (prototype demo data).
3. **5-Step Verified Impact Journey** — with the governance rule on AI drafts and the villager and academic veto.
4. **Four Lawful Year-1 Onshore Workshops** — cards plus a mock booking dialog. The fourth (Mother-of-Pearl Inlay Craft) has no map pin; its craft partner, material source and any heritage listing are To Be Validated.
5. **Proof of Concept, Regulatory Honesty and Business Model** — Sha Kiu pilot, two-phase compliance table, three-contract revenue model, illustrative split bar and capacity guardrails.
6. **Trail Story Submission Demo and GSTC Alignment** — mock story form, four-pillar matrix, audit-ready KPIs and team roles.

## Structure

```
index.html              Page markup and copy
assets/css/base.css     Reset and element defaults
assets/css/style.css    Design tokens, layout and components
assets/js/gate.js       Access-code screen shown before the page
assets/js/main.js       Navigation, reveal, twin log, booking dialog, story form
assets/js/map.js        MapLibre map, zone layers, toggles and pins
assets/js/zones-data.js Indicative zone geometry (GeoJSON)
assets/img/*.webp       Web-optimised copies of the field photos
image/*.JPG             Original field photos (unchanged, not loaded by the page)
.nojekyll               Serve files as-is on GitHub Pages
```

No build step and no backend. Open `index.html` through any static server, for example:

```
python3 -m http.server 8000
```

## Access code

The page opens behind a simple access screen (team preview). This is a client-side screen only, not real security: GitHub Pages is a static host and this repository is public, so the files and photos can still be reached directly. The code is asked again on every page load because nothing is stored in the browser.

## Prototype honesty

- The live log, booking dialog and story form are front-end demonstrations. Nothing is sent, stored or uploaded.
- No AI model, Instagram feed or other external data source is connected.
- The 40 / 25 / 25 / 10 revenue split, the 12–15 guests per group and 2 groups per day limits, pricing and return rate are illustrative targets **to be validated**.
- Zone outlines are indicative. They are drawn from OpenStreetMap features and are not statutory boundaries or the proposed Coastal Protection Park boundary. Whether the Sha Kiu shed falls inside a future statutory boundary is **to be validated**. Pin positions are approximate.
- Year 1 includes no boat rides, no on-site cooking and no mudflat entry.
- "Ownership" means psychological stewardship, not legal ownership of land.

## Sources and credits

- AFCD, Proposed Coastal Protection Park: https://www.afcd.gov.hk/english/conservation/con_mar/con_mar_cpp/con_mar_cpp.html
- AFCD, Ramsar Site enforcement (Schedule 6 restricted area): https://www.afcd.gov.hk/english/conservation/con_wet/con_wet_look/con_wet_look_enf/con_wet_look_enf.html
- GSTC Destination Criteria v2.0: https://www.gstc.org/wp-content/uploads/GSTC-Destination-Criteria-v2.0.pdf
- EMAHK TBT Challenge, Briefing to Teams, 6 November 2026
- Team field interview, Sha Kiu, November 2026
- Map data © OpenStreetMap contributors (ODbL); base map tiles by OpenFreeMap; map library MapLibre GL JS
- Icons: Lucide. Fonts: Clash Display and General Sans (Fontshare), Playfair Display and Kaushan Script (Google Fonts)
- Photographs: taken by the team at Deep Bay, November 2026
