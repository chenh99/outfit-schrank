import { supabase } from "@/lib/supabase";

export const ARTEN = ["Oberteil", "Layer", "Unterteil"] as const;
export type Art = (typeof ARTEN)[number];

// Mehrzahl für die Meldung „Du hast schon drei …“
export const ART_MEHRZAHL: Record<Art, string> = {
  Oberteil: "Oberteile",
  Layer: "Layer",
  Unterteil: "Unterteile",
};

// Zeile 1 Oberteile (Feld 1–3), Zeile 2 Layer (4–6), Zeile 3 Unterteile (7–9)
export const FELDER: Record<Art, number[]> = {
  Oberteil: [1, 2, 3],
  Layer: [4, 5, 6],
  Unterteil: [7, 8, 9],
};

export const BEISPIELE: Record<number, string> = {
  1: "T-Shirt",
  2: "Bluse",
  3: "Top",
  4: "Strickjacke",
  5: "Pullover",
  6: "Blazer",
  7: "Jeans",
  8: "Stoffhose",
  9: "Rock",
};

export const FARBEN = [
  { wert: "weiss", name: "Weiß", punkt: "bg-punkt-weiss" },
  { wert: "schwarz", name: "Schwarz", punkt: "bg-punkt-schwarz" },
  { wert: "grau", name: "Grau", punkt: "bg-punkt-grau" },
  { wert: "beige", name: "Beige", punkt: "bg-punkt-beige" },
  { wert: "blau", name: "Blau", punkt: "bg-punkt-blau" },
  { wert: "andere", name: "andere Farbe", punkt: "bg-greige" },
] as const;
export type Farbe = (typeof FARBEN)[number]["wert"];

export function farbeVon(wert: string | null) {
  return FARBEN.find((f) => f.wert === wert) ?? null;
}

export function artVonFeld(feld: number): Art {
  return feld <= 3 ? "Oberteil" : feld <= 6 ? "Layer" : "Unterteil";
}

export type Teil = {
  id: string;
  art: Art;
  kurzname: string;
  farbe: Farbe | null;
  feld: number;
  foto_pfad: string;
};

export const BUCKET = "schrank";

export function fotoUrl(pfad: string) {
  return supabase.storage.from(BUCKET).getPublicUrl(pfad).data.publicUrl;
}

export async function ladeTeile() {
  return supabase
    .from("teile")
    .select("id, art, kurzname, farbe, feld, foto_pfad")
    .order("feld")
    .returns<Teil[]>();
}

// Wie viele Tage der Runde schon getragen sind (0 bis 27) – INN-8.
export async function ladeFortschritt() {
  return supabase.from("getragen").select("tag", { count: "exact", head: true });
}

// Die getragenen Tage der Runde mit Zeitpunkt – INN-8, Kalender INN-34.
export async function ladeGetragen() {
  return supabase
    .from("getragen")
    .select("tag, getragen_am")
    .order("tag")
    .returns<{ tag: number; getragen_am: string }[]>();
}
