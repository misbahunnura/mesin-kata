<?php
session_start();
header('Content-Type: application/json');

$pdo = require __DIR__ . '/db.php';

$input = json_decode(file_get_contents('php://input'), true);

$username = isset($input['username']) ? trim($input['username']) : '';
$password = isset($input['password']) ? (string) $input['password'] : '';

if ($username === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Username dan password wajib diisi.']);
    exit;
}

$stmt = $pdo->prepare('SELECT * FROM users WHERE username = :username');
$stmt->execute(['username' => $username]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Username atau password salah.']);
    exit;
}

// Regenerasi session ID biar aman dari session fixation.
session_regenerate_id(true);
$_SESSION['logged_in'] = true;
$_SESSION['user_id'] = $user['id']; 
$_SESSION['username'] = $user['username'];
$_SESSION['login_time'] = time();

echo json_encode(['ok' => true]);
