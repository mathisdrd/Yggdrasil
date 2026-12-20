<?php
declare(strict_types=1);

/**
 * Configuration générale de CookBook Web.
 * Par défaut : SQLite (zéro configuration, fonctionne immédiatement avec MAMP, XAMPP ou `php -S`).
 * Pour utiliser MySQL (ex. phpMyAdmin / MAMP), passez DB_DRIVER à 'mysql' et adaptez les constantes ci-dessous.
 */
define('DB_DRIVER', 'sqlite'); // 'sqlite' ou 'mysql'

// SQLite
define('SQLITE_PATH', dirname(__DIR__) . '/data/cookbook.sqlite');

// MySQL (utilisé uniquement si DB_DRIVER === 'mysql')
define('MYSQL_HOST', '127.0.0.1');
define('MYSQL_PORT', 8889); // 8889 par défaut sous MAMP, 3306 sous XAMPP/Linux
define('MYSQL_DB', 'cookbook');
define('MYSQL_USER', 'root');
define('MYSQL_PASS', 'root');

// Uploads d'images
define('UPLOAD_DIR', dirname(__DIR__) . '/uploads');
define('UPLOAD_URL', 'uploads');
define('MAX_UPLOAD_BYTES', 5 * 1024 * 1024); // 5 Mo

/**
 * Envoie une réponse JSON propre et termine le script.
 */
function jsonResponse($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Envoie une réponse d'erreur JSON standardisée.
 */
function errorResponse(string $message, int $status = 400): void
{
    jsonResponse(['error' => $message], $status);
}

/**
 * Décode le corps JSON de la requête.
 */
function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        errorResponse('Corps JSON invalide.', 400);
    }
    return $decoded;
}

/**
 * Génère un identifiant UUID v4 (équivalent de UUID() dans Tag.swift).
 */
function generateUuidV4(): string
{
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

/**
 * Valide et enregistre une image téléversée via $_FILES.
 * Retourne le chemin relatif (ex. 'uploads/abc123.jpg').
 */
function saveUploadedImage(array $file): string
{
    if (!isset($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
        errorResponse('Échec du téléversement de l’image.', 400);
    }
    if (!isset($file['size']) || (int)$file['size'] > MAX_UPLOAD_BYTES) {
        errorResponse('L’image dépasse la taille maximale autorisée (5 Mo).', 400);
    }
    if (!is_uploaded_file($file['tmp_name'])) {
        errorResponse('Fichier téléversé invalide.', 400);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
        'image/gif'  => 'gif',
    ];
    if (!isset($allowed[$mime])) {
        errorResponse('Format d’image non supporté (JPG, PNG, WebP ou GIF uniquement).', 400);
    }

    if (!is_dir(UPLOAD_DIR) && !mkdir(UPLOAD_DIR, 0755, true) && !is_dir(UPLOAD_DIR)) {
        errorResponse('Impossible de créer le dossier uploads/.', 500);
    }

    $filename = bin2hex(random_bytes(12)) . '.' . $allowed[$mime];
    $dest = UPLOAD_DIR . '/' . $filename;
    if (!move_uploaded_file($file['tmp_name'], $dest)) {
        errorResponse('Impossible d’enregistrer l’image sur le serveur.', 500);
    }

    return UPLOAD_URL . '/' . $filename;
}

/**
 * Supprime un fichier image local uniquement s'il se trouve dans uploads/.
 */
function deleteUploadedImageIfLocal(?string $relativePath): void
{
    if (!$relativePath || strpos($relativePath, UPLOAD_URL . '/') !== 0) {
        return;
    }
    $basename = basename($relativePath);
    $fullPath = UPLOAD_DIR . '/' . $basename;
    if (is_file($fullPath)) {
        @unlink($fullPath);
    }
}

/**
 * Vérifie si une erreur PDO correspond à une contrainte d'unicité.
 */
function isUniqueConstraintError(PDOException $e): bool
{
    $code = $e->getCode();
    $msg = $e->getMessage();
    return $code === '23000' || stripos($msg, 'UNIQUE constraint failed') !== false || stripos($msg, 'Duplicate entry') !== false;
}
