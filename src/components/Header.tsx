import Link from "next/link";

export default function Header() {
  return (
    <header className="h-kopfzeile border-b border-linie bg-ivory">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-center px-rand">
        <Link
          href="/"
          aria-label="Archive Studio – zur Startseite"
          className="flex min-h-11 flex-col items-center justify-center leading-none text-navy"
        >
          <span className="font-sans text-title leading-none tracking-[0.08em]">ARCHIVE</span>
          <span className="mt-0.5 font-sans text-[9px] tracking-[0.3em]">STUDIO</span>
        </Link>
      </div>
    </header>
  );
}
