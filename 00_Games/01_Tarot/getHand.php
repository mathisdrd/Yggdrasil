<?php

require_once 'db.php'; // Connexion à la base de données

$sql = "
    SELECT cards.id, cards.image_path
    FROM cards
    JOIN users ON cards.current_player_id = users.id
    WHERE users.seat = :seat
";

$stmt = $pdo->prepare($sql);
$stmt->execute(['seat' => 5]);

$cards = $stmt->fetchAll(PDO::FETCH_ASSOC);

header('Content-Type: application/json');
echo json_encode($cards);

?>