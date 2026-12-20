<?php
$host = 'localhost';
$dbname = 'yggdrasil_tarot';
$user = 'root'; // Utilisateur par défaut en local
$pass = 'root';     // Mot de passe souvent vide (WAMP/XAMPP) ou 'root' (MAMP)

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    die("Erreur de connexion : " . $e->getMessage());
}
?>