<h1 align="center">Maintenance prédictive</h1>

<p align="center">
  <b>Surveillance vibratoire d'une machine tournante en temps réel, avec alertes sur téléphone</b><br>
  ESP32 · Firebase · Next.js · Vercel · Telegram
</p>

<p align="center">
  <a href="https://maintenance-predictive-one.vercel.app/"><b>▶ Voir le tableau de bord en direct</b></a>
</p>

<p align="center">
  <img src="images/tableau-de-bord.png" alt="Tableau de bord : état de la machine, vibration RMS et courbe des derniers relevés" width="900">
</p>

---

## En une phrase

Un capteur fixé sur une machine mesure ses vibrations en continu. Dès que la vibration devient anormale, le technicien reçoit une alerte sur son téléphone, avec le **défaut probable** et **l'action à faire**.

> **Démonstration :** on tape sur la table du banc d'essai, et l'alerte arrive sur Telegram en quelques secondes.

## Aperçu

<table>
  <tr>
    <td align="center" valign="top" width="35%">
      <img src="images/alertes-telegram.png" alt="Alertes Telegram" width="280"><br>
      <sub><b>Alertes Telegram</b> : à surveiller, alerte, retour à la normale</sub>
    </td>
    <td align="center" valign="top" width="65%">
      <img src="images/journal-alertes.png" alt="Journal des dépassements" width="560"><br>
      <sub><b>Journal des dépassements</b> : heure, niveau, score d'anomalie, statut du capteur</sub>
    </td>
  </tr>
</table>

## Comment ça marche

```
 Capteurs + ESP32  ──►  Firebase (temps réel)  ──►  Tableau de bord Next.js (Vercel)
                                               └──►  Bot Telegram (alertes)
```

| Étape | Ce qui se passe |
|---|---|
| 1. Mesure | L'ESP32 lit l'accéléromètre (MPU), la température et l'humidité, puis envoie les relevés à Firebase. |
| 2. Analyse | La vibration efficace (RMS, en m/s²) est comparée à deux seuils (2,8 et 7,1 m/s²), et un **score d'anomalie** mesure l'écart au comportement normal (alerte au-delà de ±3). |
| 3. Alerte | Le bot Telegram envoie un message à chaque changement d'état. |
| 4. Suivi | Le tableau de bord affiche les mesures en direct et garde l'historique. |

## Les niveaux d'alerte

| Niveau | Signification | Action proposée |
|---|---|---|
| 🟢 Normal | Vibration sous 2,8 m/s² | — |
| 🟡 À surveiller | Vibration en hausse | Surveiller la machine et prévoir une vérification |
| 🔴 Défaut probable | Vibration anormale (ex. 3,142 m/s² pour une normale ≈ 0,06) : balourd ou desserrage | Arrêter la machine et vérifier les pales et les fixations |

## Le tableau de bord

| Page | Contenu |
|---|---|
| **Machine** | État en direct, vibration RMS sur une jauge à 3 zones, score d'anomalie, température, humidité, courbe des 60 derniers relevés |
| **Historique** | Évolution des mesures dans le temps |
| **Alertes** | Compteurs et journal des dépassements |
| **Réglages** | Seuils d'alerte |
| **Projet** | Présentation du projet |

## Technologies

| Partie | Outils |
|---|---|
| Matériel | ESP32, accéléromètre (MPU), capteur de température et d'humidité |
| Données temps réel | Firebase |
| Tableau de bord | Next.js, déployé sur Vercel |
| Alertes | Bot Telegram |

## Équipe

| Membre | Rôle |
|---|---|
| **Abdoul-Wahab Younoussa Souna** | Matériel (ESP32, capteurs), envoi des données vers Firebase, score d'anomalie |
| **Aly Keita** | Tableau de bord web temps réel (Next.js, Firebase, Vercel), bot Telegram d'alertes |

<p align="center"><sub>Projet du cours <b>Objets connectés</b> – Master 2 Ingénierie des Systèmes Complexes, EILCO (2026-2027)<br>Encadrants : Paul Badeuille et Jimmy Hochart</sub></p>
