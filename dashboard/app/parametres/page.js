"use client";

import { useEffect, useState } from "react";
import { ref, set } from "firebase/database";
import { db, projetId } from "@/lib/firebase";
import { useMachine } from "@/components/MachineProvider";
import { Plaque, Contenu, Titre, Echelle } from "@/components/ui";
import { CHEMINS, CHAMPS, MESURES, SEUILS_DEFAUT } from "@/lib/schema";

export default function Reglages() {
  const { seuils, connecte, actuel } = useMachine();
  const [valeurs, setValeurs] = useState(seuils);
  const [message, setMessage] = useState(null);

  useEffect(() => setValeurs(seuils), [seuils]);

  const changer = (cle, type, texte) => {
    setMessage(null);
    setValeurs((v) => ({ ...v, [cle]: { ...v[cle], [type]: texte === "" ? "" : Number(texte.replace(",", ".")) } }));
  };
  const valide = (s) => Number.isFinite(s.attention) && Number.isFinite(s.alerte) && s.attention < s.alerte;

  async function enregistrer(nouvelles) {
    const fautive = MESURES.find((m) => !valide(nouvelles[m.cle]));
    if (fautive) {
      setMessage({ ok: false, texte: `${fautive.label} : le seuil d'attention doit être inférieur au seuil d'alerte.` });
      return;
    }
    try {
      await set(ref(db, CHEMINS.seuils), nouvelles);
      setMessage({ ok: true, texte: "Seuils enregistrés. Toutes les pages les utilisent déjà." });
    } catch (e) {
      setMessage({ ok: false, texte: `Les seuils n'ont pas été enregistrés : ${e.message}. Vérifiez les règles de la base Firebase.` });
    }
  }

  return (
    <>
      <Plaque titre="Réglages" description="Seuils d'alerte et connexion à la base" />

      <Contenu className="max-w-3xl space-y-8">
        <section>
          <Titre>Seuils d&apos;alerte</Titre>
          <p className="mb-4 max-w-[65ch] text-[15px] text-gris">
            Réglez-les après avoir enregistré la machine en bon état : le seuil d&apos;attention un peu au-dessus des valeurs normales, le seuil d&apos;alerte nettement au-dessus.
          </p>

          <div className="divide-y divide-trait border-y border-trait">
            {MESURES.map((m) => {
              const s = valeurs[m.cle];
              return (
                <fieldset key={m.cle} className="py-5">
                  <legend className="float-left mb-3 w-full font-display text-lg font-semibold">
                    {m.label}
                    <span className="font-sans text-sm font-normal text-gris"> {m.absolu ? "en valeur absolue" : m.unite && `en ${m.unite}`}</span>
                  </legend>
                  <div className="clear-both grid grid-cols-2 gap-3">
                    {[["attention", "Attention dès"], ["alerte", "Alerte dès"]].map(([type, label]) => (
                      <label key={type} className="text-sm text-gris">
                        {label}
                        <input type="number" inputMode="decimal" step="any" value={s[type]}
                          onChange={(e) => changer(m.cle, type, e.target.value)}
                          className="mt-1 w-full border border-trait bg-white px-3 py-2.5 font-display text-xl text-encre tabular-nums outline-none focus:border-encre" />
                      </label>
                    ))}
                  </div>
                  {valide(s) && <Echelle valeur={actuel?.[m.cle] ?? null} seuil={s} absolu={m.absolu} />}
                </fieldset>
              );
            })}
          </div>

          {message && (
            <p role="status" className={`mt-4 border px-4 py-3 text-[15px] ${message.ok ? "border-ok-zone bg-[#e8f3ea] text-ok" : "border-alerte-zone bg-[#fbeaea] text-alerte"}`}>
              {message.texte}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button onClick={() => enregistrer(valeurs)} className="bg-encre px-5 py-3 text-[15px] font-semibold text-white">
              Enregistrer les seuils
            </button>
            <button onClick={() => { setValeurs(SEUILS_DEFAUT); enregistrer(SEUILS_DEFAUT); }}
              className="px-1 py-2 text-[15px] font-medium text-encre underline underline-offset-4">
              Rétablir les valeurs par défaut
            </button>
          </div>
        </section>

        <section>
          <Titre>Connexion</Titre>
          <dl className="divide-y divide-trait border-y border-trait text-[15px]">
            {[
              ["État", connecte ? "Connecté à Firebase" : "Hors ligne"],
              ["Projet Firebase", projetId ?? "non configuré"],
              ["Relevé en direct", CHEMINS.live],
              ["Historique", CHEMINS.historique],
              ["Seuils", CHEMINS.seuils],
              ["Champs lus", Object.values(CHAMPS).join(", ")],
            ].map(([nom, valeur]) => (
              <div key={nom} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:justify-between sm:gap-6">
                <dt className="text-gris">{nom}</dt>
                <dd className="break-all sm:text-right">{valeur}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Contenu>
    </>
  );
}
