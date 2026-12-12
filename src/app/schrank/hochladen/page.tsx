import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { connection } from "next/server";
import HochladenFormular from "@/components/HochladenFormular";
import { ladeTeile } from "@/lib/schrank";

export const metadata: Metadata = { title: "Teil hochladen" };

export default async function HochladenPage() {
  // Ob der Schrank voll ist, ändert sich mit jedem Hochladen und Löschen – immer frisch laden.
  await connection();
  const { data: teile } = await ladeTeile();
  const voll = (teile?.length ?? 0) >= 9;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
      <Link href="/schrank" className="-ml-1 inline-flex min-h-11 items-center gap-1 self-start text-label text-navy">
        <ArrowLeft size={16} aria-hidden="true" />
        Zu meinen Pieces
      </Link>
      <h1 className="sr-only">Teil hochladen</h1>
      {voll ? (
        <p className="mt-4 text-body text-navy">
          Deine 9 Pieces sind komplett. Lösche zuerst ein Teil, dann kannst du ein neues hochladen.
        </p>
      ) : (
        <HochladenFormular />
      )}
    </main>
  );
}
