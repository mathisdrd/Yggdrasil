<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/**
 * Retourne la connexion PDO unique et initialise le schéma + les données par défaut si nécessaire.
 */
function getDB(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    if (DB_DRIVER === 'mysql') {
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            MYSQL_HOST,
            MYSQL_PORT,
            MYSQL_DB
        );
        $pdo = new PDO($dsn, MYSQL_USER, MYSQL_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } else {
        $dataDir = dirname(SQLITE_PATH);
        if (!is_dir($dataDir) && !mkdir($dataDir, 0755, true) && !is_dir($dataDir)) {
            errorResponse('Impossible de créer le dossier data/.', 500);
        }
        $pdo = new PDO('sqlite:' . SQLITE_PATH, null, null, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $pdo->exec('PRAGMA foreign_keys = ON;');
    }

    initSchema($pdo);
    seedInitialDataIfNeeded($pdo);

    return $pdo;
}

/**
 * Crée les tables équivalentes aux @Model SwiftData (Recipe, Tag, Appliance).
 */
function initSchema(PDO $pdo): void
{
    if (DB_DRIVER === 'mysql') {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS app_meta (
                meta_key VARCHAR(100) PRIMARY KEY,
                meta_value TEXT NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS recipes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL UNIQUE,
                description TEXT NULL,
                cover_image VARCHAR(500) NULL,
                images_json LONGTEXT NOT NULL,
                ingredients_json LONGTEXT NOT NULL,
                steps_json LONGTEXT NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS tags (
                id VARCHAR(36) PRIMARY KEY,
                name VARCHAR(120) NOT NULL UNIQUE,
                persistent TINYINT(1) NOT NULL DEFAULT 0
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS appliances (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(120) NOT NULL UNIQUE,
                thumbnail VARCHAR(120) NULL DEFAULT 'xmark.app'
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS recipe_tags (
                recipe_id INT NOT NULL,
                tag_id VARCHAR(36) NOT NULL,
                PRIMARY KEY (recipe_id, tag_id),
                CONSTRAINT fk_rt_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
                CONSTRAINT fk_rt_tag FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS recipe_appliances (
                recipe_id INT NOT NULL,
                appliance_id INT NOT NULL,
                PRIMARY KEY (recipe_id, appliance_id),
                CONSTRAINT fk_ra_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
                CONSTRAINT fk_ra_appliance FOREIGN KEY (appliance_id) REFERENCES appliances(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
    } else {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS app_meta (
                meta_key TEXT PRIMARY KEY,
                meta_value TEXT NOT NULL
            );
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS recipes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL UNIQUE,
                description TEXT NULL,
                cover_image TEXT NULL,
                images_json TEXT NOT NULL DEFAULT '[]',
                ingredients_json TEXT NOT NULL DEFAULT '[]',
                steps_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS tags (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL UNIQUE,
                persistent INTEGER NOT NULL DEFAULT 0
            );
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS appliances (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                thumbnail TEXT NULL DEFAULT 'xmark.app'
            );
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS recipe_tags (
                recipe_id INTEGER NOT NULL,
                tag_id TEXT NOT NULL,
                PRIMARY KEY (recipe_id, tag_id),
                FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
                FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
            );
        ");

        $pdo->exec("
            CREATE TABLE IF NOT EXISTS recipe_appliances (
                recipe_id INTEGER NOT NULL,
                appliance_id INTEGER NOT NULL,
                PRIMARY KEY (recipe_id, appliance_id),
                FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
                FOREIGN KEY (appliance_id) REFERENCES appliances(id) ON DELETE CASCADE
            );
        ");
    }
}

/**
 * Équivalent de DataContainer.seedInitialDataIfNeeded() + chargement initial des recettes d'exemple.
 */
function seedInitialDataIfNeeded(PDO $pdo): void
{
    // 1. Tags persistants par défaut
    $tagCount = (int)$pdo->query('SELECT COUNT(*) FROM tags')->fetchColumn();
    if ($tagCount === 0) {
        $stmt = $pdo->prepare('INSERT INTO tags (id, name, persistent) VALUES (?, ?, 1)');
        foreach (['Starter', 'Main', 'Dessert'] as $tagName) {
            $stmt->execute([generateUuidV4(), $tagName]);
        }
    }

    // 2. Appareils de cuisine par défaut
    $applianceCount = (int)$pdo->query('SELECT COUNT(*) FROM appliances')->fetchColumn();
    if ($applianceCount === 0) {
        $stmt = $pdo->prepare('INSERT INTO appliances (name, thumbnail) VALUES (?, ?)');
        $defaults = [
            ['Stovetop', 'cooktop'],
            ['Microwave', 'microwave'],
            ['Oven', 'oven'],
            ['Fryer', 'drop.degreesign'],
            ['Air fryer', 'wind'],
        ];
        foreach ($defaults as [$name, $icon]) {
            $stmt->execute([$name, $icon]);
        }
    }

    // 3. Recettes d'exemple chargées uniquement lors de la toute première initialisation
    $metaStmt = $pdo->prepare('SELECT meta_value FROM app_meta WHERE meta_key = ?');
    $metaStmt->execute(['initial_samples_seeded']);
    if (!$metaStmt->fetchColumn()) {
        $recipeCount = (int)$pdo->query('SELECT COUNT(*) FROM recipes')->fetchColumn();
        if ($recipeCount === 0) {
            seedSampleRecipes($pdo);
        }
        $insMeta = $pdo->prepare('INSERT INTO app_meta (meta_key, meta_value) VALUES (?, ?)');
        $insMeta->execute(['initial_samples_seeded', '1']);
    }
}

/**
 * S'assure que les tags persistants et appareils de base existent avant d'insérer les exemples.
 */
function ensureTagByName(PDO $pdo, string $name, bool $persistent = true): string
{
    $stmt = $pdo->prepare('SELECT id FROM tags WHERE name = ?');
    $stmt->execute([$name]);
    $existing = $stmt->fetchColumn();
    if ($existing) {
        return (string)$existing;
    }
    $id = generateUuidV4();
    $ins = $pdo->prepare('INSERT INTO tags (id, name, persistent) VALUES (?, ?, ?)');
    $ins->execute([$id, $name, $persistent ? 1 : 0]);
    return $id;
}

function ensureApplianceByName(PDO $pdo, string $name, string $thumbnail): int
{
    $stmt = $pdo->prepare('SELECT id FROM appliances WHERE name = ?');
    $stmt->execute([$name]);
    $existing = $stmt->fetchColumn();
    if ($existing !== false) {
        return (int)$existing;
    }
    $ins = $pdo->prepare('INSERT INTO appliances (name, thumbnail) VALUES (?, ?)');
    $ins->execute([$name, $thumbnail]);
    return (int)$pdo->lastInsertId();
}

/**
 * Insère les 5 recettes d'exemple issues de DataContainer.swift (sans écraser les recettes existantes).
 */
function seedSampleRecipes(PDO $pdo): int
{
    $tagIds = [
        'Starter' => ensureTagByName($pdo, 'Starter', true),
        'Main'    => ensureTagByName($pdo, 'Main', true),
        'Dessert' => ensureTagByName($pdo, 'Dessert', true),
    ];

    $applianceIds = [
        'Stovetop'  => ensureApplianceByName($pdo, 'Stovetop', 'cooktop'),
        'Microwave' => ensureApplianceByName($pdo, 'Microwave', 'microwave'),
        'Oven'      => ensureApplianceByName($pdo, 'Oven', 'oven'),
    ];

    $samples = [
        [
            'title' => 'Trofie al Pesto',
            'desc' => 'A traditional Ligurian pasta dish with basil pesto, potatoes, and green beans.',
            'cover_image' => 'assets/images/Trofie_al_pesto.jpg',
            'ingredients' => [
                'Trofie pasta',
                'Fresh basil pesto',
                'Potatoes',
                'Green beans',
                'Salt',
                'Olive oil',
            ],
            'steps' => [
                'Bring a large pot of salted water to a boil.',
                'Add potatoes cut into small cubes and green beans; cook for a few minutes.',
                'Add trofie pasta and cook until al dente.',
                'Drain, reserving a little cooking water.',
                'Mix pasta, vegetables, and pesto with a splash of cooking water.',
                'Serve immediately with a drizzle of olive oil.',
            ],
            'tags' => ['Main'],
            'appliances' => ['Stovetop'],
        ],
        [
            'title' => 'Pasta al Ragù',
            'desc' => 'Classic Italian meat sauce served with pasta, slow-cooked for deep flavor.',
            'cover_image' => 'assets/images/Pasta_al_ragu.jpg',
            'ingredients' => [
                'Pasta (tagliatelle or spaghetti)',
                'Ground beef',
                'Onion',
                'Carrot',
                'Celery',
                'Tomato passata',
                'Olive oil',
                'Salt',
                'Black pepper',
            ],
            'steps' => [
                'Heat olive oil in a pan.',
                'Finely chop onion, carrot, and celery, then sauté until soft.',
                'Add ground beef and cook until browned.',
                'Pour in tomato passata and season with salt and pepper.',
                'Simmer on low heat for at least 45 minutes.',
                'Cook pasta, drain, and mix with the ragù sauce.',
                'Serve hot.',
            ],
            'tags' => ['Main'],
            'appliances' => ['Stovetop'],
        ],
        [
            'title' => 'Spaghetti Carbonara',
            'desc' => 'A creamy Roman pasta made with eggs, cheese, and cured pork—no cream.',
            'cover_image' => null,
            'ingredients' => [
                'Spaghetti',
                'Eggs',
                'Pecorino Romano cheese',
                'Guanciale',
                'Black pepper',
                'Salt',
            ],
            'steps' => [
                'Cook spaghetti in salted boiling water until al dente.',
                'Cut guanciale into strips and cook until crispy.',
                'Beat eggs with grated Pecorino Romano and black pepper.',
                'Drain pasta, reserving some cooking water.',
                'Combine pasta with guanciale off the heat.',
                'Quickly mix in egg and cheese mixture, adding a little cooking water to create a creamy sauce.',
                'Serve immediately with extra cheese and pepper.',
            ],
            'tags' => ['Main'],
            'appliances' => ['Stovetop'],
        ],
        [
            'title' => 'Chocolate Cake',
            'desc' => 'A rich and moist chocolate cake with an intense cocoa flavor, perfect for dessert.',
            'cover_image' => 'assets/images/Chocolate_cake.jpg',
            'ingredients' => [
                '200 g dark chocolate',
                '150 g butter',
                '150 g sugar',
                '4 eggs',
                '80 g flour',
                '1 pinch of salt',
            ],
            'steps' => [
                'Preheat the oven to 180°C (350°F).',
                'Melt the chocolate and butter together.',
                'Whisk the eggs with the sugar until smooth.',
                'Mix in the melted chocolate and butter.',
                'Add the flour and salt, then stir until combined.',
                'Pour the batter into a greased cake tin.',
                'Bake for 25–30 minutes.',
                'Allow to cool before serving.',
            ],
            'tags' => ['Dessert'],
            'appliances' => ['Oven', 'Microwave'],
        ],
        [
            'title' => 'Cherry Tomato Burrata Salad',
            'desc' => 'A fresh salad with sweet cherry tomatoes, creamy burrata, and balsamic vinegar.',
            'cover_image' => null,
            'ingredients' => [
                '250 g cherry tomatoes',
                '1 burrata',
                'Fresh basil leaves',
                'Extra virgin olive oil',
                'Balsamic vinegar',
                'Salt',
                'Black pepper',
            ],
            'steps' => [
                'Wash and halve the cherry tomatoes.',
                'Arrange the tomatoes on a serving plate.',
                'Place the burrata in the center.',
                'Add fresh basil leaves.',
                'Drizzle with olive oil and balsamic vinegar.',
                'Season with salt and black pepper.',
                'Serve immediately.',
            ],
            'tags' => ['Starter'],
            'appliances' => [],
        ],
    ];

    $checkStmt = $pdo->prepare('SELECT id FROM recipes WHERE title = ?');
    $insertRecipe = $pdo->prepare(
        'INSERT INTO recipes (title, description, cover_image, images_json, ingredients_json, steps_json)
         VALUES (?, ?, ?, ?, ?, ?)'
    );
    $insertTag = $pdo->prepare('INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)');
    $insertApp = $pdo->prepare('INSERT INTO recipe_appliances (recipe_id, appliance_id) VALUES (?, ?)');

    $inserted = 0;
    foreach ($samples as $sample) {
        $checkStmt->execute([$sample['title']]);
        if ($checkStmt->fetchColumn() !== false) {
            continue;
        }
        $insertRecipe->execute([
            $sample['title'],
            $sample['desc'],
            $sample['cover_image'],
            '[]',
            json_encode($sample['ingredients'], JSON_UNESCAPED_UNICODE),
            json_encode($sample['steps'], JSON_UNESCAPED_UNICODE),
        ]);
        $recipeId = (int)$pdo->lastInsertId();

        foreach ($sample['tags'] as $tName) {
            $insertTag->execute([$recipeId, $tagIds[$tName]]);
        }
        foreach ($sample['appliances'] as $aName) {
            $insertApp->execute([$recipeId, $applianceIds[$aName]]);
        }
        $inserted++;
    }

    return $inserted;
}

/**
 * Enrichit une ligne SQL `recipes` avec ses tableaux JSON, tags et appareils.
 */
function hydrateRecipe(PDO $pdo, array $row): array
{
    $recipeId = (int)$row['id'];

    $tStmt = $pdo->prepare(
        'SELECT t.id, t.name, t.persistent
         FROM tags t
         INNER JOIN recipe_tags rt ON rt.tag_id = t.id
         WHERE rt.recipe_id = ?
         ORDER BY LOWER(t.name) ASC'
    );
    $tStmt->execute([$recipeId]);
    $tags = array_map(static function (array $t): array {
        return [
            'id'         => (string)$t['id'],
            'name'       => (string)$t['name'],
            'persistent' => (bool)$t['persistent'],
        ];
    }, $tStmt->fetchAll());

    $aStmt = $pdo->prepare(
        'SELECT a.id, a.name, a.thumbnail
         FROM appliances a
         INNER JOIN recipe_appliances ra ON ra.appliance_id = a.id
         WHERE ra.recipe_id = ?
         ORDER BY LOWER(a.name) ASC'
    );
    $aStmt->execute([$recipeId]);
    $appliances = array_map(static function (array $a): array {
        return [
            'id'        => (int)$a['id'],
            'name'      => (string)$a['name'],
            'thumbnail' => $a['thumbnail'] !== null ? (string)$a['thumbnail'] : 'xmark.app',
        ];
    }, $aStmt->fetchAll());

    $images = json_decode((string)($row['images_json'] ?? '[]'), true);
    $ingredients = json_decode((string)($row['ingredients_json'] ?? '[]'), true);
    $steps = json_decode((string)($row['steps_json'] ?? '[]'), true);

    return [
        'id'          => $recipeId,
        'title'       => (string)$row['title'],
        'desc'        => $row['description'] !== null ? (string)$row['description'] : '',
        'coverImage'  => $row['cover_image'] ?: null,
        'images'      => is_array($images) ? array_values($images) : [],
        'ingredients' => is_array($ingredients) ? array_values($ingredients) : [],
        'steps'       => is_array($steps) ? array_values($steps) : [],
        'tags'        => $tags,
        'appliances'  => $appliances,
        'createdAt'   => (string)($row['created_at'] ?? ''),
        'updatedAt'   => (string)($row['updated_at'] ?? ''),
    ];
}
