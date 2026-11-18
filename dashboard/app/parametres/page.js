"use client";

import { useEffect, useState } from "react";
import { ref, set } from "firebase/database";
import { db, projetId } from "@/lib/firebase";
import { useMachine } from "@/components/MachineProvider";
import { EnTete, Carte } from "@/components/ui";
import { CHEMINS, CHAMPS, MESURES, SEUILS_DEFAUT } from "@/lib/schema";

export default function Parametres() {
  const { seuils, connecte } = useMachine();
  const [valeurs, setValeurs] = useState(seuils);
  const [message, setMessage] = useState(null);

  useEffect(() => setValeurs(seuils), [seuils]);

  const changer = (cle, type, texte) =>
    setValeurs((v) => ({ ...v, [cle]: { ...v[cle], [type]: texte === "" ? "" : Number(texte.replace(",", ".")) } }));

  async function enregistrer(nouvelles) {
    for (const m of MESURES) {
      const s = nouvelles[m.cle];
      if (!Number.isFinite(s.attention) || !Number.isFinite(s.alerte) || s.attention >= s.alerte) {
        setMessage({ ok: false, texte: `${m.label} : le seuil d'attention doit être inférieur au seuil d'alerte.` });
        return;
      }
    }
    try {
      await set(ref(db, CHEMINS.seuils), nouvelles);
      setMessage({ ok: true, texte: "Seuils enregistrés dans Firebase." });
    } catch (e) {
      setMessage({ ok: false, texte: `Échec de l'enregistrement : ${e.message}` });
    }
  }

  return (
    <>
      <EnTete titre="Réglages" sousTitre="Seuils d'alerte et connexion" />

      <div className="space-y-4">
        <Carte titre="Seuils d'alerte">
          <div className="space-y-4">
            {MESURES.map((m) => (
              <div key={m.cle}>
                <p className="mb-2 text-sm font-medium text-slate-700">{m.label} ({m.absolu ? "valeur absolue" : m.unite})</p>
                <div className="grid grid-cols-2 gap-3">
                  {[["attention", "Attention", "focus:ring-amber-400"], ["alerte", "Alerte", "focus:ring-red-400"]].map(([type, label, anneau]) => (
                    <label key={type} className="text-xs text-slate-500">
                      {label}
                      <input type="number" inputMode="decimal" step="any" value={valeurs[m.cle][type]}
                        onChange={(e) => changer(m.cle, type, e.target.value)}
                        className={`mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base text-slate-900 outline-none focus:ring-2 ${anneau}`} />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {message && (
            <p className={`mt-4 rounded-xl p-3 text-sm ${message.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{message.texte}</p>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button onClick={() => enregistrer(valeurs)} className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
              Enregistrer
            </button>
            <button onClick={() => { setValeurs(SEUILS_DEFAUT); enregistrer(SEUILS_DEFAUT); }}
              className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
              Revenir aux valeurs par défaut
            </button>
          </div>
        </Carte>

        <Carte titre="Connexion">
          <dl className="space-y-2 text-sm">
            {[
              ["État", connecte ? "Connecté à Firebase" : "Hors ligne"],
              ["Projet Firebase", projetId ?? "—"],
              ["Mesure en direct", CHEMINS.live],
              ["Historique", CHEMINS.historique],
              ["Seuils", CHEMINS.seuils],
              ["Champs lus", Object.values(CHAMPS).join(", ")],
            ].map(([nom, valeur]) => (
              <div key={nom} className="flex flex-col justify-between gap-1 sm:flex-row">
                <dt className="text-slate-500">{nom}</dt>
                <dd className="break-all font-mono text-xs text-slate-800 sm:text-sm">{valeur}</dd>
              </div>
            ))}
          </dl>
        </Carte>
      </div>
    </>
  );
}
