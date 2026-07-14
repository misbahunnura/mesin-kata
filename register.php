<?php
session_start();
header('Content-Type: application/json');

$pdo = require __DIR__ . '/db.php';

$input = json_decode(file_get_contents('php://input'), true);

$username = isset($input['username']) ? trim($input['username']) : '';
$password = isset($input['password']) ? (string) $input['password'] : '';
$confirm  = isset($input['confirm']) ? (string) $input['confirm'] : '';

if ($username === '' || $password === '' || $confirm === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Semua kolom wajib diisi.']);
    exit;
}

if (!preg_match('/^[a-zA-Z0-9_.]{3,32}$/', $username)) {
    http_response_code(400);
    echo json_encode(['error' => 'Username 3-32 karakter, cuma boleh huruf, angka, titik, atau underscore.']);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(['error' => 'Password minimal 8 karakter.']);
    exit;
}

if ($password !== $confirm) {
    http_response_code(400);
    echo json_encode(['error' => 'Konfirmasi password gak cocok.']);
    exit;
}

$stmt = $pdo->prepare('SELECT id FROM users WHERE username = :username');
$stmt->execute(['username' => $username]);
if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(['error' => 'Username sudah dipakai, coba nama lain.']);
    exit;
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare('INSERT INTO users (username, password_hash, created_at) VALUES (:username, :hash, :created_at)');
$stmt->execute([
    'username'   => $username,
    'hash'       => $hash,
    'created_at' => date('c'),
]);
$userId = $pdo->lastInsertId();  
// Langsung login begitu selesai daftar.
session_regenerate_id(true);
$_SESSION['logged_in'] = true;
$_SESSION['user_id'] = $userId;  
$_SESSION['username'] = $username;
$_SESSION['login_time'] = time();

echo json_encode(['ok' => true]);
