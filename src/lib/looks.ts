import type { Teil } from "@/lib/schrank";

export type Look = { oberteil: Teil; layer: Teil; unterteil: Teil };

// Look Nummer n (0 bis 26) der 3×3×3-Capsule. Die Teile je Art sind nach Feld sortiert.
// Das Oberteil wechselt jeden Tag, das Layer alle 3 Tage, das Unterteil alle 9 Tage –
// so kommen alle 27 Kombinationen einmal vor, bevor sich eine wiederholt.
export function lookNummer(n: number, oberteile: Teil[], layer: Teil[], unterteile: Teil[]): Look {
  const tag = ((n % 27) + 27) % 27;
  return {
    oberteil: oberteile[tag % 3],
    layer: layer[Math.floor(tag / 3) % 3],
    unterteil: unterteile[Math.floor(tag / 9)],
  };
}

export function alleLooks(oberteile: Teil[], layer: Teil[], unterteile: Teil[]): Look[] {
  return Array.from({ length: 27 }, (_, n) => lookNummer(n, oberteile, layer, unterteile));
}
