# Boulevard Autogarage – website

Statische website (HTML, CSS, JS) voor Boulevard Autogarage, Fluorweg 49j, 3812 RW Amersfoort.

- `index.html` – de pagina (teksten, SEO, schema.org)
- `assets/css/style.css` – opmaak
- `assets/js/main.js` – afspraakformulier → WhatsApp, openingstijden "nu open"
- `assets/img/` – logo, (vage) autofoto voor de hero, social-afbeelding, iconen
- `assets/fonts/inter.woff2` – lettertype Inter (lokaal, geen Google Fonts)

Live via GitHub Pages: https://ubadamhimid.github.io/boulevardautogarage/
Eigen domein later? Vervang dan overal `https://ubadamhimid.github.io/boulevardautogarage/` door het nieuwe adres (index.html, robots.txt, sitemap.xml).

## Dienstpagina's (lokale SEO)
Elke dienst heeft een eigen pagina (`apk-keuring-amersfoort/`, `onderhoud-amersfoort/`, enz.) met eigen titel, beschrijving, FAQ en schema.org (Service, BreadcrumbList, FAQPage). Deze pagina's worden gegenereerd met `build_pages.py` (staat in de projectbestanden, map `website-bron`). Nieuwe pagina's ook toevoegen aan `sitemap.xml`.
