// Der Tag wechselt um Mitternacht deutscher Zeit – egal, wo der Server steht (INN-34).
const BERLIN = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// „2026-12-12“ – so lassen sich Tage einfach vergleichen.
export type Datum = string;

export function berlinDatum(zeitpunkt: Date | string): Datum {
  return BERLIN.format(new Date(zeitpunkt));
}

// Jahr und Monat (0 = Januar) eines Datums
export function monatVon(datum: Datum) {
  const [jahr, monat] = datum.split("-").map(Number);
  return { jahr, monat: monat - 1 };
}

export function datumVon(jahr: number, monat: number, tag: number): Datum {
  return `${jahr}-${String(monat + 1).padStart(2, "0")}-${String(tag).padStart(2, "0")}`;
}

// Die Wochen eines Monats, Montag zuerst; leere Felder vor dem 1. und nach dem letzten Tag sind null.
export function wochenImMonat(jahr: number, monat: number): (number | null)[][] {
  const tage = new Date(Date.UTC(jahr, monat + 1, 0)).getUTCDate();
  const vorne = (new Date(Date.UTC(jahr, monat, 1)).getUTCDay() + 6) % 7;
  const felder: (number | null)[] = [
    ...Array<null>(vorne).fill(null),
    ...Array.from({ length: tage }, (_, i) => i + 1),
  ];
  while (felder.length % 7) felder.push(null);
  return Array.from({ length: felder.length / 7 }, (_, w) => felder.slice(w * 7, w * 7 + 7));
}

export function monatsName(jahr: number, monat: number) {
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(jahr, monat, 1)),
  );
}

export function tagName(datum: Datum) {
  const { jahr, monat } = monatVon(datum);
  return new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(jahr, monat, Number(datum.slice(8)))),
  );
}
