import { EnTete, Carte } from "@/components/ui";

const ETAPES = [
  ["Capteurs", "Mesurent vibrations, température et humidité sur la machine."],
  ["ESP32", "Lit les capteurs et envoie les mesures en Wi-Fi."],
  ["Firebase", "Stocke la dernière mesure et l'historique dans le cloud."],
  ["Site web", "Affiche l'état de la machine en temps réel et déclenche les alertes."],
];

const CAPTEURS = [
  ["MPU-6050", "Accéléromètre 3 axes : vibrations de la machine"],
  ["DHT11", "Température et humidité"],
  ["LED + buzzer", "Signalisation locale de l'état (normal, attention, alerte)"],
];

export default function Projet() {
  return (
    <>
      <EnTete titre="Le projet" sousTitre="Objets connectés – EILCO, Master MISC 2026-2027" />

      <div className="space-y-4">
        <Carte titre="Objectif">
          <p className="text-sm leading-relaxed text-slate-700">
            Système embarqué de maintenance prédictive : surveiller en continu une machine tournante
            (moteur, pompe, ventilateur) par l&apos;analyse de ses vibrations, pour détecter les défauts
            (balourd, désalignement, roulement usé) avant la panne.
          </p>
        </Carte>

        <Carte titre="Fonctionnement">
          <ol className="space-y-3">
            {ETAPES.map(([nom, texte], i) => (
              <li key={nom} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">{i + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{nom}</p>
                  <p className="text-sm text-slate-600">{texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </Carte>

        <Carte titre="Capteurs et composants">
          <ul className="divide-y divide-slate-100">
            {CAPTEURS.map(([nom, role]) => (
              <li key={nom} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between">
                <span className="text-sm font-semibold text-slate-900">{nom}</span>
                <span className="text-sm text-slate-600">{role}</span>
              </li>
            ))}
          </ul>
        </Carte>

        <Carte titre="Équipe">
          <p className="text-sm text-slate-700">Aly Keita – site web et données</p>
          <p className="text-sm text-slate-700">Abdoul Sou – électronique et code ESP32</p>
        </Carte>
      </div>
    </>
  );
}
