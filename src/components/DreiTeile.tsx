import Image from "next/image";
import { fotoUrl } from "@/lib/schrank";
import type { Look } from "@/lib/looks";

// Die drei Teile eines Looks nebeneinander: Oberteil, Layer, Unterteil.
export default function DreiTeile({ look, label, preload = false }: { look: Look; label: string; preload?: boolean }) {
  const drei = [look.oberteil, look.layer, look.unterteil];
  return (
    <ul className="mt-4 grid grid-cols-3 gap-kachel-abstand" aria-label={label}>
      {drei.map((teil, i) => (
        <li key={teil.id}>
          <article>
            <div className="relative aspect-[4/5] bg-weiss">
              <Image
                src={fotoUrl(teil.foto_pfad)}
                alt=""
                fill
                sizes="(max-width: 448px) 33vw, 140px"
                preload={preload && i === 0}
                loading={preload ? "eager" : "lazy"}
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
  );
}
