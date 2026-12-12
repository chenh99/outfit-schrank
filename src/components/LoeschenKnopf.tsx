"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { BUCKET } from "@/lib/schrank";

export default function LoeschenKnopf({ id, fotoPfad }: { id: string; fotoPfad: string }) {
  const router = useRouter();
  const [fragt, setFragt] = useState(false);
  const [loescht, setLoescht] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const abbrechenKnopf = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (fragt) abbrechenKnopf.current?.focus();
  }, [fragt]);

  async function loeschen() {
    setLoescht(true);
    setFehler(null);
    const { error } = await supabase.from("teile").delete().eq("id", id);
    if (error) {
      setFehler("Das Teil konnte nicht gelöscht werden. Versuch es bitte noch einmal.");
      setLoescht(false);
      return;
    }
    // Das Foto mit wegräumen; klappt das nicht, ist das Teil trotzdem aus dem Schrank.
    await supabase.storage.from(BUCKET).remove([fotoPfad]);
    router.push("/schrank");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setFragt(true)}
        className="mt-6 flex h-knopf min-h-11 items-center justify-center border border-navy bg-weiss px-6 text-body text-navy"
      >
        Löschen
      </button>

      {fragt && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="loeschen-frage"
          onKeyDown={(e) => e.key === "Escape" && !loescht && setFragt(false)}
          className="fixed inset-x-0 bottom-0 z-10 border-t border-linie bg-weiss px-rand pb-6 pt-5"
        >
          <div className="mx-auto max-w-md">
            <h2 id="loeschen-frage" className="font-serif text-title text-navy">
              Teil wirklich löschen?
            </h2>
            {fehler && (
              <p role="alert" className="mt-2 text-label text-navy">
                {fehler}
              </p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                ref={abbrechenKnopf}
                type="button"
                disabled={loescht}
                onClick={() => setFragt(false)}
                className="flex h-knopf min-h-11 items-center justify-center border border-navy bg-weiss text-body text-navy"
              >
                Abbrechen
              </button>
              <button
                type="button"
                disabled={loescht}
                onClick={loeschen}
                className="flex h-knopf min-h-11 items-center justify-center bg-navy text-body text-weiss disabled:opacity-70"
              >
                {loescht ? "Wird gelöscht …" : "Löschen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
