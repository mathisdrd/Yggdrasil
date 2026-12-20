<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Support du téléversement multipart pour la mise à jour via POST (_method=PUT ou action=update)
if ($method === 'POST' && (($_POST['_method'] ?? '') === 'PUT' || ($_GET['action'] ?? '') === 'update')) {
    $method = 'PUT';
}

try {
    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                $stmt = $pdo->prepare('SELECT * FROM recipes WHERE id = ?');
                $stmt->execute([(int)$_GET['id']]);
                $row = $stmt->fetch();
                if (!$row) {
                    errorResponse('Recette introuvable.', 404);
                }
                jsonResponse(hydrateRecipe($pdo, $row));
            }

            $rows = $pdo->query('SELECT * FROM recipes ORDER BY LOWER(title) ASC')->fetchAll();
            $recipes = array_map(static function (array $row) use ($pdo): array {
                return hydrateRecipe($pdo, $row);
            }, $rows);
            jsonResponse($recipes);
            break;

        case 'POST':
            $payload = parseRecipePayload();
            $title = trim($payload['title']);
            if ($title === '') {
                errorResponse('Le titre de la recette est obligatoire.', 400);
            }

            $coverImage = null;
            if (isset($_FILES['coverImage']) && $_FILES['coverImage']['error'] !== UPLOAD_ERR_NO_FILE) {
                $coverImage = saveUploadedImage($_FILES['coverImage']);
            }

            $pdo->beginTransaction();
            try {
                $stmt = $pdo->prepare(
                    'INSERT INTO recipes (title, description, cover_image, images_json, ingredients_json, steps_json)
                     VALUES (?, ?, ?, ?, ?, ?)'
                );
                $stmt->execute([
                    $title,
                    $payload['desc'],
                    $coverImage,
                    '[]',
                    json_encode($payload['ingredients'], JSON_UNESCAPED_UNICODE),
                    json_encode($payload['steps'], JSON_UNESCAPED_UNICODE),
                ]);
                $recipeId = (int)$pdo->lastInsertId();

                syncRecipeRelations($pdo, $recipeId, $payload['tagIds'], $payload['applianceIds']);
                $pdo->commit();
            } catch (PDOException $e) {
                $pdo->rollBack();
                deleteUploadedImageIfLocal($coverImage);
                if (isUniqueConstraintError($e)) {
                    errorResponse('Une recette portant ce titre existe déjà.', 409);
                }
                throw $e;
            }

            $stmt = $pdo->prepare('SELECT * FROM recipes WHERE id = ?');
            $stmt->execute([$recipeId]);
            jsonResponse(hydrateRecipe($pdo, $stmt->fetch()), 201);
            break;

        case 'PUT':
            $payload = parseRecipePayload();
            $id = (int)($payload['id'] ?? $_GET['id'] ?? $_POST['id'] ?? 0);
            if ($id <= 0) {
                errorResponse('Identifiant de recette manquant.', 400);
            }

            $existingStmt = $pdo->prepare('SELECT * FROM recipes WHERE id = ?');
            $existingStmt->execute([$id]);
            $existing = $existingStmt->fetch();
            if (!$existing) {
                errorResponse('Recette introuvable.', 404);
            }

            $title = trim($payload['title']);
            if ($title === '') {
                errorResponse('Le titre de la recette est obligatoire.', 400);
            }

            $newCover = $existing['cover_image'];
            $oldCoverToDelete = null;

            if ($payload['removeCover']) {
                $oldCoverToDelete = $existing['cover_image'];
                $newCover = null;
            }
            if (isset($_FILES['coverImage']) && $_FILES['coverImage']['error'] !== UPLOAD_ERR_NO_FILE) {
                $uploaded = saveUploadedImage($_FILES['coverImage']);
                $oldCoverToDelete = $existing['cover_image'];
                $newCover = $uploaded;
            }

            $pdo->beginTransaction();
            try {
                $updatedAtSql = DB_DRIVER === 'mysql' ? 'CURRENT_TIMESTAMP' : "datetime('now')";
                $stmt = $pdo->prepare(
                    "UPDATE recipes
                     SET title = ?, description = ?, cover_image = ?, ingredients_json = ?, steps_json = ?, updated_at = {$updatedAtSql}
                     WHERE id = ?"
                );
                $stmt->execute([
                    $title,
                    $payload['desc'],
                    $newCover,
                    json_encode($payload['ingredients'], JSON_UNESCAPED_UNICODE),
                    json_encode($payload['steps'], JSON_UNESCAPED_UNICODE),
                    $id,
                ]);

                syncRecipeRelations($pdo, $id, $payload['tagIds'], $payload['applianceIds']);
                $pdo->commit();
            } catch (PDOException $e) {
                $pdo->rollBack();
                if ($newCover !== $existing['cover_image']) {
                    deleteUploadedImageIfLocal($newCover);
                }
                if (isUniqueConstraintError($e)) {
                    errorResponse('Une autre recette portant ce titre existe déjà.', 409);
                }
                throw $e;
            }

            if ($oldCoverToDelete && $oldCoverToDelete !== $newCover) {
                deleteUploadedImageIfLocal($oldCoverToDelete);
            }

            $stmt = $pdo->prepare('SELECT * FROM recipes WHERE id = ?');
            $stmt->execute([$id]);
            jsonResponse(hydrateRecipe($pdo, $stmt->fetch()));
            break;

        case 'DELETE':
            $id = (int)($_GET['id'] ?? 0);
            if ($id <= 0) {
                errorResponse('Identifiant de recette manquant.', 400);
            }
            $stmt = $pdo->prepare('SELECT cover_image FROM recipes WHERE id = ?');
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row) {
                errorResponse('Recette introuvable.', 404);
            }

            $del = $pdo->prepare('DELETE FROM recipes WHERE id = ?');
            $del->execute([$id]);
            deleteUploadedImageIfLocal($row['cover_image']);

            jsonResponse(['deleted' => true, 'id' => $id]);
            break;

        default:
            errorResponse('Méthode HTTP non autorisée.', 405);
    }
} catch (Throwable $e) {
    errorResponse('Erreur serveur : ' . $e->getMessage(), 500);
}

/**
 * Normalise les données entrantes depuis multipart/form-data ou JSON.
 */
function parseRecipePayload(): array
{
    $isMultipart = !empty($_POST) || !empty($_FILES);
    $data = $isMultipart ? $_POST : getJsonInput();

    $decodeList = static function ($value): array {
        if (is_array($value)) {
            $arr = $value;
        } elseif (is_string($value) && trim($value) !== '') {
            $decoded = json_decode($value, true);
            $arr = is_array($decoded) ? $decoded : [];
        } else {
            $arr = [];
        }
        return array_values(array_filter(array_map('trim', array_map('strval', $arr)), static function (string $item): bool {
            return $item !== '';
        }));
    };

    $decodeRawList = static function ($value): array {
        if (is_array($value)) {
            return array_values($value);
        }
        if (is_string($value) && trim($value) !== '') {
            $decoded = json_decode($value, true);
            return is_array($decoded) ? array_values($decoded) : [];
        }
        return [];
    };

    $removeCoverRaw = $data['removeCover'] ?? false;
    $removeCover = $removeCoverRaw === true || $removeCoverRaw === '1' || $removeCoverRaw === 'true';

    return [
        'id'           => isset($data['id']) ? (int)$data['id'] : null,
        'title'        => (string)($data['title'] ?? ''),
        'desc'         => trim((string)($data['desc'] ?? '')),
        'ingredients'  => $decodeList($data['ingredients'] ?? []),
        'steps'        => $decodeList($data['steps'] ?? []),
        'tagIds'       => array_values(array_unique(array_map('strval', $decodeRawList($data['tagIds'] ?? [])))),
        'applianceIds' => array_values(array_unique(array_map('intval', $decodeRawList($data['applianceIds'] ?? [])))),
        'removeCover'  => $removeCover,
    ];
}

/**
 * Met à jour les liaisons N-N entre une recette, ses tags et ses appareils.
 */
function syncRecipeRelations(PDO $pdo, int $recipeId, array $tagIds, array $applianceIds): void
{
    $pdo->prepare('DELETE FROM recipe_tags WHERE recipe_id = ?')->execute([$recipeId]);
    if (!empty($tagIds)) {
        $checkTag = $pdo->prepare('SELECT id FROM tags WHERE id = ?');
        $insTag = $pdo->prepare('INSERT INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)');
        foreach ($tagIds as $tagId) {
            $checkTag->execute([$tagId]);
            if ($checkTag->fetchColumn() !== false) {
                $insTag->execute([$recipeId, $tagId]);
            }
        }
    }

    $pdo->prepare('DELETE FROM recipe_appliances WHERE recipe_id = ?')->execute([$recipeId]);
    if (!empty($applianceIds)) {
        $checkApp = $pdo->prepare('SELECT id FROM appliances WHERE id = ?');
        $insApp = $pdo->prepare('INSERT INTO recipe_appliances (recipe_id, appliance_id) VALUES (?, ?)');
        foreach ($applianceIds as $appId) {
            if ($appId <= 0) {
                continue;
            }
            $checkApp->execute([$appId]);
            if ($checkApp->fetchColumn() !== false) {
                $insApp->execute([$recipeId, $appId]);
            }
        }
    }
}
