# Antik70 Shopify OS 2.0 Design — Produktseite

Dieses Verzeichnis enthält das **Antik70 Atelier** Shopify-Design (OS 2.0), das die Farbwelt und Typografie der Landingpage mit der bewährten, gerahmten Struktur des alten Shops (`antik70.de/shop`) verbindet.

## Gestaltungsprinzipien

- **Kein Full-Width-Layout**: Zentrierter, gerahmter Shop-Container (`max-width: 1200px`, anpassbar im Theme-Editor) auf dem warmen `--paper`-Hintergrund mit dem dezenten Ornamentmuster der Landingpage.
- **Scoping über `.a70`**: Alle Design-Tokens liegen unter `.a70` (`--wine`, `--wine-dark`, `--paper`, `--ink`, `--muted`, `--rule`) und lassen sich sowohl als eigenes Theme als auch konfliktfrei in bestehende Themes (z. B. Dawn) einbinden.
- **Einheitliches Object-Fit-Bildraster**: Produktbilder in Galerie (4:3-Hauptbühne + 1:1-Thumbnails) und Karten (4:3) füllen ihre Rahmen sauber via `object-fit: cover` – mit optionalem Umschalter auf `contain` und Zoom-Lightbox für hohe Leuchten.
- **Detailreiche Produktkarten** (`snippets/a70-product-card.liquid`): Kategorie, Artikelnummer, Stil- & Lagerstatus-Badges, 3-zeiliger Technik-Block (Material, Maße/Höhe, Fassung/Glas), Preis mit MwSt.-/Versandhinweis, Lieferzeit und Direkt-Warenkorb.

## Empfohlene Produkt-Metafelder in Shopify

Namespace: `antik70` (Typ jeweils *Einzeiliger Text*):

| Metafeld-Key | Beispielwert | Verwendung |
|---|---|---|
| `antik70.kurzbeschreibung` | `Zuglampe mit weißen Gläsern, 3-flammig, verstellbare Glashalter` | Untertitel auf Produktseite & in Produktkarten |
| `antik70.stil` | `Jugendstil` | Stil-Badge & Metazeile |
| `antik70.lieferzeit` | `Lieferzeit 1–2 Werktage` | Verfügbarkeitsbox & Produktkarte |
| `antik70.lampengestell` | `Messing antik, Schirme schwenkbar` | Quick-Specs & Techniktabelle |
| `antik70.hoehe` | `60–130 cm (stufenlos)` | Quick-Specs, Techniktabelle & Karte |
| `antik70.breite` | `ca. 88 cm` | Quick-Specs & Techniktabelle |
| `antik70.glashalter` | `Ø 6 cm` | Techniktabelle |
| `antik70.fassung` | `3 × E27, max. 60 W` | Quick-Specs, Techniktabelle & Karte |
| `antik70.glasschirme` | `3 × Opal-weiß Schusterschirm Ø 25 cm, matt` | Techniktabelle |
| `antik70.kabel` | `Stoffummantelt, dunkelbraun (verstärkt)` | Techniktabelle |
| `antik70.gewaehrleistung` | `Diese Leuchte hat eine 2-jährige Gewährleistung.` | Hinweisbox |

## Vorschau

Eine eigenständige HTML-Vorschau mit interaktiver Galerie, Lightbox, Variantenwahl, Warenkorb-Drawer und Anfrage-Modal liegt unter `preview/product.html` (bzw. direkt im Chat-Artifact).
