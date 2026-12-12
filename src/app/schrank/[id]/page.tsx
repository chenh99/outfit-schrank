import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Farbpunkt from "@/components/Farbpunkt";
import LoeschenKnopf from "@/components/LoeschenKnopf";
import { farbeVon, fotoUrl, type Teil } from "@/lib/schrank";
import { supabase } from "@/lib/supabase";

const UUID = /^[0-9a-f-]{36}$/;

async function ladeTeil(id: string) {
  if (!UUID.test(id)) return null;
  const { data } = await supabase
    .from("teile")
    .select("id, art, kurzname, farbe, feld, foto_pfad")
    .eq("id", id)
    .maybeSingle<Teil>();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/schrank/[id]">): Promise<Metadata> {
  const teil = await ladeTeil((await params).id);
  return { title: teil?.kurzname ?? "Teil nicht gefunden" };
}

export default async function TeilPage({ params }: PageProps<"/schrank/[id]">) {
  const teil = await ladeTeil((await params).id);
  if (!teil) notFound();
  const farbe = farbeVon(teil.farbe);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-rand pb-6 pt-2">
      <Link href="/schrank" className="-ml-1 inline-flex min-h-11 items-center gap-1 self-start text-label text-navy">
        <ArrowLeft size={16} aria-hidden="true" />
        Zu meinen Pieces
      </Link>
      <article className="flex flex-col items-center">
        <div className="relative mt-2 aspect-[4/5] w-40 bg-weiss">
          <Image
            src={fotoUrl(teil.foto_pfad)}
            alt={teil.kurzname}
            fill
            sizes="160px"
            preload
            className="object-cover"
          />
        </div>
        <p className="mt-6 text-label text-navy">{teil.art}</p>
        <h1 className="mt-3 text-center font-serif text-title text-navy">{teil.kurzname}</h1>
        {farbe && (
          <p className="mt-2 flex items-center gap-2 text-label text-navy">
            <Farbpunkt farbe={teil.farbe} />
            {farbe.name}
          </p>
        )}
      </article>
      <LoeschenKnopf id={teil.id} fotoPfad={teil.foto_pfad} />
    </main>
  );
}
