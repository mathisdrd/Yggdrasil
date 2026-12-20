# CookBook Web (HTML / CSS / JavaScript / PHP)

Conversion complète du projet Xcode **CookBook** (`SwiftUI` + `SwiftData`) en une application web modulaire avec séparation stricte entre **HTML**, **CSS**, **JavaScript** et **PHP**.

## Architecture des fichiers

```
CookBook-Web/
├── index.html                  # Structure HTML5 (coque, 4 onglets, modales/sheets, alertes)
├── css/
│   └── style.css               # Design iOS / SwiftUI (thème clair/sombre/système, glass tab bar)
├── js/
│   ├── icons.js                # Correspondances SF Symbols → SVG inline (dont les 36 icônes cuisine)
│   ├── api.js                  # Client fetch() vers les endpoints PHP
│   └── app.js                  # Navigation, rendu des vues, formulaires, drag-and-drop, export
├── php/
│   ├── config.php              # Config BDD (SQLite par défaut, MySQL optionnel) et helpers sécurité
│   ├── db.php                  # Connexion PDO, création auto du schéma et seed initial
│   ├── recipes.php             # API CRUD Recettes (GET / POST / PUT / DELETE + upload photo)
│   ├── tags.php                # API Tags (GET / POST / DELETE non-persistants)
│   ├── appliances.php          # API Appareils (GET / POST / PUT / DELETE)
│   ├── search.php              # API Recherche temps réel (titre, description, ingrédients, tags, appareils)
│   └── settings.php            # Export JSON (formatVersion 1), reset recettes/tags, rechargement exemples
├── sql/
│   └── schema_mysql.sql        # Schéma SQL optionnel pour phpMyAdmin / MySQL
├── assets/
│   ├── images/                 # Médias & photos d'exemple extraits de CookBook.zip (optimisés web)
│   └── icons/
│       └── cookbook-icon.svg   # Icône recomposée à partir des 4 calques SVG de CookBook.icon
├── uploads/                    # Photos ajoutées par l'utilisateur (protégé par .htaccess)
└── data/                       # Base SQLite auto-générée au 1er lancement (protégée par .htaccess)
```

## Lancement rapide

### Option 1 — Serveur PHP intégré (zéro configuration)
```bash
cd CookBook-Web
php -S localhost:8000
```
Puis ouvrez `http://localhost:8000` dans votre navigateur. La base SQLite `data/cookbook.sqlite` est créée et initialisée automatiquement.

### Option 2 — MAMP / XAMPP / Apache
1. Copiez le dossier `CookBook-Web/` dans `htdocs/` (ex. `/Applications/MAMP/htdocs/CookBook-Web`).
2. Démarrez Apache et ouvrez `http://localhost:8888/CookBook-Web/` (selon votre port MAMP).
3. *(Optionnel MySQL)* : Importez `sql/schema_mysql.sql` dans phpMyAdmin, puis dans `php/config.php`, passez `DB_DRIVER` à `'mysql'` et vérifiez `MYSQL_PORT` / `MYSQL_USER` / `MYSQL_PASS`.

## Corrections apportées lors du portage depuis Swift
- **Casse d'image `Chocolate_cake`** : `DataContainer.swift` référençait `"Chocolate_Cake"` alors que l'asset se nomme `Chocolate_cake.imageset`. Corrigé vers `assets/images/Chocolate_cake.jpg`.
- **`EditApplianceView`** : dans le code Swift d'origine, la vue ne préchargeait pas l'appareil à modifier et en créait un nouveau au lieu de le mettre à jour (et `"barometer"` était dupliqué). Corrigé dans la version web (`PUT php/appliances.php` et dédoublonnage des 36 icônes).
- **`EditRecipeView` & `RecipeView`** : ajout de la sélection/modification et de l'affichage des équipements (`appliances`), en plus des tags, ingrédients et étapes.
