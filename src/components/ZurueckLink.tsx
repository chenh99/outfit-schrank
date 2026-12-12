import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// Oben auf einer Seite: ein Tipp zurück zur Seite davor – sieht aus wie „Zum Schrank“ auf „Hochladen“.
export default function ZurueckLink({ href, children = "Zurück" }: { href: string; children?: React.ReactNode }) {
  return (
    <Link href={href} className="-ml-1 inline-flex min-h-11 items-center gap-1 self-start text-label text-navy">
      <ArrowLeft size={16} aria-hidden="true" />
      {children}
    </Link>
  );
}
