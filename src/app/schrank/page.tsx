import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import Farbpunkt from "@/components/Farbpunkt";
import ZurueckLink from "@/components/ZurueckLink";
import { BEISPIELE, artVonFeld, fotoUrl, ladeTeile } from "@/lib/schrank";

export const metadata: Metadata = { title: "Meine Pieces" };

export default async function SchrankPage() {
  // Der Schrank ändert sich mit jedem Hochladen – immer frisch laden.
  await connection();
  const { data: teile, error } = await ladeTeile();

  const nachFeld = new Map((teile ?? []).map((t) => [t.feld, t]));
  const anzahl = teile?.length ?? 0;
  let erstesFoto = true;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
      <ZurueckLink href="/" />
      <h1 className="font-serif text-unterueberschrift text-navy">3×3×3</h1>
      <p className="mt-1 text-label text-navy">
        {anzahl} von 9
        {anzahl === 0 && !error && <span> · Du hast noch keine Pieces. Wähle ein Foto.</span>}
      </p>

      {error ? (
        <p role="alert" className="mt-6 text-body text-navy">
          Deine Pieces konnten gerade nicht geladen werden. Lade die Seite bitte neu.
        </p>
      ) : (
        <>
          <ul className="mt-4 grid grid-cols-3 border-l border-t border-linie" aria-label="Meine Pieces, 3 mal 3 Felder">
            {Array.from({ length: 9 }, (_, i) => i + 1).map((feld) => {
              const teil = nachFeld.get(feld);
              const art = artVonFeld(feld);
              if (!teil) {
                return (
                  <li
                    key={feld}
                    className="flex aspect-[4/5] flex-col items-center justify-center border-b border-r border-linie bg-weiss px-1 text-center"
                  >
                    <span className="text-label text-greige">{art}</span>
                    <span className="mt-1 text-[11px] leading-tight text-greige" aria-hidden="true">
                      z. B. {BEISPIELE[feld]}
                    </span>
                  </li>
                );
              }
              const preload = erstesFoto;
              erstesFoto = false;
              return (
                <li key={feld} className="border-b border-r border-linie">
                  <Link
                    href={`/schrank/${teil.id}`}
                    aria-label={`${teil.art}: ${teil.kurzname}`}
                    className="relative block aspect-[4/5] bg-weiss"
                  >
                    <Image
                      src={fotoUrl(teil.foto_pfad)}
                      alt=""
                      fill
                      sizes="(max-width: 448px) 33vw, 150px"
                      preload={preload}
                      loading="eager"
                      className="object-cover"
                    />
                    <Farbpunkt farbe={teil.farbe} className="absolute bottom-2 right-2" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Link
        href="/schrank/hochladen"
        className="mt-4 flex h-knopf min-h-11 items-center justify-center rounded-ecke bg-navy px-6 text-body text-weiss"
      >
        Foto wählen
      </Link>
      <Link
        href="/anlass"
        className="mt-3 flex h-knopf min-h-11 items-center justify-center rounded-ecke border border-navy px-6 text-body text-navy"
      >
        Weiter zum Anlass
      </Link>
    </main>
  );
}
