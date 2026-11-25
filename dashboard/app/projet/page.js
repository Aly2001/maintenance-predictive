import { Plaque, Contenu, Titre } from "@/components/ui";

const CHAINE = [
  ["Capteurs", "Le MPU-6050 mesure les vibrations du ventilateur, le DHT11 la température et l'humidité."],
  ["ESP32", "Calcule la vibration efficace et le score d'anomalie, puis envoie chaque relevé en Wi-Fi."],
  ["Firebase", "Garde le dernier relevé et tout l'historique dans le cloud."],
  ["Ce site", "Affiche l'état de la machine en direct et signale les dépassements."],
];

const COMPOSANTS = [
  ["ESP32 DevKitC V4", "Carte principale, Wi-Fi intégré"],
  ["MPU-6050", "Accéléromètre 3 axes, mesure des vibrations"],
  ["DHT11", "Température et humidité"],
  ["LED et buzzer", "Signalisation de l'état sur la machine"],
];

export default function Projet() {
  return (
    <>
      <Plaque titre="Le projet" description="Objets connectés, EILCO, Master MISC 2026-2027" />

      <Contenu className="space-y-9">
        <section className="max-w-[65ch]">
          <Titre>Objectif</Titre>
          <p className="text-[17px] leading-relaxed text-[#3c4855]">
            Surveiller en continu une machine tournante par ses vibrations, pour repérer un défaut (balourd, désalignement,
            roulement usé) avant qu&apos;il ne provoque une panne. Le banc d&apos;essai est un ventilateur sur lequel on crée
            volontairement des défauts.
          </p>
        </section>

        <section>
          <Titre>Du capteur à l&apos;écran</Titre>
          <ol className="grid border-y border-trait md:grid-cols-4 md:divide-x md:divide-trait">
            {CHAINE.map(([nom, texte], i) => (
              <li key={nom} className="flex gap-4 border-b border-trait py-4 last:border-0 md:block md:border-0 md:px-5 md:first:pl-0">
                <span className="font-display text-[34px] font-medium leading-none text-gris-clair md:block">{i + 1}</span>
                <div className="md:mt-3">
                  <p className="font-display text-lg font-semibold">{nom}</p>
                  <p className="mt-0.5 text-[15px] text-[#3c4855]">{texte}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-9 md:grid-cols-2">
          <section>
            <Titre>Composants</Titre>
            <dl className="divide-y divide-trait border-y border-trait text-[15px]">
              {COMPOSANTS.map(([nom, role]) => (
                <div key={nom} className="flex justify-between gap-6 py-2.5">
                  <dt className="font-medium">{nom}</dt>
                  <dd className="text-right text-[#3c4855]">{role}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <Titre>Équipe</Titre>
            <dl className="divide-y divide-trait border-y border-trait text-[15px]">
              <div className="flex justify-between gap-6 py-2.5"><dt className="font-medium">Aly Keita</dt><dd className="text-[#3c4855]">Site web et données</dd></div>
              <div className="flex justify-between gap-6 py-2.5"><dt className="font-medium">Abdoul Sou</dt><dd className="text-[#3c4855]">Électronique et code ESP32</dd></div>
            </dl>
          </section>
        </div>
      </Contenu>
    </>
  );
}
