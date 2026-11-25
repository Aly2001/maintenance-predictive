"use client";

import { formatValeur, formatHeure } from "@/lib/donnees";
import { Vide } from "./ui";

const W = 1000;
const H = 300;

// Tracé d'une grandeur sur papier quadrillé, avec les seuils en pointillés
export default function Oscilloscope({ historique, mesure, seuil, className = "h-44" }) {
  const points = historique
    .map((m, i) => ({ v: m[mesure.cle], date: m.date, i }))
    .filter((p) => typeof p.v === "number");

  if (points.length < 2) return <Vide>Le tracé apparaîtra après deux relevés.</Vide>;

  const valeurs = points.map((p) => p.v);
  const vMin = Math.min(...valeurs);
  const vMax = Math.max(...valeurs);
  let lo = vMin;
  let hi = vMax;
  const etendue = hi - lo || Math.abs(hi) || 1;

  const candidats = [];
  if (seuil) {
    const signes = mesure.absolu ? [1, -1] : [1];
    for (const s of signes) {
      candidats.push({ v: s * seuil.attention, nom: "seuil d'attention", couleur: "#8a6700" });
      candidats.push({ v: s * seuil.alerte, nom: "seuil d'alerte", couleur: "#b3261e" });
    }
  }
  // On n'affiche un seuil que s'il est proche des valeurs, sinon la courbe serait écrasée
  const lignes = candidats.filter((c) => c.v <= vMax + etendue * 1.5 && c.v >= vMin - etendue * 1.5);
  for (const l of lignes) { lo = Math.min(lo, l.v); hi = Math.max(hi, l.v); }
  const horsCadre = candidats.find((c) => !lignes.includes(c) && c.v > 0 && c.nom === "seuil d'attention");
  const marge = (hi - lo || 1) * 0.15;
  lo -= marge;
  hi += marge;

  const x = (k) => (k / (points.length - 1)) * W;
  const y = (v) => H - ((v - lo) / (hi - lo)) * H;
  const trace = points.map((p, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const f = (v) => formatValeur(v, mesure.decimales);
  const debut = points[0].date ? formatHeure(points[0].date) : `relevé ${points[0].i + 1}`;
  const fin = points.at(-1).date ? formatHeure(points.at(-1).date) : `relevé ${points.at(-1).i + 1}`;

  return (
    <figure>
      <div className={`papier relative border border-trait ${className}`}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img"
          aria-label={`${mesure.label} : de ${f(vMin)} à ${f(vMax)} ${mesure.unite}`}>
          {lignes.map((l) => (
            <line key={`${l.nom}${l.v}`} x1="0" x2={W} y1={y(l.v)} y2={y(l.v)} stroke={l.couleur} strokeWidth="1.5"
              strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={trace} fill="none" stroke="#1c2a39" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {lignes.map((l) => {
          const haut = (y(l.v) / H) * 100;
          return (
            <span key={`t${l.nom}${l.v}`} className={`absolute left-2 text-xs ${haut < 12 ? "pt-0.5" : "-translate-y-full pb-0.5"}`}
              style={{ top: `${haut}%`, color: l.couleur }}>
              {l.nom} {f(l.v)}
            </span>
          );
        })}
        <span className="absolute right-2 top-1.5 bg-white/80 text-xs tabular-nums text-gris">max {f(vMax)}</span>
        <span className="absolute bottom-1.5 right-2 bg-white/80 text-xs tabular-nums text-gris">min {f(vMin)}</span>
      </div>
      <figcaption className="mt-1.5 flex justify-between gap-3 text-[13px] text-gris">
        <span>{debut}</span>
        {horsCadre && <span className="text-center">Seuil d&apos;attention à {f(horsCadre.v)}, hors du cadre</span>}
        <span>{fin}</span>
      </figcaption>
    </figure>
  );
}
