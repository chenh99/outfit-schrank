import Link from "next/link";
import { connection } from "next/server";
import HeroRaster from "@/components/HeroRaster";
import { ladeFortschritt, ladeTeile } from "@/lib/schrank";

const TEILE = 9;
const TAGE = 27;

const SCHRITTE = [
  { titel: "Teile fotografieren", text: "Lade Fotos deiner Lieblingsteile hoch und gib jedem Art und Kurznamen." },
  { titel: "Capsule zusammenstellen", text: "3 Oberteile, 3 Layer, 3 Unterteile, die alle zueinander passen." },
  { titel: "Jeden Tag ein Look", text: "Aus deinen 9 Teilen werden 27 Looks, und kein Look kommt doppelt." },
];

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
        Outfit-Planner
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

      {/* Vorlage: Block „So funktioniert’s“ (Entwurf des Product Owners), Texte passend zu Slice 1 */}
      <section aria-labelledby="so-gehts" className="bg-linie/40">
        <div className="mx-auto flex w-full max-w-5xl flex-col px-rand py-8">
          <h2 id="so-gehts" className="font-serif text-unterueberschrift text-navy">
            So funktioniert’s
          </h2>
          <ol className="mt-5 flex flex-col gap-5">
            {SCHRITTE.map((schritt, i) => (
              <li key={schritt.titel} className="flex gap-4">
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border border-navy text-body text-navy"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-body font-semibold text-navy">{schritt.titel}</h3>
                  <p className="text-label text-navy">{schritt.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            href="/schrank"
            className="mt-6 flex h-knopf min-h-11 items-center justify-center rounded-ecke bg-navy px-6 text-body text-weiss"
          >
            Capsule zusammenstellen
          </Link>
        </div>
      </section>
    </main>
  );
}
