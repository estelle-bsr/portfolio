# Architecture

Ce document explique les choix techniques du site aux personnes qui souhaitent les connaître, notamment dans le cadre d'un recrutement. Il ne vaut pas autorisation de réutiliser le code (voir [LICENSE](../LICENSE)).

## Vue d'ensemble

Un site statique, sans framework ni étape de build, et deux fonctions serveur qui gardent les clés secrètes hors du navigateur.

```mermaid
flowchart LR
  Visitor[Navigateur] -->|pages, styles, scripts| Static[Fichiers statiques<br>Vercel]
  Visitor -->|POST /api/contact| Contact[api/contact.js]
  Visitor -->|POST /api/chat| Chat[api/chat.js]
  Visitor -.->|au premier usage du formulaire| Captcha[hCaptcha]
  Contact -->|vérifie le jeton| Captcha
  Contact -->|envoie l'email| Brevo
  Chat -->|question + CV| Gemini[Google Gemini]
```

## Organisation des dossiers

```
index.html, mentions-legales.html   Pages, avec les textes français
css/style.css                       Styles : variables, puis une section par partie du site
js/
  main.js                           Point d'entrée : démarre chaque fonctionnalité séparément
  i18n.js, translations/            Changement de langue ; textes français et anglais
  rich-text.js                      Affiche **gras** et listes sans jamais injecter de HTML
  navigation.js, timeline.js        Menu, thème ; filtres du parcours
  projects.js                       Trois projets personnels, puis tous sur demande
  dialogs.js                        Photo et messages de confirmation
  contact.js, captcha.js            Formulaire ; chargement de hCaptcha à la demande
  chatbot.js, api-client.js         Assistant IA ; appels aux fonctions serveur
  animations.js, typewriter.js      Animations GSAP ; phrases tapées
  hero-scene.js, confetti.js        Forme 3D ; confettis après un envoi
  motion.js                         Préférence « réduire les animations »
api/
  chat.js, contact.js               Fonctions Vercel
  _lib/                             Code partagé (non exposé) : contrôles, validation, email, consignes de l'IA
assets/                             CV, polices, images, bibliothèques regroupées (vendor/)
scripts/                            Serveur local, bibliothèques, contrôle de la JSDoc
tests/unit, tests/e2e               Tests Vitest ; tests Playwright dans un navigateur
vercel.json, .vercelignore          En-têtes de sécurité ; fichiers non publiés
```

## Démarrage de la page

`main.js` lance chaque fonctionnalité dans un bloc protégé. Si l'une échoue (par exemple la 3D sans WebGL), les autres continuent. Les textes français sont dans le HTML : ils s'affichent même sans JavaScript.

## Envoi d'un message

```mermaid
sequenceDiagram
  participant V as Visiteur
  participant P as Page
  participant H as hCaptcha
  participant F as api/contact.js
  participant B as Brevo
  V->>P: commence à remplir le formulaire
  P->>H: charge le contrôle anti-robot
  V->>P: envoie
  P->>F: champs + jeton
  F->>F: méthode, origine, fréquence, champ piège, longueurs
  F->>H: jeton valide ?
  H-->>F: oui
  F->>B: email, texte échappé
  F-->>P: succès
  P-->>V: confirmation
```

### Réponses des fonctions

| Code  | `error`                                              | Cause                                                         |
| ----- | ---------------------------------------------------- | ------------------------------------------------------------- |
| `200` | —                                                    | `{ success: true }` ou `{ reply }`                            |
| `400` | `invalid_form`, `invalid_captcha`, `invalid_message` | Données refusées                                              |
| `403` | `forbidden_origin`                                   | Appel venant d'un autre site                                  |
| `405` | `method_not_allowed`                                 | Autre méthode que `POST`                                      |
| `429` | `too_many_requests`                                  | Plus de 5 messages ou 20 questions en 10 minutes              |
| `500` | `server_error`                                       | Clé manquante ou erreur inattendue (voir les journaux Vercel) |
| `502` | `email_not_sent`, `empty_reply`                      | Refus de Brevo ou réponse vide de Gemini                      |

## Sécurité

| Risque                  | Protection                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------- |
| Script injecté          | CSP stricte (`vercel.json`), aucun `innerHTML`, aucun script ni style dans le HTML |
| Bibliothèque compromise | Bibliothèques hébergées avec le site, versions figées par `package-lock.json`      |
| HTML dans l'email reçu  | Échappement de tous les champs (`api/_lib/email.js`)                               |
| Robots                  | hCaptcha vérifié côté serveur, champ piège                                         |
| Abus des fonctions      | Contrôle de l'origine, limites de longueur et de fréquence                         |
| Fuite de clés           | Variables d'environnement Vercel, `.env` ignoré par git                            |

> La limite de fréquence est gardée en mémoire par chaque instance de Vercel : elle freine les abus sans les empêcher totalement.

## Qualité

| Contrôle                                                                       | Outil                    |
| ------------------------------------------------------------------------------ | ------------------------ |
| Fonctions serveur, textes des deux langues, liens, photos sans géolocalisation | Vitest                   |
| Parcours complets sur ordinateur et téléphone, sans WebGL, sans JavaScript     | Playwright               |
| 40 lignes au plus par fonction, noms explicites, documentation des fonctions   | oxlint, `check-docs.mjs` |
| Code mort et mise en forme                                                     | knip, Prettier           |

Ces contrôles tournent sur GitHub à chaque modification.

## Accès au site

Le site se visite avec son lien : l'en-tête `X-Robots-Tag` et la balise `noindex` demandent aux moteurs de recherche de ne pas l'afficher dans leurs résultats. `robots.txt` leur laisse lire les pages, sans quoi ils ne verraient pas cette consigne, et refuse les robots d'entraînement d'IA.
