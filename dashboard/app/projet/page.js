import { Plaque, Contenu, Titre } from "@/components/ui";

const CHAINE = [
  ["Capteurs", "Le MPU-6050 mesure les vibrations, le DHT11 la température et l'humidité."],
  ["ESP32", "Calcule la vibration efficace (RMS) et le score d'anomalie, allume la bonne LED et le buzzer, puis envoie chaque relevé en Wi-Fi."],
  ["Firebase", "Garde le dernier relevé, l'historique, les seuils et le journal des alertes."],
  ["Ce site", "Affiche l'état de la machine en direct et permet de régler les seuils."],
  ["Telegram", "Le veilleur prévient sur le téléphone à chaque changement d'état."],
];

const COMPOSANTS = [
  ["ESP32 DevKitC V4", "Carte principale, Wi-Fi intégré"],
  ["MPU-6050", "Accéléromètre : mesure des vibrations"],
  ["DHT11", "Température et humidité"],
  ["3 LED", "Verte : normal, jaune : avertissement, rouge : alerte"],
  ["Buzzer", "Signal sonore en cas d'alerte"],
];

const EQUIPE = [
  ["Aly Keita", "Dashboard web, veilleur Telegram et mise en ligne"],
  ["Abdoul-Wahab Younoussa Souna", "Électronique et programme de l'ESP32"],
];

const ENCADRANTS = ["Paul Badeuille", "Jimmy Hochart"];

function Liste({ lignes }) {
  return (
    <dl className="divide-y divide-trait border-y border-trait text-[15px]">
      {lignes.map(([nom, role]) => (
        <div key={nom} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:justify-between sm:gap-6">
          <dt className="font-medium">{nom}</dt>
          <dd className="text-[#3c4855] sm:text-right">{role}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Projet() {
  return (
    <>
      <Plaque titre="Le projet" description="Objets connectés, Master 2 Ingénierie des Systèmes Complexes, EILCO, 2026-2027" />

      <Contenu className="space-y-9">
        <section className="max-w-[65ch]">
          <Titre>Objectif</Titre>
          <p className="text-[17px] leading-relaxed text-[#3c4855]">
            Surveiller une machine en continu (vibrations, température et humidité) pour repérer une anomalie avant
            qu&apos;elle ne provoque une panne. Le système apprend d&apos;abord le comportement normal de la machine, puis
            prévient dès qu&apos;il s&apos;en écarte : LED et buzzer sur place, message Telegram sur le téléphone, et ce
            tableau de bord en ligne.
          </p>
        </section>

        <section>
          <Titre>Du capteur au téléphone</Titre>
          <ol className="grid border-y border-trait md:grid-cols-5 md:divide-x md:divide-trait">
            {CHAINE.map(([nom, texte], i) => (
              <li key={nom} className="flex gap-4 border-b border-trait py-4 last:border-0 md:block md:border-0 md:px-4 md:first:pl-0">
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
            <Liste lignes={COMPOSANTS} />
          </section>

          <div className="space-y-9">
            <section>
              <Titre>Équipe</Titre>
              <Liste lignes={EQUIPE} />
            </section>
            <section>
              <Titre>Encadrants</Titre>
              <Liste lignes={ENCADRANTS.map((nom) => [nom, "Enseignant, EILCO"])} />
            </section>
          </div>
        </div>
      </Contenu>
    </>
  );
}
