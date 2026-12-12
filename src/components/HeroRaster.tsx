import { BEISPIELE, artVonFeld } from "@/lib/schrank";

// Erklärbild der Startseite: das leere 3×3-Raster aus dem Schrank – bleibt leer, auch wenn der Schrank voll ist.
export default function HeroRaster() {
  return (
    <ul
      className="mx-auto grid w-[204px] grid-cols-3 border-l border-t border-linie"
      aria-label="3 Oberteile, 3 Layer, 3 Unterteile im Raster 3 mal 3"
    >
      {Array.from({ length: 9 }, (_, i) => i + 1).map((feld) => (
        <li
          key={feld}
          className="flex aspect-[4/5] flex-col items-center justify-center border-b border-r border-linie bg-weiss px-1 text-center"
        >
          <span className="text-[12px] leading-tight text-greige">{artVonFeld(feld)}</span>
          <span className="mt-1 text-[11px] leading-tight text-greige">
            z. B. <span className="whitespace-nowrap">{BEISPIELE[feld]}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
