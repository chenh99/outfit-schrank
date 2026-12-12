"use client";

import { useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { supabase } from "@/lib/supabase";

const TAGE = 27;

// Ein Kreis: getragen (gefüllt), heute (Ring mit Punkt) oder offen (Linie) – wie „INN-8 · Fortschrittskreis“ in Figma.
function Kreis({ zustand }: { zustand: "getragen" | "heute" | "offen" }) {
  if (zustand === "getragen") return <span className="size-5 rounded-full bg-navy" />;
  if (zustand === "heute")
    return (
      <span className="flex size-5 items-center justify-center rounded-full border-2 border-navy">
        <span className="size-2 rounded-full bg-navy" />
      </span>
    );
  return <span className="size-5 rounded-full border-[1.5px] border-linie" />;
}

type Status = "offen" | "speichert" | "angezogen" | "neustart";

// Fortschritt über dem Look, darunter der Look selbst (children) und „Ziehe ich an“.
// Der Tag zählt mit jedem „Ziehe ich an“ weiter, nicht mit dem Kalender.
export default function TagesLook({ getragen: anfang, children }: { getragen: number; children: ReactNode }) {
  const router = useRouter();
  const [getragen, setGetragen] = useState(anfang);
  const [status, setStatus] = useState<Status>("offen");
  const [fehler, setFehler] = useState<string | null>(null);
  // Sperre gegen zweimal schnell tippen – greift schon, bevor der Knopf neu gezeichnet ist.
  const laeuft = useRef(false);

  const geschafft = getragen >= TAGE;
  // Der Tag des offenen Looks: vor dem Tippen der nächste, danach bleibt er stehen.
  const tag = status === "angezogen" || geschafft ? Math.min(getragen, TAGE) : getragen + 1;

  async function zieheIchAn() {
    if (laeuft.current) return;
    laeuft.current = true;
    setStatus("speichert");
    setFehler(null);
    const { error } = await supabase.from("getragen").insert({ tag: getragen + 1 });
    if (error) {
      setFehler("Das hat nicht geklappt. Lade die Seite bitte neu und versuch es noch einmal.");
      setStatus("offen");
      laeuft.current = false;
      return;
    }
    setGetragen(getragen + 1);
    setStatus("angezogen");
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
      setStatus("angezogen");
      laeuft.current = false;
      return;
    }
    // Die Seite lädt neu und zeigt wieder Tag 1.
    router.refresh();
  }

  return (
    <>
      <div>
        <p className="text-label uppercase tracking-[0.12em] text-navy">
          Tag {tag} von {TAGE}
        </p>
        <div
          role="img"
          aria-label={`${getragen} von ${TAGE} Tagen getragen`}
          className="mt-2.5 grid w-fit grid-cols-9 gap-x-3 gap-y-2"
        >
          {Array.from({ length: TAGE }, (_, i) => (
            <Kreis
              key={i}
              zustand={i < getragen ? "getragen" : i === getragen && status === "offen" ? "heute" : "offen"}
            />
          ))}
        </div>
      </div>

      {children}

      {fehler && (
        <p role="alert" className="mt-4 text-body text-navy">
          {fehler}
        </p>
      )}

      <div aria-live="polite" className="mt-4">
        {geschafft ? (
          <div className="bg-sky p-4">
            <h2 className="font-serif text-unterueberschrift text-navy">
              27 Tage, 27 Looks – aus deinen 9 Teilen.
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
        ) : status === "angezogen" ? (
          <p className="flex items-center gap-3 bg-sky p-4 text-label uppercase tracking-[0.08em] text-navy">
            <Check aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
            Fertig angezogen – viel Erfolg beim Termin!
          </p>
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
      </div>
    </>
  );
}
