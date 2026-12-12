import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import ZurueckLink from "@/components/ZurueckLink";
import { ladeTeile } from "@/lib/schrank";
import { ANLAESSE, anlassText } from "@/lib/anlaesse";

export const metadata: Metadata = { title: "Anlass" };

export default async function AnlassPage() {
  // Ob der Schrank leer ist, ändert sich mit jedem Hochladen – immer frisch laden.
  await connection();
  const { data: teile, error } = await ladeTeile();
  const leer = !error && (teile?.length ?? 0) === 0;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
      <ZurueckLink href="/" />
      {/* Vorlage: Block „NACH ANLASS“ im mobilen Menü (Figma Archive Studio) */}
      <h1 className="text-label uppercase tracking-[0.12em] text-navy">Nach Anlass</h1>

      {error && (
        <p role="alert" className="mt-4 text-body text-navy">
          Deine Pieces konnten gerade nicht geladen werden. Lade die Seite bitte neu.
        </p>
      )}

      {leer && (
        <p className="mt-4 text-body text-navy">
          Lade zuerst deine Teile hoch.{" "}
          <Link href="/schrank/hochladen" className="underline underline-offset-4">
            Zum Hochladen
          </Link>
        </p>
      )}

      <ul className="mt-4 flex flex-col gap-3">
        {ANLAESSE.map((anlass) => (
          <li key={anlass.slug}>
            {leer || error ? (
              <button
                type="button"
                disabled
                className="flex h-knopf min-h-11 w-full items-center justify-center rounded-ecke bg-linie px-6 text-body text-navy"
              >
                {anlassText(anlass)}
              </button>
            ) : (
              <Link
                href={`/look?anlass=${anlass.slug}`}
                className="flex h-knopf min-h-11 items-center justify-center rounded-ecke bg-navy px-6 text-body text-weiss"
              >
                {anlassText(anlass)}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {/* Ein Anlass ist freiwillig: ohne Wahl geht es direkt zum Outfit des Tages. */}
      {!leer && !error && (
        <Link
          href="/look"
          className="mt-3 flex h-knopf min-h-11 items-center justify-center rounded-ecke border border-navy px-6 text-body text-navy"
        >
          Überspringen
        </Link>
      )}
    </main>
  );
}
