"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Shuffle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { tagName, type Datum } from "@/lib/datum";
import type { Look } from "@/lib/looks";
import Kalender from "@/components/Kalender";
import DreiTeile from "@/components/DreiTeile";

const TAGE = 27;

// look: welches der 27 Outfits (0 bis 26) an dem Tag getragen wurde
export type Eintrag = { tag: number; look: number; datum: Datum };

type Status = "offen" | "speichert" | "neustart";

// Das Outfit von heute mit „Ziehe ich an“ und „Anderes Outfit“, darunter der Fortschritt und der Kalender der Runde.
// Pro Kalendertag zählt ein Outfit, und jedes der 27 kommt pro Runde nur einmal vor; beides prüft auch die Datenbank (INN-34).
export default function TagesLook({
  eintraege: anfang,
  heute,
  looks,
  vorschlag,
}: {
  eintraege: Eintrag[];
  heute: Datum;
  looks: Look[];
  vorschlag: number;
}) {
  const router = useRouter();
  const [eintraege, setEintraege] = useState(anfang);
  const [status, setStatus] = useState<Status>("offen");
  const [fehler, setFehler] = useState<string | null>(null);
  const [gewaehlt, setGewaehlt] = useState<Datum | null>(null);
  const [aktuell, setAktuell] = useState(vorschlag);
  // Sperre gegen zweimal schnell tippen – greift schon, bevor der Knopf neu gezeichnet ist.
  const laeuft = useRef(false);
  const runde = useRef<HTMLElement>(null);

  const getragen = eintraege.length;
  const geschafft = getragen >= TAGE;
  const heuteGetragen = eintraege.some((e) => e.datum === heute);
  const frueher = eintraege.filter((e) => e.datum !== heute).toReversed();
  // Outfits, die in dieser Runde noch nicht getragen sind – außer dem, das gerade gezeigt wird.
  const andere = looks.map((_, n) => n).filter((n) => n !== aktuell && !eintraege.some((e) => e.look === n));
  const look = looks[aktuell];

  // Tipp auf einen Tag im Kalender: heute → nach oben zum Outfit von heute, sonst zum Eintrag unter „Bisher getragen“.
  function zeigeTag(datum: Datum | null) {
    setGewaehlt(datum);
    if (!datum) return;
    const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ziel = datum === heute ? document.querySelector("main h1") : document.getElementById(`tag-${datum}`);
    ziel?.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" });
  }

  function anderesOutfit() {
    setAktuell(andere[Math.floor(Math.random() * andere.length)]);
  }

  async function zieheIchAn() {
    if (laeuft.current) return;
    laeuft.current = true;
    setStatus("speichert");
    setFehler(null);
    const { error } = await supabase.from("getragen").insert({ tag: getragen + 1, look: aktuell });
    if (error) {
      // 23505: Heute (oder dieses Outfit) ist schon eingetragen, z. B. auf einem anderen Handy.
      setFehler(
        error.code === "23505"
          ? "Heute ist schon ein Outfit getragen. Das nächste kommt morgen."
          : "Das hat nicht geklappt. Lade die Seite bitte neu und versuch es noch einmal.",
      );
      setStatus("offen");
      laeuft.current = false;
      if (error.code === "23505") router.refresh();
      return;
    }
    setEintraege([...eintraege, { tag: getragen + 1, look: aktuell, datum: heute }]);
    setStatus("offen");
    // Den Kalender mit dem neu markierten Tag ins Bild holen – ohne Animation bei „Bewegung reduzieren“.
    const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => runde.current?.scrollIntoView({ block: "end", behavior: ruhig ? "auto" : "smooth" }));
    // Der Knopf ist jetzt weg; die Sperre wieder frei, damit an Tag 27 „Neue Runde starten“ geht.
    laeuft.current = false;
  }

  async function neueRunde() {
    if (laeuft.current) return;
    laeuft.current = true;
    setStatus("neustart");
    setFehler(null);
    const { error } = await supabase.from("getragen").delete().gte("tag", 1);
    if (error) {
      setFehler("Die neue Runde konnte nicht starten. Versuch es bitte noch einmal.");
      setStatus("offen");
      laeuft.current = false;
      return;
    }
    // Die Seite lädt neu und zeigt wieder Tag 1.
    router.refresh();
  }

  return (
    <>
      <h1 className="mt-4 font-serif text-unterueberschrift text-navy">
        Heute: {look.oberteil.kurzname}, {look.layer.kurzname}, {look.unterteil.kurzname}. So hast du das noch nie
        getragen.
      </h1>
      {/* key: Bei „Anderes Outfit“ kommen die Bilder frisch, statt kurz die alten zu zeigen. */}
      <DreiTeile key={aktuell} look={look} label="Dein Outfit aus drei Teilen" preload />

      {fehler && (
        <p role="alert" className="mt-4 text-body text-navy">
          {fehler}
        </p>
      )}

      <div aria-live="polite" className="mt-4">
        {geschafft ? (
          <div className="bg-sky p-4">
            <h2 className="font-serif text-unterueberschrift text-navy">
              27 Tage, 27 Outfits – aus deinen 9 Teilen.
            </h2>
            <button
              type="button"
              onClick={neueRunde}
              disabled={status === "neustart"}
              className="mt-4 flex h-knopf min-h-11 w-full items-center justify-center rounded-ecke bg-navy px-6 text-body text-weiss disabled:opacity-70"
            >
              {status === "neustart" ? "Startet …" : "Neue Runde starten"}
            </button>
          </div>
        ) : heuteGetragen ? (
          <div className="flex items-center gap-4 border-y border-linie py-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy text-weiss">
              <Check aria-hidden className="size-5" strokeWidth={2} />
            </span>
            <div>
              <p className="font-serif text-title text-navy">Heute getragen</p>
              <p className="text-body text-navy">Viel Erfolg heute! Morgen wartet dein nächstes Outfit.</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={zieheIchAn}
            disabled={status === "speichert"}
            className="flex h-knopf min-h-11 w-full items-center justify-center rounded-ecke bg-navy px-6 text-body text-weiss disabled:opacity-70"
          >
            Ziehe ich an
          </button>
        )}
        {!geschafft && !heuteGetragen && andere.length > 0 && (
          <button
            type="button"
            onClick={anderesOutfit}
            disabled={status === "speichert"}
            className="mt-3 flex h-knopf min-h-11 w-full items-center justify-center gap-2 rounded-ecke border border-navy px-6 text-body text-navy disabled:opacity-70"
          >
            <Shuffle aria-hidden className="size-4" strokeWidth={1.75} />
            Anderes Outfit
          </button>
        )}
      </div>

      <section ref={runde} aria-label="Deine Runde" className="mt-8 border-t border-linie pt-4">
        <p className="text-label uppercase tracking-[0.12em] text-navy">
          {getragen} von {TAGE} Outfits getragen
        </p>
        <Kalender
          getragen={eintraege.map((e) => e.datum)}
          heute={heute}
          gewaehlt={gewaehlt}
          onWaehlen={zeigeTag}
        />
      </section>

      {/* Alle Tage vor heute mit ihrem Outfit, der neueste oben. Ein Tipp im Kalender springt zum Eintrag. */}
      <section aria-labelledby="bisher" className="mt-8 border-t border-linie pt-4">
        <h2 id="bisher" className="text-label uppercase tracking-[0.12em] text-navy">
          Bisher getragen
        </h2>
        {frueher.length === 0 ? (
          <p className="mt-3 text-body text-navy">
            Hier siehst du ab morgen jeden Tag, den du schon getragen hast.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col">
            {frueher.map((e) => (
              <li
                key={e.datum}
                id={`tag-${e.datum}`}
                className={`scroll-mt-4 border-b border-linie py-4 ${e.datum === gewaehlt ? "bg-sky -mx-rand px-rand" : ""}`}
              >
                <h3 className="text-body font-semibold text-navy">{tagName(e.datum)}</h3>
                <DreiTeile look={looks[e.look]} label={`Dein Outfit vom ${tagName(e.datum)}`} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
