import Link from "next/link";

export default function Home() {
  return (
    <main id="start" className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-rand py-10">
      <h1 className="font-serif text-hauptueberschrift uppercase text-navy">
        Less pieces.
        <br />
        <em className="italic">More looks.</em>
      </h1>
      <p className="mt-4 max-w-xl text-body text-navy">
        Deine Capsule aus 10 eigenen Teilen – 25{" "}Looks.
      </p>
      <Link
        href="/schrank"
        className="mt-6 inline-flex h-knopf min-h-11 items-center justify-center self-start rounded-ecke bg-navy px-6 text-label text-weiss"
      >
        Fotos hochladen
      </Link>
    </main>
  );
}
