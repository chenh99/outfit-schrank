import { farbeVon } from "@/lib/schrank";

// Kleiner Punkt am Foto – nur, wenn eine Farbe gewählt wurde.
export default function Farbpunkt({ farbe, className = "" }: { farbe: string | null; className?: string }) {
  const f = farbeVon(farbe);
  if (!f) return null;
  return (
    <span
      role="img"
      aria-label={`Farbe: ${f.name}`}
      className={`block size-3 rounded-full border border-linie ${f.punkt} ${className}`}
    />
  );
}
