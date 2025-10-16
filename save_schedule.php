<?php
// Set content type to JSON
header('Content-Type: application/json');

// --- Directory Setup ---
$schedulesDir = 'schedules';
if (!is_dir($schedulesDir)) {
    mkdir($schedulesDir, 0777, true);
}

// --- Input Handling ---
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Basic validation
if (!isset($data['competitionName']) || empty(trim($data['competitionName'])) || !isset($data['matches'])) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid data. Competition name and matches are required.']);
    exit;
}

// Sanitize the competition name to create a safe filename
// Remove illegal characters and replace spaces with underscores.
$competitionName = preg_replace('/[^A-Za-z0-9_\-]/', '_', $data['competitionName']);
$filePath = $schedulesDir . '/' . $competitionName . '.json';

// --- File Saving Logic ---
// Save the original JSON string to the new file.
// `file_put_contents` is a convenient way to write a string to a file.
if (file_put_contents($filePath, $json) !== false) {
    echo json_encode(['status' => 'success', 'message' => 'Schedule "' . htmlspecialchars($data['competitionName']) . '" saved successfully.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to save schedule. Check server permissions.']);
}
?>