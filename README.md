# Maintenance prédictive – Surveillance vibratoire d'une machine tournante

Projet du cours **Objets connectés** – Master 2 Ingénierie des Systèmes Complexes, EILCO (2026-2027)
Encadrants : Paul Badeuille et Jimmy Hochart

**Suivi en direct :** https://maintenance-predictive-one.vercel.app/

## Le principe

Un capteur fixé sur une machine tournante mesure ses vibrations en continu.
Quand la vibration devient anormale, le système prévient tout de suite le technicien sur son téléphone, avec le défaut probable et l'action à faire.

Démonstration : on tape sur la table du banc d'essai, et l'alerte arrive sur Telegram en quelques secondes.

## Comment ça marche

```
Capteur de vibrations + ESP32  →  Firebase (temps réel)  →  Tableau de bord Next.js (Vercel)
                                                        →  Alertes Telegram
```

1. **Mesure** : l'ESP32 lit l'accéléromètre (MPU) ainsi que la température et l'humidité, puis envoie les relevés à Firebase.
2. **Analyse** : la vibration efficace (RMS, en m/s²) est comparée à deux seuils (2,8 et 7,1 m/s²), et un **score d'anomalie** mesure l'écart au comportement normal de la machine (alerte au-delà de ±3).
3. **Alerte** : un bot Telegram envoie un message à chaque changement d'état, avec le défaut probable et l'action à faire.
4. **Suivi** : le tableau de bord web affiche les mesures en temps réel et garde un journal des dépassements.

## Les niveaux d'alerte

| Niveau | Signification | Action proposée |
|---|---|---|
| 🟡 À surveiller | Vibration en hausse | Surveiller la machine et prévoir une vérification |
| 🔴 Alerte | Vibration anormale (ex. 3,142 m/s² pour une normale ≈ 0,06) – défaut probable : balourd ou desserrage | Arrêter la machine et vérifier les pales et les fixations |
| 🟢 Retour à la normale | Fin de l'alerte, avec sa durée | — |

## Le tableau de bord

- **Machine** : état en direct (normal, à surveiller, défaut probable), vibration RMS sur une jauge à 3 zones, score d'anomalie, température, humidité et courbe des 60 derniers relevés.
- **Historique** : évolution des mesures dans le temps.
- **Alertes** : compteurs (relevés en alerte, relevés à surveiller) et journal des dépassements, avec l'heure, le score d'anomalie et le statut de l'ESP32 (avertissement, alerte, capteur absent).
- **Réglages** : seuils d'alerte.
- **Projet** : présentation du projet.

## Captures

![Tableau de bord – Machine](images/tableau-de-bord.png)
![Journal des alertes](images/journal-alertes.png)
![Alertes Telegram](images/alertes-telegram.png)

## Technologies

- **Matériel** : ESP32, accéléromètre (MPU), capteur de température et d'humidité
- **Données temps réel** : Firebase
- **Tableau de bord** : Next.js, déployé sur Vercel
- **Alertes** : bot Telegram

## Équipe

- **Abdoul-Wahab Younoussa Souna** : matériel (ESP32, capteurs), envoi des données vers Firebase et score d'anomalie
- **Aly Keita** : tableau de bord web temps réel (Next.js, Firebase, Vercel) et bot Telegram d'alertes
