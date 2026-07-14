<?php
session_start();
header('Content-Type: application/json');

$env = require __DIR__ . '/env.php';
$apiKey = $env['GROQ_API_KEY'] ?? '';

if (empty($_SESSION['logged_in'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Sesi habis atau belum login. Silakan masuk lagi.']);
    exit;
}

if (!$apiKey) {
    http_response_code(500);
    echo json_encode(['error' => 'API key belum diset di server.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$topic = isset($input['topic']) ? trim($input['topic']) : '';
$catPrompt = isset($input['catPrompt']) ? trim($input['catPrompt']) : '';

if ($topic === '' || $catPrompt === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Topik atau kategori tidak lengkap.']);
    exit;
}

$systemPrompt = "Kamu adalah mesin generator konten kreatif berbahasa Indonesia. "
    . "Tugasmu membuat {$catPrompt}. "
    . "Balas HANYA dengan hasil kontennya saja, tanpa basa-basi, tanpa penjelasan tambahan, tanpa tanda kutip pembuka/penutup.";

$payload = [
    'model' => 'llama-3.3-70b-versatile',
    'max_tokens' => 1000,
    'messages' => [
        ['role' => 'system', 'content' => $systemPrompt],
        ['role' => 'user', 'content' => "Topik: {$topic}"],
    ],
];

$ch = curl_init('https://api.groq.com/openai/v1/chat/completions');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
    ],
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_TIMEOUT => 30,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($curlError) {
    http_response_code(500);
    echo json_encode(['error' => 'Gagal menghubungi API: ' . $curlError]);
    exit;
}

$data = json_decode($response, true);

if ($httpCode !== 200) {
    http_response_code($httpCode ?: 500);
    echo json_encode(['error' => $data['error']['message'] ?? 'Terjadi kesalahan pada API.']);
    exit;
}

$text = $data['choices'][0]['message']['content'] ?? '';
$finalText = trim($text);

// Simpan ke riwayat
$pdo = require __DIR__ . '/db.php';
$stmt = $pdo->prepare('INSERT INTO history (user_id, category, topic, result) VALUES (:user_id, :category, :topic, :result)');
$stmt->execute([
    'user_id'  => $_SESSION['user_id'],
    'category' => $catPrompt,
    'topic'    => $topic,
    'result'   => $finalText,
]);

echo json_encode(['text' => $finalText]);