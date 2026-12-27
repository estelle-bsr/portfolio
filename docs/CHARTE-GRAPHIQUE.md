# Charte graphique

Le site suit la charte **Midnight Raspberry & Gold**, commune à mes projets. La source de vérité est le bloc `:root` de [`css/style.css`](../css/style.css).

## Couleurs

| Jeton               | Sombre    | Clair     | Usage                         |
| ------------------- | --------- | --------- | ----------------------------- |
| `--bg-0`            | `#121212` | `#fafafa` | Fond de la page               |
| `--text-0`          | `#efefef` | `#1a1a1a` | Titres                        |
| `--text-1`          | `#b3b3b3` | `#4a4a4a` | Texte courant                 |
| `--raspberry`       | `#d1345b` | `#d1345b` | Accent, boutons actifs, focus |
| `--raspberry-light` | `#e8577f` | `#e8577f` | Liens et surtitres            |
| `--plum`            | `#862b59` | `#862b59` | Dégradés                      |
| `--gold`            | `#f3e5ab` | `#f3e5ab` | Touches décoratives           |
| `--edu-color`       | `#d9c988` | `#8a6d1f` | Formation                     |
| `--vol-color`       | `#34d399` | `#15803d` | Bénévolat                     |

```mermaid
flowchart LR
  Background[Fond<br>--bg-0] --> Card[Carte translucide<br>--glass-bg]
  Card --> Title[Titre<br>--text-0]
  Card --> Text[Texte<br>--text-1]
  Card --> Accent[Accent et bouton<br>--raspberry]
  Card --> Detail[Touche décorative<br>--gold]
  style Background fill:#121212,color:#efefef
  style Card fill:#1c1c1c,color:#efefef
  style Title fill:#efefef,color:#121212
  style Text fill:#b3b3b3,color:#121212
  style Accent fill:#d1345b,color:#fafafa
  style Detail fill:#f3e5ab,color:#121212
```

La fenêtre de l'assistant IA reste sombre dans les deux thèmes, comme un terminal.

## Typographie

- **Outfit** pour les titres, **Inter** pour le texte, en version variable, hébergées avec le site.
- Titre principal de 2,4 à 3,8 rem selon la largeur de l'écran.

## Formes et mouvements

- Arrondis : `--radius-s` (10 px), `--radius-m` (12 px, cartes), `--radius-pill` (50 px, boutons).
- Cartes translucides (`.glass-card`), coins en pointillés au survol.
- Les animations sont désactivées quand le système demande moins de mouvement.

## Logo

Initiales « E.B » avec un point framboise : [`assets/imgs/logo.svg`](../assets/imgs/logo.svg), utilisé pour l'icône de l'onglet.
