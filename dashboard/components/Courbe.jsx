"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from "recharts";
import { etiquette, formatValeur } from "@/lib/donnees";
import { Vide } from "./ui";

// Courbe d'une grandeur (température, humidité ou vibration) avec ses seuils
export default function Courbe({ historique, mesure, seuil, hauteur = "h-56" }) {
  const donnees = historique
    .map((m, i) => ({ x: etiquette(m, i), valeur: m[mesure.cle] }))
    .filter((p) => typeof p.valeur === "number");

  if (donnees.length < 2) return <Vide>Pas encore assez de mesures pour tracer la courbe.</Vide>;

  return (
    <div className={hauteur}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={donnees} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="x" fontSize={11} tickMargin={6} minTickGap={24} stroke="#94a3b8" />
          <YAxis fontSize={11} domain={["auto", "auto"]} stroke="#94a3b8" width={56} tickFormatter={(v) => formatValeur(v, mesure.decimales)} />
          <Tooltip formatter={(v) => [`${formatValeur(v, mesure.decimales)} ${mesure.unite}`, mesure.label]} />
          {seuil && <ReferenceLine y={seuil.attention} stroke="#f59e0b" strokeDasharray="4 4" />}
          {seuil && <ReferenceLine y={seuil.alerte} stroke="#dc2626" strokeDasharray="4 4" />}
          <Line type="monotone" dataKey="valeur" stroke={mesure.couleur} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
