import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import HochladenFormular from "@/components/HochladenFormular";

export const metadata: Metadata = { title: "Teil hochladen" };

export default function HochladenPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6">
      <Link href="/schrank" className="-ml-1 inline-flex min-h-11 items-center gap-1 self-start text-label text-navy">
        <ArrowLeft size={16} aria-hidden="true" />
        Zum Schrank
      </Link>
      <h1 className="sr-only">Teil hochladen</h1>
      <HochladenFormular />
    </main>
  );
}
