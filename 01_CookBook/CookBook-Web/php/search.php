<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = getDB();
$query = trim((string)($_GET['q'] ?? ''));

try {
    if ($query === '') {
        jsonResponse([
            'query'   => '',
            'recipes' => [],
            'tags'    => [],
        ]);
    }

    $needle = mb_strtolower($query, 'UTF-8');

    $allRecipesRows = $pdo->query('SELECT * FROM recipes ORDER BY LOWER(title) ASC')->fetchAll();
    $matchedRecipes = [];

    foreach ($allRecipesRows as $row) {
        $recipe = hydrateRecipe($pdo, $row);
        $inTitle = mb_stripos($recipe['title'], $needle, 0, 'UTF-8') !== false;
        $inDesc = mb_stripos($recipe['desc'], $needle, 0, 'UTF-8') !== false;
        $inIngredients = false;
        foreach ($recipe['ingredients'] as $ing) {
            if (mb_stripos($ing, $needle, 0, 'UTF-8') !== false) {
                $inIngredients = true;
                break;
            }
        }
        $inTags = false;
        foreach ($recipe['tags'] as $tag) {
            if (mb_stripos($tag['name'], $needle, 0, 'UTF-8') !== false) {
                $inTags = true;
                break;
            }
        }
        $inAppliances = false;
        foreach ($recipe['appliances'] as $app) {
            if (mb_stripos($app['name'], $needle, 0, 'UTF-8') !== false) {
                $inAppliances = true;
                break;
            }
        }

        if ($inTitle || $inDesc || $inIngredients || $inTags || $inAppliances) {
            $matchedRecipes[] = $recipe;
        }
    }

    $allTags = $pdo->query(
        'SELECT t.id, t.name, t.persistent, COUNT(rt.recipe_id) AS recipe_count
         FROM tags t
         LEFT JOIN recipe_tags rt ON rt.tag_id = t.id
         GROUP BY t.id, t.name, t.persistent
         ORDER BY LOWER(t.name) ASC'
    )->fetchAll();

    $matchedTags = [];
    foreach ($allTags as $tag) {
        if (mb_stripos((string)$tag['name'], $needle, 0, 'UTF-8') !== false) {
            $matchedTags[] = [
                'id'          => (string)$tag['id'],
                'name'        => (string)$tag['name'],
                'persistent'  => (bool)$tag['persistent'],
                'recipeCount' => (int)$tag['recipe_count'],
            ];
        }
    }

    jsonResponse([
        'query'   => $query,
        'recipes' => $matchedRecipes,
        'tags'    => $matchedTags,
    ]);
} catch (Throwable $e) {
    errorResponse('Erreur serveur : ' . $e->getMessage(), 500);
}
