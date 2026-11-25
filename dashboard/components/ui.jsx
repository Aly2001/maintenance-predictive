"use client";

import { useMachine } from "./MachineProvider";
import { MACHINE } from "@/lib/schema";
import { NIVEAUX } from "@/lib/etat";
import { formatValeur, formatSeuil } from "@/lib/donnees";

// Bandeau « plaque signalétique » en haut de chaque page
export function Plaque({ titre, description }) {
  const { connecte } = useMachine();
  return (
    <div className="bg-encre text-[#e9edf1]">
      <div className="mx-auto max-w-6xl px-5 pb-5 pt-6 md:px-8 md:pb-8 md:pt-6">
        <div className="flex items-center justify-between text-sm text-gris-clair">
          <span>{MACHINE.site}</span>
          <span className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${connecte ? "bg-[#4cc26a] ring-[3px] ring-[#4cc26a]/25" : "bg-gris-clair"}`} />
            {connecte ? "En ligne" : "Hors ligne"}
          </span>
        </div>
        <h1 className="mt-1.5 font-display text-[34px] font-semibold leading-none md:text-[46px]">{titre}</h1>
        {description && <p className="mt-2 text-sm text-gris-clair md:text-base">{description}</p>}
      </div>
    </div>
  );
}

// Conteneur de contenu sous le bandeau
export function Contenu({ children, className = "" }) {
  return <div className={`mx-auto max-w-6xl px-5 py-5 md:px-8 md:py-8 ${className}`}>{children}</div>;
}

export function Titre({ children, action }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-xl font-semibold">{children}</h2>
      {action}
    </div>
  );
}

// Échelle normal / attention / alerte avec aiguille, comme un appareil de mesure
export function Echelle({ valeur, seuil, absolu = false }) {
  if (!seuil) return null;
  const max = seuil.alerte * 1.4;
  const v = typeof valeur === "number" ? (absolu ? Math.abs(valeur) : valeur) : null;
  const pos = v === null ? null : Math.min(Math.max(v / max, 0), 1) * 100;
  const largeurs = [seuil.attention / max, (seuil.alerte - seuil.attention) / max, 1 - seuil.alerte / max].map((l) => `${l * 100}%`);
  const f = formatSeuil;
  const signe = absolu ? "±" : "";

  return (
    <div className="mt-6">
      <div className="relative">
        <div className="flex h-3">
          {NIVEAUX.map((n, i) => <span key={n.nom} className={n.zone} style={{ width: largeurs[i] }} />)}
        </div>
        {pos !== null && (
          <span className="absolute -top-[7px] h-[26px] w-[3px] -translate-x-1/2 bg-encre transition-[left] duration-500"
            style={{ left: `clamp(1.5px, ${pos}%, calc(100% - 1.5px))` }} />
        )}
      </div>
      <div className="relative mt-1.5 h-4 text-[13px] tabular-nums text-gris" aria-label={`Attention dès ${signe}${f(seuil.attention)}, alerte dès ${signe}${f(seuil.alerte)}`}>
        <span className="absolute left-0">Normal</span>
        <span className="absolute -translate-x-1/2" style={{ left: largeurs[0] }}>{signe}{f(seuil.attention)}</span>
        <span className="absolute -translate-x-1/2" style={{ left: `calc(${largeurs[0]} + ${largeurs[1]})` }}>{signe}{f(seuil.alerte)}</span>
      </div>
    </div>
  );
}

// Ligne d'une fiche de relevés : libellé à gauche, valeur à droite
export function LigneMesure({ mesure, seuil }) {
  const n = NIVEAUX[mesure.niveau];
  const suffixe = mesure.absolu && seuil ? `alerte au-delà de ±${formatSeuil(seuil.alerte)}` : mesure.unite;
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-trait py-3.5">
      <dt className="text-base text-[#3c4855]">{mesure.label}</dt>
      <dd className={`font-display text-[30px] font-medium leading-none tabular-nums ${mesure.niveau > 0 ? n.texte : ""}`}>
        {formatValeur(mesure.valeur, mesure.decimales)}
        <span className="ml-1.5 font-sans text-sm font-normal text-gris">{suffixe}</span>
      </dd>
    </div>
  );
}

export function Vide({ children }) {
  return <p className="border border-dashed border-trait bg-panneau px-4 py-8 text-center text-[15px] text-gris">{children}</p>;
}
