<?php
session_start();
header('Content-Type: application/json');

if (!empty($_SESSION['logged_in'])) {
    echo json_encode([
        'loggedIn' => true,
        'username' => $_SESSION['username'],
    ]);
} else {
    echo json_encode(['loggedIn' => false]);
}
