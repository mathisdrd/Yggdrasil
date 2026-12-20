<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = getDB();
$action = (string)($_GET['action'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($action === 'export' && $method === 'GET') {
        $rows = $pdo->query('SELECT * FROM recipes ORDER BY LOWER(title) ASC')->fetchAll();
        $exportRecipes = [];
        $rootDir = dirname(__DIR__);

        foreach ($rows as $row) {
            $recipe = hydrateRecipe($pdo, $row);
            $coverBase64 = null;

            if (!empty($recipe['coverImage'])) {
                $candidate = realpath($rootDir . '/' . ltrim($recipe['coverImage'], '/'));
                $allowedRoot = realpath($rootDir);
                if ($candidate && $allowedRoot && strpos($candidate, $allowedRoot) === 0 && is_file($candidate)) {
                    $rawBytes = file_get_contents($candidate);
                    if ($rawBytes !== false) {
                        $coverBase64 = base64_encode($rawBytes);
                    }
                }
            }

            // Format identique à SettingsView.swift (formatVersion: 1)
            $exportRecipes[] = [
                'title'          => $recipe['title'],
                'desc'           => $recipe['desc'],
                'coverImageData' => $coverBase64,
                'imagesData'     => $recipe['images'],
                'ingredients'    => $recipe['ingredients'],
                'steps'          => $recipe['steps'],
                'tags'           => array_map(static function (array $t): string {
                    return $t['name'];
                }, $recipe['tags']),
                'appliances'     => array_map(static function (array $a): string {
                    return $a['name'];
                }, $recipe['appliances']),
            ];
        }

        $exportObject = [
            'formatVersion' => 1,
            'exportDate'    => gmdate('Y-m-d\TH:i:s\Z'),
            'recipeCount'   => count($exportRecipes),
            'recipes'       => $exportRecipes,
        ];

        $pretty = json_encode($exportObject, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        if (isset($_GET['download']) && $_GET['download'] === '1') {
            header('Content-Type: text/plain; charset=utf-8');
            header('Content-Disposition: attachment; filename="CookBook-Backup.txt"');
            header('Content-Length: ' . strlen((string)$pretty));
            echo $pretty;
            exit;
        }

        jsonResponse($exportObject);
    }

    if ($action === 'reset_recipes' && $method === 'POST') {
        $covers = $pdo->query('SELECT cover_image FROM recipes WHERE cover_image IS NOT NULL')->fetchAll(PDO::FETCH_COLUMN);
        $pdo->exec('DELETE FROM recipes');
        foreach ($covers as $cover) {
            deleteUploadedImageIfLocal((string)$cover);
        }
        jsonResponse(['reset' => true, 'message' => 'Toutes les recettes ont été supprimées.']);
    }

    if ($action === 'reset_tags' && $method === 'POST') {
        $deleted = $pdo->exec('DELETE FROM tags WHERE persistent = 0');
        jsonResponse([
            'reset'        => true,
            'deletedCount' => (int)$deleted,
            'message'      => 'Les tags personnalisés ont été supprimés (Starter, Main et Dessert conservés).',
        ]);
    }

    if ($action === 'load_samples' && $method === 'POST') {
        $inserted = seedSampleRecipes($pdo);
        jsonResponse([
            'loaded'        => true,
            'insertedCount' => $inserted,
            'message'       => $inserted > 0
                ? $inserted . ' recette(s) d’exemple ajoutée(s).'
                : 'Toutes les recettes d’exemple sont déjà présentes.',
        ]);
    }

    errorResponse('Action inconnue ou méthode non autorisée.', 400);
} catch (Throwable $e) {
    errorResponse('Erreur serveur : ' . $e->getMessage(), 500);
}
