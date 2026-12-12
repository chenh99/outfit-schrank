// Die Anlässe zur Wahl vor dem Look (INN-6). Sie stehen nur über dem Look und ändern die 27 Looks noch nicht.
export const ANLAESSE = [
  { slug: "office", name: "Office", zusatz: "Business casual" },
  { slug: "business-meeting", name: "Business-Meeting" },
  { slug: "business-lunch", name: "Business Lunch" },
  { slug: "afterwork", name: "Afterwork" },
] as const;

export type Anlass = (typeof ANLAESSE)[number];

// Aus der Adresse (/look?anlass=…) den Anlass holen; Unbekanntes zählt als „kein Anlass“.
export function anlassVon(slug: string | string[] | undefined): Anlass | undefined {
  return ANLAESSE.find((a) => a.slug === slug);
}

export function anlassText(anlass: Anlass) {
  return "zusatz" in anlass ? `${anlass.name} · ${anlass.zusatz}` : anlass.name;
}
