import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ARTEN, FELDER, ladeGetragen, ladeTeile, type Art, type Teil } from "@/lib/schrank";
import { alleLooks } from "@/lib/looks";
import { berlinDatum } from "@/lib/datum";
import { anlassText, anlassVon } from "@/lib/anlaesse";
import TagesLook from "@/components/TagesLook";
import DreiTeile from "@/components/DreiTeile";
import ZurueckLink from "@/components/ZurueckLink";

export const metadata: Metadata = { title: "Outfit des Tages" };

// „Noch 3 Teile bis zu deinen 27 Looks: 2 × Layer, 1 × Oberteil.“ – die meisten fehlenden zuerst
function fehltSatz(fehlt: { art: Art; anzahl: number }[]) {
  const summe = fehlt.reduce((s, f) => s + f.anzahl, 0);
  const liste = fehlt
    .filter((f) => f.anzahl > 0)
    .sort((a, b) => b.anzahl - a.anzahl)
    .map((f) => `${f.anzahl} × ${f.art}`)
    .join(", ");
  return `Noch ${summe} ${summe === 1 ? "Teil" : "Teile"} bis zu deinen 27 Outfits: ${liste}.`;
}

function ZumHochladen({ satz }: { satz: string }) {
  return (
    <>
      <h1 className="font-serif text-unterueberschrift text-navy">{satz}</h1>
      <Link
        href="/schrank/hochladen"
        className="mt-5 flex h-knopf min-h-11 items-center justify-center rounded-ecke bg-navy px-6 text-body text-weiss"
      >
        Teile hochladen
      </Link>
    </>
  );
}

export default async function LookPage({ searchParams }: PageProps<"/look">) {
  // Schrank und Fortschritt ändern sich mit jedem Hochladen und „Ziehe ich an“ – immer frisch laden.
  await connection();
  const anlass = anlassVon((await searchParams).anlass);
  const [{ data: teile, error }, { data: getragen, error: fortschrittFehler }] = await Promise.all([
    ladeTeile(),
    ladeGetragen(),
  ]);
  // Mit Anlass kam man von „Anlass“, sonst direkt von der Startseite.
  const zurueck = <ZurueckLink href={anlass ? "/anlass" : "/"} />;

  if (error || fortschrittFehler) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
        {zurueck}
        <h1 className="font-serif text-unterueberschrift text-navy">Outfit des Tages</h1>
        <p role="alert" className="mt-4 text-body text-navy">
          Deine Pieces konnten gerade nicht geladen werden. Lade die Seite bitte neu.
        </p>
      </main>
    );
  }

  const nachArt = (art: Art): Teil[] => teile.filter((t) => FELDER[art].includes(t.feld));
  const fehlt = ARTEN.map((art) => ({ art, anzahl: 3 - nachArt(art).length }));

  if (teile.length === 0 || fehlt.some((f) => f.anzahl > 0)) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
        {zurueck}
        <ZumHochladen satz={teile.length === 0 ? "Lade zuerst deine Teile hoch." : fehltSatz(fehlt)} />
      </main>
    );
  }

  // Jedes „Ziehe ich an“ ist ein Tag, höchstens einer pro Kalendertag. Nach 27 Tagen bleibt Look 27 stehen,
  // bis eine neue Runde startet. Ist heute schon getragen, zeigt die Seite den Look von heute.
  const heute = berlinDatum(new Date());
  const eintraege = (getragen ?? []).map((g) => ({ tag: g.tag, datum: berlinDatum(g.getragen_am) }));
  const heuteEintrag = eintraege.find((e) => e.datum === heute);
  const looks = alleLooks(nachArt("Oberteil"), nachArt("Layer"), nachArt("Unterteil"));
  const look = looks[heuteEintrag ? heuteEintrag.tag - 1 : Math.min(eintraege.length, 26)];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
      {zurueck}
      {anlass && (
        <p className="mb-4 border-b border-linie pb-3 text-label uppercase tracking-[0.12em] text-navy">
          <span className="sr-only">Anlass: </span>
          {anlassText(anlass)}
        </p>
      )}
      {/* key: Lädt die Seite mit neuem Stand (z. B. nach „Neue Runde starten“ oder an einem neuen Tag), beginnt der Baustein frisch. */}
      <TagesLook key={`${eintraege.length}-${heute}`} eintraege={eintraege} heute={heute} looks={looks}>
        <h1 className="mt-4 font-serif text-unterueberschrift text-navy">
          Heute: {look.oberteil.kurzname}, {look.layer.kurzname}, {look.unterteil.kurzname}. So hast du das
          noch nie getragen.
        </h1>
        <DreiTeile look={look} label="Dein Outfit aus drei Teilen" preload />
      </TagesLook>
    </main>
  );
}
