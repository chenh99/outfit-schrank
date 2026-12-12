"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { datumVon, monatsName, monatVon, wochenImMonat, type Datum } from "@/lib/datum";

const WOCHENTAGE = [
  { kurz: "Mo", lang: "Montag" },
  { kurz: "Di", lang: "Dienstag" },
  { kurz: "Mi", lang: "Mittwoch" },
  { kurz: "Do", lang: "Donnerstag" },
  { kurz: "Fr", lang: "Freitag" },
  { kurz: "Sa", lang: "Samstag" },
  { kurz: "So", lang: "Sonntag" },
];

// Monatskalender der Runde (INN-34): getragene Tage gefüllt, heute mit Ring.
// Ein getragener Tag lässt sich antippen; die Pfeile führen vom ersten Monat der Runde bis heute.
export default function Kalender({
  getragen,
  heute,
  gewaehlt,
  onWaehlen,
}: {
  getragen: Datum[];
  heute: Datum;
  gewaehlt: Datum | null;
  onWaehlen: (datum: Datum | null) => void;
}) {
  const jetzt = monatVon(heute);
  const erster = getragen.length ? monatVon([...getragen].sort()[0]) : jetzt;
  const [{ jahr, monat }, setAnsicht] = useState(jetzt);

  const index = (m: { jahr: number; monat: number }) => m.jahr * 12 + m.monat;
  const zurueckGeht = index({ jahr, monat }) > index(erster);
  const vorGeht = index({ jahr, monat }) < index(jetzt);

  function blaettern(schritt: number) {
    const n = index({ jahr, monat }) + schritt;
    setAnsicht({ jahr: Math.floor(n / 12), monat: n % 12 });
    onWaehlen(null);
  }

  const titel = monatsName(jahr, monat);

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => blaettern(-1)}
          disabled={!zurueckGeht}
          aria-label="Vormonat"
          className="flex size-11 items-center justify-center text-navy disabled:opacity-30"
        >
          <ChevronLeft className="size-5" strokeWidth={1.75} />
        </button>
        <h2 aria-live="polite" className="font-serif text-title text-navy">
          {titel}
        </h2>
        <button
          type="button"
          onClick={() => blaettern(1)}
          disabled={!vorGeht}
          aria-label="Nächster Monat"
          className="flex size-11 items-center justify-center text-navy disabled:opacity-30"
        >
          <ChevronRight className="size-5" strokeWidth={1.75} />
        </button>
      </div>

      <table className="mt-1 w-full table-fixed border-collapse text-center">
        <caption className="sr-only">Getragene Outfits im {titel}</caption>
        <thead>
          <tr>
            {WOCHENTAGE.map((w) => (
              <th key={w.kurz} scope="col" className="pb-1 text-label font-normal text-navy">
                <abbr title={w.lang} className="no-underline">
                  {w.kurz}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {wochenImMonat(jahr, monat).map((woche, w) => (
            <tr key={w}>
              {woche.map((tag, i) => {
                if (tag === null) return <td key={i} />;
                const datum = datumVon(jahr, monat, tag);
                const istGetragen = getragen.includes(datum);
                const istHeute = datum === heute;
                const istGewaehlt = datum === gewaehlt;
                // Heute: voll gefüllt (navy). Vergangene getragene Tage: eingekringelt. Gewählt: kobaltblau.
                const kreis = [
                  "mx-auto flex size-11 items-center justify-center rounded-full text-body",
                  istGewaehlt
                    ? "bg-kobalt text-weiss"
                    : istHeute
                      ? "bg-navy text-weiss"
                      : istGetragen
                        ? "border-2 border-navy text-navy"
                        : "text-navy",
                ].join(" ");
                return (
                  <td key={i} className="p-0.5">
                    {istGetragen ? (
                      <button
                        type="button"
                        onClick={() => onWaehlen(istGewaehlt ? null : datum)}
                        aria-pressed={istGewaehlt}
                        aria-current={istHeute ? "date" : undefined}
                        aria-label={`${tag}., getragen${istHeute ? ", heute" : ""} – Outfit ansehen`}
                        className={kreis}
                      >
                        {tag}
                      </button>
                    ) : (
                      <span aria-current={istHeute ? "date" : undefined} className={kreis}>
                        {tag}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
