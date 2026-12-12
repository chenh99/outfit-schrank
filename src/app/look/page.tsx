import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ARTEN, FELDER, fotoUrl, ladeTeile, type Art, type Teil } from "@/lib/schrank";
import { lookNummer } from "@/lib/looks";

export const metadata: Metadata = { title: "Look des Tages" };

// „Noch 3 Teile bis zu deinen 27 Looks: 2 × Layer, 1 × Oberteil.“ – die meisten fehlenden zuerst
function fehltSatz(fehlt: { art: Art; anzahl: number }[]) {
  const summe = fehlt.reduce((s, f) => s + f.anzahl, 0);
  const liste = fehlt
    .filter((f) => f.anzahl > 0)
    .sort((a, b) => b.anzahl - a.anzahl)
    .map((f) => `${f.anzahl} × ${f.art}`)
    .join(", ");
  return `Noch ${summe} ${summe === 1 ? "Teil" : "Teile"} bis zu deinen 27 Looks: ${liste}.`;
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

export default async function LookPage() {
  // Der Schrank ändert sich mit jedem Hochladen – immer frisch laden.
  await connection();
  const { data: teile, error } = await ladeTeile();

  if (error) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6 pt-5">
        <h1 className="font-serif text-unterueberschrift text-navy">Look des Tages</h1>
        <p role="alert" className="mt-4 text-body text-navy">
          Dein Schrank konnte gerade nicht geladen werden. Lade die Seite bitte neu.
        </p>
      </main>
    );
  }

  const nachArt = (art: Art): Teil[] => teile.filter((t) => FELDER[art].includes(t.feld));
  const fehlt = ARTEN.map((art) => ({ art, anzahl: 3 - nachArt(art).length }));

  if (teile.length === 0 || fehlt.some((f) => f.anzahl > 0)) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6 pt-5">
        <ZumHochladen satz={teile.length === 0 ? "Lade zuerst deine Teile hoch." : fehltSatz(fehlt)} />
      </main>
    );
  }

  // Slice 1: heute ist immer Tag 1. Weiterzählen kommt mit „Ziehe ich an“ (INN-8).
  const look = lookNummer(0, nachArt("Oberteil"), nachArt("Layer"), nachArt("Unterteil"));
  const drei = [look.oberteil, look.layer, look.unterteil];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6 pt-5">
      <ul className="grid grid-cols-3 gap-kachel-abstand" aria-label="Dein Look aus drei Teilen">
        {drei.map((teil, i) => (
          <li key={teil.id}>
            <article>
              <div className="relative aspect-[4/5] bg-weiss">
                <Image
                  src={fotoUrl(teil.foto_pfad)}
                  alt=""
                  fill
                  sizes="(max-width: 448px) 33vw, 140px"
                  preload={i === 0}
                  loading="eager"
                  className="object-cover"
                />
              </div>
              <p className="mt-2 break-words text-label text-navy">
                <span className="sr-only">{teil.art}: </span>
                {teil.kurzname}
              </p>
            </article>
          </li>
        ))}
      </ul>
      <h1 className="mt-5 font-serif text-unterueberschrift text-navy">
        Heute: {look.oberteil.kurzname}, {look.layer.kurzname}, {look.unterteil.kurzname}. So hast du das noch
        nie getragen.
      </h1>
    </main>
  );
}
