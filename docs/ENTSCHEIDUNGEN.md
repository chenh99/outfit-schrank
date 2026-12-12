# Entscheidungen

> Hier hält Claude fest, was im Projekt festgelegt wurde, damit es in späteren Sessions noch gilt.
> Format: Datum — Entscheidung — Grund

- 2026-10-08 — Stack: Next.js + Tailwind + Supabase + Vercel — Kursvorgabe
- 2026-10-08 — Sprache der Oberfläche: Deutsch — Zielgruppe NDU-Studierende
- 2026-12-12 — Issues liegen in Linear, Team INN, Projekt Produkt 3 · Outfit aus dem eigenen Schrank; es gilt docs/INNOLAB.md — Innolab-Regeln
- 2026-12-12 — Technik Slice 1: kein externer Dienst über Next.js, Supabase und Vercel hinaus — kein Issue (INN-4 bis INN-8) braucht mehr
- 2026-12-12 — Fotos im Dateispeicher von Supabase; Art, Kurzname und getragene Outfits in der Supabase-Datenbank — gehört zum festen Stack
- 2026-12-12 — Outfit-Zufall nach Art rechnet die App selbst, keine KI — Slice 1 laut Produkt-Brief (KI kommt in Slice 2)
- 2026-12-12 — Schon getragene Outfits dürfen wieder vorgeschlagen werden und zeigen, wann sie zuletzt getragen wurden — Entscheidung der Product Ownerin/des Product Owners am 12.12.2026
- 2026-12-12 — Slice 1 ist die Capsule aus 16 Teilen im festen Raster mit zehn Looks. Zufall nach Art, Anlass, Kleid und „Zuletzt getragen am …“ gelten nicht mehr (Slice 2). — Projektbeschreibung in Linear (Entscheidung Markus/Product Owner)
- 2026-12-12 — Look: Marke „Archive Studio“ aus Figma (Datei Archive-Studio); Tokens in src/app/globals.css, Schriften DM Serif Display und Albert Sans über next/font/google — INN-10
- 2026-12-12 — Slice 1 ist die 3×3×3-Capsule: 3 Oberteile, 3 Layer, 3 Unterteile im Raster 3 × 3, 27 Looks; Schuhe in Slice 2. Ersetzt die Capsule aus 16 Teilen im Raster 4×4 — Entscheidung Product Owner
- 2026-12-12 — Supabase-Projekt: outfit-schrank (Projekt-ID zqkglnkbifqogfwtbxeo, Region eu-central-1) — einziges Projekt dieses Repos
- 2026-12-12 — Slice 1: ein gemeinsamer Schrank ohne Login. Tabelle `teile` und Dateispeicher `schrank`: Wer den Link hat, kann lesen, hochladen und löschen; ändern kann niemand. Grenzen (Art passt zur Zeile, 9 Felder, Kurzname bis 40 Zeichen, nur JPG/PNG/WebP bis 2 MB) prüft die Datenbank selbst. Login kommt in Slice 2 — INN-5, freigegeben von Markus (nur Beispielfotos, keine Personendaten)
