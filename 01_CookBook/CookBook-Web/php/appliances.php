<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$pdo = getDB();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    switch ($method) {
        case 'GET':
            $rows = $pdo->query(
                'SELECT a.id, a.name, a.thumbnail, COUNT(ra.recipe_id) AS recipe_count
                 FROM appliances a
                 LEFT JOIN recipe_appliances ra ON ra.appliance_id = a.id
                 GROUP BY a.id, a.name, a.thumbnail
                 ORDER BY LOWER(a.name) ASC'
            )->fetchAll();

            $appliances = array_map(static function (array $row): array {
                return [
                    'id'          => (int)$row['id'],
                    'name'        => (string)$row['name'],
                    'thumbnail'   => $row['thumbnail'] !== null ? (string)$row['thumbnail'] : 'xmark.app',
                    'recipeCount' => (int)$row['recipe_count'],
                ];
            }, $rows);
            jsonResponse($appliances);
            break;

        case 'POST':
            $data = getJsonInput();
            $name = trim((string)($data['name'] ?? ''));
            $thumbnail = trim((string)($data['thumbnail'] ?? 'stove'));
            if ($name === '') {
                errorResponse('Le nom de l’appareil est obligatoire.', 400);
            }
            if ($thumbnail === '') {
                $thumbnail = 'xmark.app';
            }

            try {
                $stmt = $pdo->prepare('INSERT INTO appliances (name, thumbnail) VALUES (?, ?)');
                $stmt->execute([$name, $thumbnail]);
                $id = (int)$pdo->lastInsertId();
            } catch (PDOException $e) {
                if (isUniqueConstraintError($e)) {
                    errorResponse('Un appareil portant ce nom existe déjà.', 409);
                }
                throw $e;
            }

            jsonResponse([
                'id'          => $id,
                'name'        => $name,
                'thumbnail'   => $thumbnail,
                'recipeCount' => 0,
            ], 201);
            break;

        case 'PUT':
            $data = getJsonInput();
            $id = (int)($data['id'] ?? $_GET['id'] ?? 0);
            $name = trim((string)($data['name'] ?? ''));
            $thumbnail = trim((string)($data['thumbnail'] ?? 'stove'));

            if ($id <= 0) {
                errorResponse('Identifiant d’appareil manquant.', 400);
            }
            if ($name === '') {
                errorResponse('Le nom de l’appareil est obligatoire.', 400);
            }

            $check = $pdo->prepare('SELECT id FROM appliances WHERE id = ?');
            $check->execute([$id]);
            if ($check->fetchColumn() === false) {
                errorResponse('Appareil introuvable.', 404);
            }

            try {
                $stmt = $pdo->prepare('UPDATE appliances SET name = ?, thumbnail = ? WHERE id = ?');
                $stmt->execute([$name, $thumbnail ?: 'xmark.app', $id]);
            } catch (PDOException $e) {
                if (isUniqueConstraintError($e)) {
                    errorResponse('Un autre appareil portant ce nom existe déjà.', 409);
                }
                throw $e;
            }

            $countStmt = $pdo->prepare('SELECT COUNT(*) FROM recipe_appliances WHERE appliance_id = ?');
            $countStmt->execute([$id]);

            jsonResponse([
                'id'          => $id,
                'name'        => $name,
                'thumbnail'   => $thumbnail ?: 'xmark.app',
                'recipeCount' => (int)$countStmt->fetchColumn(),
            ]);
            break;

        case 'DELETE':
            $id = (int)($_GET['id'] ?? 0);
            if ($id <= 0) {
                errorResponse('Identifiant d’appareil manquant.', 400);
            }
            $check = $pdo->prepare('SELECT id FROM appliances WHERE id = ?');
            $check->execute([$id]);
            if ($check->fetchColumn() === false) {
                errorResponse('Appareil introuvable.', 404);
            }

            $pdo->prepare('DELETE FROM appliances WHERE id = ?')->execute([$id]);
            jsonResponse(['deleted' => true, 'id' => $id]);
            break;

        default:
            errorResponse('Méthode HTTP non autorisée.', 405);
    }
} catch (Throwable $e) {
    errorResponse('Erreur serveur : ' . $e->getMessage(), 500);
}
