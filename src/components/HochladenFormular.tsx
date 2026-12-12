"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ARTEN, ART_MEHRZAHL, BUCKET, FARBEN, FELDER, type Art, type Farbe } from "@/lib/schrank";

const ERLAUBT = ["image/jpeg", "image/png", "image/webp"];
const MAX_KANTE = 1200;
const FOTO_FEHLER = "Wähle ein Foto (JPG, PNG oder WebP).";

// Verkleinert das Foto auf höchstens 1200 px an der längsten Seite und speichert es als JPG.
async function verkleinere(datei: File): Promise<Blob> {
  const bild = await createImageBitmap(datei);
  const faktor = Math.min(1, MAX_KANTE / Math.max(bild.width, bild.height));
  const breite = Math.round(bild.width * faktor);
  const hoehe = Math.round(bild.height * faktor);
  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("kein Canvas");
  // Heller Hintergrund für PNG mit Transparenz
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, breite, hoehe);
  ctx.drawImage(bild, 0, 0, breite, hoehe);
  bild.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("kein Bild"))), "image/jpeg", 0.85),
  );
}

type Fehler = { foto?: string; art?: string; name?: string; allgemein?: string };

export default function HochladenFormular() {
  const dateiFeld = useRef<HTMLInputElement>(null);
  const [datei, setDatei] = useState<File | null>(null);
  const [art, setArt] = useState<Art | null>(null);
  const [kurzname, setKurzname] = useState("");
  const [farbe, setFarbe] = useState<Farbe | null>(null);
  const [fehler, setFehler] = useState<Fehler>({});
  const [erfolg, setErfolg] = useState<string | null>(null);
  const [speichert, setSpeichert] = useState(false);

  // Vorschau nur für echte Bilder; alte Vorschau wieder freigeben
  const vorschau = useMemo(
    () => (datei && ERLAUBT.includes(datei.type) ? URL.createObjectURL(datei) : null),
    [datei],
  );
  useEffect(() => () => {
    if (vorschau) URL.revokeObjectURL(vorschau);
  }, [vorschau]);

  function zuruecksetzen() {
    setDatei(null);
    setArt(null);
    setKurzname("");
    setFarbe(null);
    if (dateiFeld.current) dateiFeld.current.value = "";
  }

  async function speichern(e: React.FormEvent) {
    e.preventDefault();
    setErfolg(null);

    const neu: Fehler = {};
    if (!datei || !ERLAUBT.includes(datei.type)) neu.foto = FOTO_FEHLER;
    if (!art) neu.art = "Wähle die Art des Teils.";
    const name = kurzname.trim();
    if (!name) neu.name = "Gib dem Teil einen Kurznamen.";
    setFehler(neu);
    if (neu.foto || neu.art || neu.name || !datei || !art) return;

    setSpeichert(true);
    try {
      // Nächstes freies Feld in der Zeile dieser Art, von links nach rechts
      const { data: belegt, error: ladeFehler } = await supabase.from("teile").select("feld").eq("art", art);
      if (ladeFehler) throw ladeFehler;
      const besetzt = new Set(belegt.map((t) => t.feld));
      const feld = FELDER[art].find((f) => !besetzt.has(f));
      if (!feld) {
        setFehler({ allgemein: `Du hast schon drei ${ART_MEHRZAHL[art]}. Lösche eines, um ein anderes hochzuladen.` });
        return;
      }

      let foto: Blob;
      try {
        foto = await verkleinere(datei);
      } catch {
        setFehler({ foto: FOTO_FEHLER });
        return;
      }

      const pfad = `${crypto.randomUUID()}.jpg`;
      const { error: hochladeFehler } = await supabase.storage
        .from(BUCKET)
        .upload(pfad, foto, { contentType: "image/jpeg", upsert: false });
      if (hochladeFehler) throw hochladeFehler;

      const { error: speicherFehler } = await supabase
        .from("teile")
        .insert({ art, kurzname: name, farbe, feld, foto_pfad: pfad });
      if (speicherFehler) {
        await supabase.storage.from(BUCKET).remove([pfad]);
        throw speicherFehler;
      }

      const { count } = await supabase.from("teile").select("id", { count: "exact", head: true });
      setErfolg(`„${name}“ ist jetzt bei deinen Pieces (${count ?? "?"} von 9).`);
      zuruecksetzen();
    } catch {
      setFehler({ allgemein: "Das Teil konnte nicht gespeichert werden. Versuch es bitte noch einmal." });
    } finally {
      setSpeichert(false);
    }
  }

  const kasten =
    "flex min-h-11 items-center justify-center border border-linie bg-weiss px-3 text-label text-navy";
  const kastenAktiv = "border-navy bg-navy text-weiss";

  return (
    <form onSubmit={speichern} noValidate className="mt-1 flex flex-col">
      <div className="flex gap-4">
        <div className="relative aspect-[4/5] w-32 shrink-0 border border-linie bg-weiss">
          {vorschau ? (
            <Image src={vorschau} alt="Vorschau des gewählten Fotos" fill unoptimized sizes="128px" className="object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center px-2 text-center text-label text-greige">
              Noch kein Foto
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-label text-navy">Hochformat, heller Hintergrund, nur das eine Teil.</p>
          <input
            ref={dateiFeld}
            id="foto"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              setDatei(e.target.files?.[0] ?? null);
              setFehler((f) => ({ ...f, foto: undefined }));
              setErfolg(null);
            }}
          />
          <button
            type="button"
            onClick={() => dateiFeld.current?.click()}
            aria-describedby={fehler.foto ? "foto-fehler" : undefined}
            className="mt-3 flex h-knopf min-h-11 items-center justify-center border border-navy bg-weiss px-4 text-body text-navy"
          >
            Foto wählen
          </button>
          {datei && !vorschau && <p className="mt-2 truncate text-label text-navy">{datei.name}</p>}
          {fehler.foto && (
            <p id="foto-fehler" className="mt-2 text-label text-navy">
              {fehler.foto}
            </p>
          )}
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="text-label text-navy">Art</legend>
        <div className="mt-2 grid grid-cols-3">
          {ARTEN.map((a) => (
            <label key={a} className={`${kasten} -ml-px first:ml-0 cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-kobalt ${art === a ? kastenAktiv : ""}`}>
              <input
                type="radio"
                name="art"
                value={a}
                checked={art === a}
                onChange={() => {
                  setArt(a);
                  setFehler((f) => ({ ...f, art: undefined, allgemein: undefined }));
                }}
                className="sr-only"
              />
              {a}
            </label>
          ))}
        </div>
        {fehler.art && (
          <p id="art-fehler" className="mt-2 text-label text-navy">
            {fehler.art}
          </p>
        )}
      </fieldset>

      <label htmlFor="kurzname" className="mt-4 text-label text-navy">
        Kurzname
      </label>
      <input
        id="kurzname"
        type="text"
        maxLength={40}
        autoComplete="off"
        value={kurzname}
        onChange={(e) => {
          setKurzname(e.target.value);
          setFehler((f) => ({ ...f, name: undefined }));
        }}
        aria-invalid={fehler.name ? true : undefined}
        aria-describedby={fehler.name ? "name-fehler" : undefined}
        className="mt-2 h-knopf min-h-11 border border-linie bg-weiss px-4 text-body text-navy focus:border-navy"
      />
      {fehler.name && (
        <p id="name-fehler" className="mt-2 text-label text-navy">
          {fehler.name}
        </p>
      )}

      <fieldset className="mt-4">
        <legend className="text-label text-navy">Farbe (optional)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {FARBEN.map((f) => (
            <button
              key={f.wert}
              type="button"
              aria-pressed={farbe === f.wert}
              onClick={() => setFarbe(farbe === f.wert ? null : f.wert)}
              className={`${kasten} ${farbe === f.wert ? kastenAktiv : ""}`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </fieldset>

      {fehler.allgemein && (
        <p role="alert" className="mt-4 text-body text-navy">
          {fehler.allgemein}
        </p>
      )}
      {erfolg && (
        <p role="status" className="mt-4 text-body text-navy">
          {erfolg}{" "}
          <Link href="/schrank" className="underline">
            Zu meinen Pieces
          </Link>
        </p>
      )}

      <button
        type="submit"
        disabled={speichert}
        className="mt-4 flex h-knopf min-h-11 items-center justify-center bg-navy px-6 text-body text-weiss disabled:opacity-70"
      >
        {speichert ? "Wird gespeichert …" : "Speichern"}
      </button>
    </form>
  );
}
