import { Check } from "lucide-react";
import { BEISPIELE, artVonFeld } from "@/lib/schrank";

// Gezeichnete Silhouetten je Feld (keine Fotos) – Farben nur aus den Tokens.
const UMRISS = "stroke-navy";
const SILHOUETTE: Record<number, { pfad: string; farbe: string; linie?: string }> = {
  1: { pfad: "M11 4 6 6 2 11l4 3 2-2v16h16V12l2 2 4-3-4-5-5-2q-5 4-10 0Z", farbe: "fill-weiss" }, // T-Shirt
  2: { pfad: "M12 4 7 6 4 20l4 1 1-9v16h14V12l1 9 4-1-3-14-5-2-4 4Z", farbe: "fill-weiss", linie: "M16 8v20" }, // Bluse
  3: { pfad: "M11 4v4q-1 4-2 6v14h14V14q-1-2-2-6V4q-5 5-10 0Z", farbe: "fill-punkt-schwarz" }, // Top
  4: { pfad: "M12 4 7 6 4 24l4 1 1-12v15h14V13l1 12 4-1-3-18-5-2-4 4Z", farbe: "fill-punkt-beige", linie: "M16 8v20" }, // Strickjacke
  5: { pfad: "M12 4 7 6 4 24l4 1 1-12v15h14V13l1 12 4-1-3-18-5-2q-4 3-8 0Z", farbe: "fill-greige" }, // Pullover
  6: { pfad: "M12 4 7 6 4 24l4 1 1-12v15h14V13l1 12 4-1-3-18-5-2-4 4Z", farbe: "fill-navy", linie: "M12 4l4 10 4-10" }, // Blazer
  7: { pfad: "M9 4h14l1 24h-6l-2-16-2 16H8Z", farbe: "fill-punkt-blau" }, // Jeans
  8: { pfad: "M9 4h14l1 24h-6l-2-16-2 16H8Z", farbe: "fill-punkt-schwarz" }, // Stoffhose
  9: { pfad: "M11 5h10l4 22H7Z", farbe: "fill-greige" }, // Rock
};

// Ein Beispiel-Look: aus jeder Zeile ein Teil.
const LOOK = [2, 6, 7];

// Erklärbild der Startseite: das 3×3-Raster mit Silhouetten – bleibt gleich, auch wenn der Schrank voll ist.
export default function HeroRaster() {
  return (
    <ul
      className="mx-auto grid w-[252px] grid-cols-3 gap-1.5"
      aria-label={`3 Oberteile, 3 Layer, 3 Unterteile im Raster 3 mal 3. Ein Look aus jeder Zeile, zum Beispiel ${LOOK.map((f) => BEISPIELE[f]).join(", ")}.`}
    >
      {Array.from({ length: 9 }, (_, i) => i + 1).map((feld) => {
        const im = LOOK.includes(feld);
        const s = SILHOUETTE[feld];
        return (
          <li
            key={feld}
            className={`relative flex aspect-square flex-col items-center justify-center px-1 text-center ${
              im ? "border-2 border-navy bg-sky" : "border border-linie bg-weiss"
            }`}
          >
            {im && (
              <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-navy text-weiss">
                <Check size={12} strokeWidth={3} aria-hidden="true" />
              </span>
            )}
            <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
              <path d={s.pfad} className={`${s.farbe} ${UMRISS}`} strokeWidth={1.2} strokeLinejoin="round" />
              {s.linie && <path d={s.linie} className={`fill-none ${s.farbe === "fill-navy" ? "stroke-weiss" : "stroke-navy"}`} strokeWidth={1.2} />}
            </svg>
            <span className="mt-1 text-[10px] uppercase leading-tight tracking-[0.08em] text-navy">
              {artVonFeld(feld)}
            </span>
            <span className="text-[11px] leading-tight text-navy">
              z. B. <span className="whitespace-nowrap">{BEISPIELE[feld]}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
