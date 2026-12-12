import Link from "next/link";
import { connection } from "next/server";
import HeroRaster from "@/components/HeroRaster";
import { ladeFortschritt, ladeTeile } from "@/lib/schrank";

const TEILE = 9;
const TAGE = 27;

export default async function Home() {
  // Schrank und Fortschritt ändern sich mit jedem Hochladen und „Ziehe ich an“ – immer frisch laden.
  await connection();
  const [{ data: teile, error }, { count: getragen, error: fortschrittFehler }] = await Promise.all([
    ladeTeile(),
    ladeFortschritt(),
  ]);

  const anzahl = teile?.length ?? 0;
  const voll = anzahl >= TEILE;
  // Wie auf /look: der nächste offene Tag, nach 27 getragenen bleibt Tag 27 stehen.
  const tag = Math.min((getragen ?? 0) + 1, TAGE);

  return (
    <main id="start" className="flex w-full flex-1 flex-col">
      <p className="flex h-streifen items-center justify-center bg-sky text-[11px] uppercase tracking-[0.12em] text-navy">
        Curated · Minimalistic · Effortless
      </p>

      {/* Klein genug, dass am Handy (375 × 667) Überschrift und „Look des Tages“ ohne Scrollen sichtbar sind. */}
      <div className="w-full pt-5">
        <HeroRaster />
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col px-rand pb-6 pt-5">
        <h1 className="font-serif text-hauptueberschrift text-navy">
          One capsule.
          <br />
          <em className="italic">Countless looks.</em>
        </h1>
        <p className="mt-3 max-w-xl text-body text-navy">Neun Teile, 27 Tage, 27 verschiedene Looks.</p>

        {error || fortschrittFehler ? (
          <p role="alert" className="mt-4 text-body text-navy">
            Dein Schrank konnte gerade nicht geladen werden. Lade die Seite bitte neu.
          </p>
        ) : (
          <>
            <p className="mt-4 text-label uppercase tracking-[0.12em] text-navy">
              {voll ? `Tag ${tag} von ${TAGE}` : `${anzahl} von ${TEILE} Teilen`}
            </p>
            <Link
              href={voll ? "/look" : "/schrank/hochladen"}
              className="mt-4 inline-flex h-knopf min-h-11 items-center justify-center self-start rounded-ecke bg-navy px-6 text-body text-weiss"
            >
              {voll ? "Look des Tages" : "Teile hochladen"}
            </Link>
          </>
        )}
        {/* In den Schrank kommt man immer – auch wenn er voll ist oder nicht geladen werden konnte. */}
        <Link
          href="/schrank"
          className="mt-3 inline-flex h-knopf min-h-11 items-center justify-center self-start rounded-ecke border border-navy px-6 text-body text-navy"
        >
          Mein Schrank
        </Link>
      </div>
    </main>
  );
}
