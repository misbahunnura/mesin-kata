<?php
// Koneksi ke database MySQL (lewat phpMyAdmin/cPanel).
// Kredensialnya diisi di db-config.php.
// Tabel 'users' harus sudah di-import duluan dari schema.sql lewat phpMyAdmin
// SEBELUM login/daftar pertama kali dicoba.

$config = require __DIR__ . '/db-config.php';

try {
    $pdo = new PDO(
        "mysql:host={$config['host']};dbname={$config['dbname']};charset=utf8mb4",
        $config['username'],
        $config['password']
    );
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Gagal konek ke database. Cek kredensial di db-config.php.']);
    exit;
}

return $pdo;