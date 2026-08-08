# Bibliothèque de Guides

Site statique (HTML / CSS / JS vanilla, sans build step) qui transforme des PDF techniques en guides d'apprentissage interactifs : chapitres dépliables, explications en français, vrai code extrait du document.

## Lancer le site en local

`fetch()` ne fonctionne pas sur des fichiers ouverts en `file://` : il faut un petit serveur local.

```bash
python3 -m http.server 8000
```

Puis ouvrir [http://localhost:8000](http://localhost:8000) dans un navigateur.

(Alternative : `npx serve .` si Node est installé.)

## Arborescence

```
/
├── index.html              → page d'accueil : bibliothèque de guides
├── guide.html               → template unique pour afficher n'importe quel guide (?id=...)
├── /assets
│   ├── style.css             → design system complet (variables CSS)
│   └── script.js              → rendu dynamique (fetch JSON, DOM, recherche, copier le code)
├── /data
│   ├── library.json           → liste des guides disponibles
│   └── /guides
│       ├── practical-statistics.json
│       ├── hands-on-ml.json
│       └── ... (un fichier JSON par guide)
```

## Ajouter un nouveau guide

1. **Créer le fichier JSON du guide** dans `data/guides/mon-guide.json` (voir format ci-dessous).
2. **Le référencer** dans `data/library.json` en ajoutant une entrée avec le même `id`.
3. Recharger `index.html` : le nouveau guide apparaît automatiquement dans la grille, aucune modification de code n'est nécessaire.

### Format de `data/library.json`

Un tableau d'objets, un par guide :

```json
{
  "id": "mon-guide",
  "title": "Titre du livre",
  "authors": "Auteur(s)",
  "description": "Description courte affichée sur la carte.",
  "chapterCount": 8,
  "accentTheme": "teal-orange",
  "dateAdded": "2026-08-08"
}
```

- `id` : doit correspondre exactement au nom du fichier dans `data/guides/` (sans `.json`) et au paramètre `?id=` de l'URL.
- `accentTheme` : `teal-orange`, `teal-orange-violet`, `teal`, `orange` ou `violet` — contrôle le petit point de couleur sur la carte.
- `chapterCount` : nombre total de chapitres (prérequis inclus), affiché sur la carte.

### Format d'un fichier `data/guides/mon-guide.json`

```json
{
  "id": "mon-guide",
  "title": "Titre du guide<br>sur deux lignes si besoin",
  "eyebrow": "GUIDE DÉTAILLÉ A → Z",
  "description": "Phrase descriptive affichée dans le hero.",
  "howToRead": "Explique comment naviguer dans le guide.",
  "chapters": [
    {
      "number": "00",
      "accent": "prereq",
      "title": "Prérequis — à lire avant tout le reste",
      "subtitle": "Sous-titre du chapitre",
      "open": true,
      "partLabel": "◆ PARTIE I — ... (optionnel, affiche un séparateur avant ce chapitre)",
      "intro": "Texte d'intro du chapitre, optionnel.",
      "concepts": [
        {
          "index": "00.1",
          "title": "Titre du concept",
          "keyFlag": false,
          "explanation": "Texte pédagogique. Peut contenir <code>...</code>, <b>...</b>, <i>...</i>. Deux sauts de ligne créent un nouveau paragraphe.",
          "code": {
            "tag": "PYTHON — IMPORTS DE BASE",
            "content": "import pandas as pd\nimport numpy as np"
          },
          "note": "Remarque complémentaire optionnelle, affichée en italique sous le code."
        }
      ]
    }
  ]
}
```

Notes sur les champs :

- `chapters[].accent` : `"prereq"` (chapitre 00, badge blanc), `"teal"`, `"orange"` (à alterner pour repérer visuellement où on en est) ou `"part2"` (violet, pour une éventuelle partie 2 / section avancée).
- `chapters[].open` : `true` uniquement pour le chapitre 00 en général ; les autres se déplient au clic.
- `chapters[].partLabel` : optionnel, ajoute un séparateur "◆ PARTIE ..." juste avant ce chapitre pour découper un guide long en grandes sections.
- `concepts[].keyFlag` : `false` (pas de badge), `true` (badge générique 🔑) ou une chaîne de texte (ex. `"essentiel partout"`) pour un badge 🔑 personnalisé.
- `concepts[].code` et `concepts[].note` sont optionnels.

Un guide s'ouvre ensuite via `guide.html?id=mon-guide`.

## Contenu de départ

Deux guides sont fournis en exemple, avec leur contenu complet :

- **Practical Statistics for Data Scientists** (Peter Bruce, Andrew Bruce, Peter Gedeck) — 7 chapitres + prérequis.
- **Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow** (Aurélien Géron) — 14 chapitres + prérequis.
