# Prompt à coller dans Claude Code

---

Construis un site web statique (HTML, CSS, JavaScript vanilla — pas de framework, pas de build step) appelé **"Bibliothèque de Guides"**. C'est une bibliothèque personnelle qui transforme des PDF techniques (livres, cours) en guides d'apprentissage interactifs et visuels. Le site doit reproduire exactement le système de design décrit ci-dessous, qui a fait ses preuves sur des guides prototypes en HTML unique.

## 1. Objectif fonctionnel

- Une page d'accueil qui liste tous les guides disponibles sous forme de cartes cliquables (comme une bibliothèque).
- Chaque guide est une page dédiée qui présente un PDF retranscrit sous forme de chapitres dépliables, avec pour chaque notion : un titre, une explication pédagogique en français, et un bloc de code réel extrait du document (langue du code laissée dans sa langue d'origine, généralement l'anglais).
- Les guides doivent être ajoutables facilement : chaque guide est un simple fichier de données (JSON) que je pourrai créer moi-même pour un nouveau PDF, sans toucher au code du site.
- Le site tourne uniquement en local dans un navigateur (pas de backend, pas de base de données) : tout est stocké dans des fichiers JSON statiques chargés en `fetch()`.

## 2. Système de design à reproduire strictement

### Palette de couleurs
- Fond général : `#04070c` (quasi noir)
- Fond des cartes/sections : `#0c1420`
- Dégradé du header/hero : `linear-gradient(165deg, #0B1220 0%, #0E1730 70%)`
- Accent principal (teal) : `#2DD4BF` / `#4FD1C5`
- Accent secondaire (orange) : `#F97316` / `#F5A623`
- Accent "partie 2 / deep learning ou avancé" (violet) : `#A855F7`
- Accent "prérequis" (neutre) : badge blanc `#fff` sur fond `#12101c`
- Texte principal : `#EDEFF5`
- Texte secondaire/muted : `#AEB6C9`, `#9aa4b5`, `#8892A6`, `#6b7488`
- Bordures : `rgba(255,255,255,0.08)` généralement

### Typographie (Google Fonts)
- Titres/affichage : **Archivo Black** (gras, impactant, pour les H1 et les badges numérotés)
- Corps de texte : **Inter** (poids 400/500/600/700)
- Code et éléments techniques : **JetBrains Mono**

### Composants UI à reproduire

**Hero (haut de chaque page de guide)**
- Bandeau avec dégradé sombre, bordure inférieure discrète
- Eyebrow en majuscules, lettres espacées, couleur teal, police mono
- Titre H1 en Archivo Black, blanc
- Sous-titre descriptif en gris clair
- Encadré "comment lire ce guide" avec fond teal très transparent et bordure teal

**Chapitres = éléments `<details>/<summary>` dépliables**
- Chaque chapitre est une carte avec bordure légère, coins arrondis (16px), fond `#0c1420`
- Header cliquable (`summary`) : badge numéroté carré coloré (coins arrondis 10px) + titre + sous-titre + chevron qui pivote à l'ouverture (rotation CSS sur l'attribut `[open]`)
- Un chapitre spécial "00 — Prérequis" toujours en premier, badge blanc, ouvert par défaut
- Alternance de couleur d'accent entre chapitres (teal / orange) pour repérer visuellement où on en est, sauf pour une éventuelle "partie 2" qui utilise le violet
- Un séparateur textuel discret type "◆ PARTIE I — ..." peut diviser les chapitres en grandes sections si le guide est long

**Blocs de concept (à l'intérieur de chaque chapitre)**
- Un numéro d'index en police mono coloré (ex: `2.3`)
- Un titre de concept en gras
- Optionnel : un badge "🔑" (fond orange très transparent, texte orange, pilule arrondie) pour marquer les notions les plus importantes/les plus utilisées dans le domaine
- Un paragraphe d'explication pédagogique (2 à 5 phrases), qui doit toujours répondre à : quel problème ça résout, comment ça marche intuitivement, pourquoi/quand c'est utilisé. Le texte inline peut utiliser des `<code>` stylées (fond teal transparent, texte teal) pour les termes techniques.
- Un bloc de code avec :
  - un tag en haut (ex: "PYTHON", "JAVASCRIPT") en police mono, petit, gris, majuscules espacées
  - fond encore plus sombre que la carte (`#050a12`), bordure légère, coins arrondis 10px
  - texte de code en JetBrains Mono, couleur `#c9e8e4`, commentaires en gris `#6b7488`
  - scroll horizontal si le code dépasse (jamais de retour à la ligne forcé qui casse l'indentation)
- Optionnel : une note en italique sous le bloc de code pour une remarque complémentaire

**Chapitre "00 Prérequis"**
- Toujours présent en premier sur chaque guide
- Doit contenir : les imports/librairies nécessaires regroupés en un seul bloc de code, un lexique des variables/objets/termes récurrents du document (sous forme de mini-tableaux commentés en bloc de code), et le ou les "schémas type" qui reviennent constamment dans le document (le pattern générique à reconnaître partout)

### Responsive / mobile-first
- Le site doit être conçu d'abord pour un usage mobile (largeur d'écran ~375-430px) : texte lisible sans zoomer, cartes en pleine largeur, code en scroll horizontal plutôt que texte tronqué
- Largeur max du contenu : ~780px, centré, avec padding latéral de 20-24px
- Aucune dépendance à un framework CSS : tout en CSS natif avec variables CSS (`:root { --accent-teal: ... }`) pour faciliter la maintenance

## 3. Architecture du site

```
/
├── index.html              → page d'accueil : bibliothèque de guides
├── guide.html               → template unique pour afficher n'importe quel guide (charge le JSON via ?id=... dans l'URL)
├── /assets
│   ├── style.css             → tout le design system ci-dessus, avec variables CSS
│   └── script.js              → logique de rendu dynamique (fetch JSON, génération du DOM, accordéons, recherche)
├── /data
│   ├── library.json           → liste des guides disponibles (id, titre, auteur, description, nb de chapitres, couleur d'accent dominante, date d'ajout)
│   └── /guides
│       ├── practical-statistics.json
│       ├── hands-on-ml.json
│       └── ... (un fichier JSON par guide)
```

### Format attendu de `library.json`
```json
[
  {
    "id": "practical-statistics",
    "title": "Practical Statistics for Data Scientists",
    "authors": "Peter Bruce, Andrew Bruce, Peter Gedeck",
    "description": "50+ concepts essentiels de statistique appliqués à la data science.",
    "chapterCount": 7,
    "accentTheme": "teal-orange",
    "dateAdded": "2026-08-08"
  }
]
```

### Format attendu d'un fichier guide JSON (ex: `practical-statistics.json`)
```json
{
  "id": "practical-statistics",
  "title": "Practical Statistics<br>for Data Scientists",
  "eyebrow": "GUIDE DÉTAILLÉ A → Z",
  "description": "Les 7 chapitres du livre, avec explications en français et le vrai code Python du livre pour chaque notion.",
  "howToRead": "Déplie un chapitre, puis chaque bloc = 1 notion avec son explication puis son code exact. Suis l'ordre 1 → 7 pour un parcours complet.",
  "chapters": [
    {
      "number": "00",
      "accent": "prereq",
      "title": "Prérequis — à lire avant tout le reste",
      "subtitle": "Les librairies et les jeux de données utilisés dans chaque exemple",
      "open": true,
      "intro": "Texte d'introduction du chapitre (optionnel).",
      "concepts": [
        {
          "index": "00.1",
          "title": "Les librairies utilisées partout",
          "keyFlag": false,
          "explanation": "Texte d'explication pédagogique, peut contenir du <code>code inline</code>.",
          "code": {
            "tag": "PYTHON — IMPORTS DE BASE",
            "content": "import pandas as pd\nimport numpy as np"
          },
          "note": "Remarque complémentaire optionnelle."
        }
      ]
    }
  ]
}
```

Le JS doit générer dynamiquement tout le HTML de la page guide à partir de ce JSON — je dois pouvoir ajouter un nouveau guide en créant juste un nouveau fichier JSON et en l'ajoutant à `library.json`, sans toucher au HTML/CSS/JS.

## 4. Page d'accueil (`index.html`)

- Header avec le nom de la bibliothèque et une courte accroche
- Une barre de recherche simple (filtre les cartes par titre/auteur en JS, sans backend)
- Grille de cartes (1 colonne sur mobile, 2-3 colonnes sur desktop), chaque carte affiche : titre, auteurs, description courte, nombre de chapitres, et un badge de couleur selon `accentTheme`
- Cliquer sur une carte redirige vers `guide.html?id=<id>`

## 5. Page guide (`guide.html`)

- Template unique et générique, qui lit le paramètre `?id=` dans l'URL, charge le JSON correspondant depuis `/data/guides/`, et génère toute la page (hero + chapitres + concepts + code) dynamiquement en JS
- Bouton "← Retour à la bibliothèque" en haut
- Reproduit fidèlement tous les composants décrits en section 2
- Chaque `<details>` doit garder son état ouvert/fermé indépendant des autres (comportement natif HTML, pas besoin de JS pour ça)
- Ajoute un petit bouton "copier" discret sur chaque bloc de code (icône, coin supérieur droit du bloc), qui copie le contenu dans le presse-papiers via `navigator.clipboard`

## 6. Détails d'implémentation attendus

- Code propre, commenté, sans dépendances externes autres que les Google Fonts (Archivo Black, Inter, JetBrains Mono) chargées via `<link>`
- Utilise `fetch()` + `async/await` pour charger les JSON, avec gestion d'erreur simple si un fichier est introuvable (message d'erreur affiché à l'écran, pas une page blanche)
- Le rendu du Markdown-like dans les champs `explanation` (juste des balises `<code>` et `<b>` autorisées, pas de vrai Markdown) doit être injecté avec précaution (pas de `innerHTML` sur du contenu non maîtrisé si tu ajoutes une fonctionnalité d'import externe plus tard)
- Structure HTML sémantique (`<main>`, `<section>`, `<article>` où pertinent) pour l'accessibilité
- Respecte `prefers-reduced-motion` pour la rotation du chevron et les transitions
- Le site doit fonctionner en ouvrant simplement `index.html` dans un navigateur avec un serveur local basique (mentionne dans un `README.md` la commande `python3 -m http.server` ou équivalent, car `fetch()` sur des fichiers locaux nécessite un serveur, pas `file://`)

## 7. Contenu de départ

Crée `library.json` avec les deux guides déjà produits comme exemples (Practical Statistics for Data Scientists, Hands-On Machine Learning with Scikit-Learn/Keras/TensorFlow), et génère leurs fichiers JSON correspondants avec 2-3 chapitres de contenu réaliste chacun (je compléterai le reste moi-même en suivant le format).

## 8. Livrables attendus

1. Arborescence de fichiers complète telle que décrite en section 3
2. Un `README.md` expliquant comment lancer le site en local, et comment ajouter un nouveau guide (format JSON à respecter, où déposer le fichier, comment le référencer dans `library.json`)
3. Le tout doit être visuellement identique en qualité et en soin au design system décrit en section 2 — c'est la priorité n°1 : ne simplifie pas le style, il doit rester distinctif et soigné, pas un template générique.
