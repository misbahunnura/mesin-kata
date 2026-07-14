<?php
session_start();
header('Content-Type: application/json');

if (empty($_SESSION['logged_in'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Belum login.']);
    exit;
}

$pdo = require __DIR__ . '/db.php';

$stmt = $pdo->prepare('SELECT id, category, topic, result, created_at FROM history WHERE user_id = :user_id ORDER BY created_at DESC');
$stmt->execute(['user_id' => $_SESSION['user_id']]);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['history' => $rows]);