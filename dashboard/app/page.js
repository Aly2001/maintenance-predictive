"use client";

import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { db } from "@/lib/firebase";

const SEUILS = { tempAttention: 40, tempAlerte: 60, vibAttention: 2.8, vibAlerte: 7.1 };

function calculerEtat(temp = 0, vib = 0) {
  if (temp >= SEUILS.tempAlerte || vib >= SEUILS.vibAlerte)
    return { classe: "bg-red-600", titre: "Alerte : défaut probable", detail: "Intervention recommandée" };
  if (temp >= SEUILS.tempAttention || vib >= SEUILS.vibAttention)
    return { classe: "bg-amber-500", titre: "Attention", detail: "Valeurs en hausse, surveiller la machine" };
  return { classe: "bg-green-600", titre: "Fonctionnement normal", detail: "Aucune anomalie détectée" };
}

function Carte({ label, valeur, unite, decimales }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-bold">
        {typeof valeur === "number" ? valeur.toFixed(decimales) : "—"}
        <span className="ml-1 text-base font-normal text-gray-500">{unite}</span>
      </p>
    </div>
  );
}

export default function Home() {
  const [mesures, setMesures] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [connecte, setConnecte] = useState(false);

  useEffect(() => {
    const stopConnexion = onValue(ref(db, ".info/connected"), (snap) => setConnecte(snap.val() === true));

    const stopMesures = onValue(ref(db, "machine1"), (snap) => {
      const d = snap.val();
      if (!d) return;
      setMesures(d);
      if (typeof d.temperature === "number") {
        const heure = new Date().toLocaleTimeString("fr-FR");
        setHistorique((h) => [...h.slice(-29), { heure, temperature: d.temperature }]);
      }
    });

    return () => { stopConnexion(); stopMesures(); };
  }, []);

  const etat = mesures
    ? calculerEtat(mesures.temperature, mesures.vibration)
    : { classe: "bg-gray-500", titre: "En attente de données", detail: "Aucune mesure reçue" };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Surveillance de la machine 1</h1>
            <p className="text-sm text-gray-500">Maintenance prédictive par analyse vibratoire</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm ${connecte ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"}`}>
            {connecte ? "Connecté à Firebase" : "Connexion…"}
          </span>
        </header>

        <div className={`rounded-2xl p-5 text-white ${etat.classe}`}>
          <p className="text-xl font-bold">{etat.titre}</p>
          <p className="text-sm opacity-90">{etat.detail}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Carte label="Température" valeur={mesures?.temperature} unite="°C" decimales={1} />
          <Carte label="Humidité" valeur={mesures?.humidite} unite="%" decimales={0} />
          <Carte label="Vibration" valeur={mesures?.vibration} unite="m/s²" decimales={2} />
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold">Évolution de la température</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historique}>
                <XAxis dataKey="heure" fontSize={12} />
                <YAxis fontSize={12} domain={["auto", "auto"]} />
                <Tooltip />
                <Line type="monotone" dataKey="temperature" stroke="#2F6FDB" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </main>
  );
}