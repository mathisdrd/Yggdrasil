<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $rows = $pdo->query(
                'SELECT t.id, t.name, t.persistent, COUNT(rt.recipe_id) AS recipe_count
                 FROM tags t
                 LEFT JOIN recipe_tags rt ON rt.tag_id = t.id
                 GROUP BY t.id, t.name, t.persistent
                 ORDER BY LOWER(t.name) ASC'
            )->fetchAll();

            $recipeIdsStmt = $pdo->prepare('SELECT recipe_id FROM recipe_tags WHERE tag_id = ?');
            $tags = [];
            foreach ($rows as $row) {
                $recipeIdsStmt->execute([$row['id']]);
                $recipeIds = array_map('intval', $recipeIdsStmt->fetchAll(PDO::FETCH_COLUMN));

                $tags[] = [
                    'id'          => (string)$row['id'],
                    'name'        => (string)$row['name'],
                    'persistent'  => (bool)$row['persistent'],
                    'recipeCount' => (int)$row['recipe_count'],
                    'recipeIds'   => $recipeIds,
                ];
            }
            jsonResponse($tags);
            break;

        case 'POST':
            $data = getJsonInput();
            $name = trim((string)($data['name'] ?? ''));
            if ($name === '') {
                errorResponse('Le nom du tag est obligatoire.', 400);
            }

            $recipeIds = isset($data['recipeIds']) && is_array($data['recipeIds'])
                ? array_values(array_unique(array_map('intval', $data['recipeIds'])))
                : [];

            $id = generateUuidV4();
            $pdo->beginTransaction();
            try {
                $stmt = $pdo->prepare('INSERT INTO tags (id, name, persistent) VALUES (?, ?, 0)');
                $stmt->execute([$id, $name]);

                if (!empty($recipeIds)) {
                    $checkRecipe = $pdo->prepare('SELECT id FROM recipes WHERE id = ?');
                    $link = $pdo->prepare('INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)');
                    foreach ($recipeIds as $rid) {
                        $checkRecipe->execute([$rid]);
                        if ($checkRecipe->fetchColumn() !== false) {
                            $link->execute([$rid, $id]);
                        }
                    }
                }
                $pdo->commit();
            } catch (PDOException $e) {
                $pdo->rollBack();
                if (isUniqueConstraintError($e)) {
                    errorResponse('Un tag portant ce nom existe déjà.', 409);
                }
                throw $e;
            }

            jsonResponse([
                'id'          => $id,
                'name'        => $name,
                'persistent'  => false,
                'recipeCount' => count($recipeIds),
                'recipeIds'   => $recipeIds,
            ], 201);
            break;

        case 'DELETE':
            $id = trim((string)($_GET['id'] ?? ''));
            if ($id === '') {
                errorResponse('Identifiant de tag manquant.', 400);
            }
            $stmt = $pdo->prepare('SELECT id, name, persistent FROM tags WHERE id = ?');
            $stmt->execute([$id]);
            $tag = $stmt->fetch();
            if (!$tag) {
                errorResponse('Tag introuvable.', 404);
            }
            if ((bool)$tag['persistent']) {
                errorResponse('Les tags par défaut (Starter, Main, Dessert) ne peuvent pas être supprimés.', 403);
            }

            $pdo->prepare('DELETE FROM tags WHERE id = ?')->execute([$id]);
            jsonResponse(['deleted' => true, 'id' => $id]);
            break;

        default:
            errorResponse('Méthode HTTP non autorisée.', 405);
    }
} catch (Throwable $e) {
    errorResponse('Erreur serveur : ' . $e->getMessage(), 500);
}
