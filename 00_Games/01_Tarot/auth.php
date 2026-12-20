<?php
require 'db.php';
header('Content-Type: application/json');

// Récupère les données envoyées par le JavaScript
$data = json_decode(file_get_contents('php://input'), true);
$username = $data['username'] ?? '';
$password = $data['password'] ?? '';
$action = $data['action'] ?? ''; // 'login' ou 'register'

if (!$username || !$password) {
    echo json_encode(['success' => false, 'message' => 'Identifiants invalides']);
    exit;
}

if ($action === 'register') {
    // Hashage sécurisé du mot de passe
    $hash = password_hash($password, PASSWORD_DEFAULT);
    try {
        $stmt = $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
        $stmt->execute([$username, $hash]);
        $userId = $pdo->lastInsertId();
        
        // Initialiser le score à 0
        $stmtScore = $pdo->prepare("INSERT INTO scores (user_id, best_score) VALUES (?, 0)");
        $stmtScore->execute([$userId]);
        
        echo json_encode(['success' => true, 'username' => $username, 'id' => $userId, 'best_score' => 0]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Ce pseudo est déjà pris']);
    }
} elseif ($action === 'login') {
    $stmt = $pdo->prepare("SELECT u.id, u.password, COALESCE(s.best_score, 0) as best_score FROM users u LEFT JOIN scores s ON u.id = s.user_id WHERE u.username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        echo json_encode(['success' => true, 'username' => $username, 'id' => $user['id'], 'best_score' => $user['best_score']]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Pseudo ou mot de passe incorrect']);
    }
}
?>