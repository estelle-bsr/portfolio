# Cadre juridique

> Ce document présente les précautions prises dans ce projet. Il a été rédigé avec soin mais **ne constitue pas un avis juridique**.

Le texte de référence pour les visiteurs est la page [Mentions légales](https://portfolio-estelle-bsr.vercel.app/mentions-legales.html) du site.

## Obligations et réponses

| Texte                                 | Obligation                                    | Réponse                                                                       |
| ------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------- |
| LCEN, art. 1-1                        | Identifier l'éditeur et l'hébergeur           | Mentions légales, parties 1 et 2                                              |
| RGPD, art. 13                         | Informer sur les données, les droits, la CNIL | Mentions légales, parties 3 et 4 ; lien sous le formulaire                    |
| RGPD, art. 5                          | Ne collecter que le nécessaire                | Trois champs, aucun stockage sur le site, aucune mesure d'audience            |
| Loi Informatique et Libertés, art. 82 | Consentement aux traceurs non nécessaires     | Aucun cookie du site ; hCaptcha chargé seulement si le formulaire est utilisé |
| Règlement européen sur l'IA, art. 50  | Signaler qu'on échange avec une IA            | Bandeau permanent et message d'accueil de l'assistant                         |

## Où vont les données

```mermaid
flowchart LR
  Visitor[Visiteur] -->|visite| Vercel[Vercel<br>hébergement]
  Visitor -->|contrôle anti-robot| Captcha[hCaptcha]
  Visitor -->|formulaire| Vercel
  Visitor -->|question à l'assistant| Vercel
  Vercel -->|message| Brevo[Brevo<br>envoi de l'email]
  Vercel -->|question| Gemini[Google Gemini<br>réponse de l'IA]
  Brevo --> Mailbox[Messagerie de l'éditrice<br>12 mois au plus]
```

Le site n'a aucune base de données : il transmet les messages et les questions sans les enregistrer.

## Ce que l'éditrice doit faire elle-même

- **Supprimer les messages reçus** au plus tard 12 mois après le dernier échange, dans la messagerie et dans l'historique Brevo.
- **Répondre sous un mois** à toute demande d'accès ou de suppression.
- **Tenir à jour ses coordonnées** auprès de Vercel, condition pour ne pas publier son adresse.
- **Obtenir l'accord** des personnes reconnaissables sur les photos avant de les publier.

## Licences

- **Code, textes, photos, CV et design** : tous droits réservés. Consultation autorisée, toute réutilisation interdite sans accord écrit ([LICENSE](../LICENSE)).
- **Limite** : le dépôt étant public, les conditions de GitHub permettent à ses utilisateurs de le consulter et de le dupliquer (_fork_) sur la plateforme, sans autre droit de réutilisation.
- **Bibliothèques, polices et marques** : voir [CREDITS.md](../CREDITS.md).
