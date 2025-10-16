<?php
// Set content type to JSON
header('Content-Type: application/json');

$schedulesDir = 'schedules';
$competitionName = '';

// Check if 'competition' parameter is set in the GET request
if (isset($_GET['competition'])) {
    // Sanitize the input to ensure it's a safe filename component
    $competitionName = basename($_GET['competition']);
} else {
    // If not set, return an empty JSON object and exit
    echo json_encode([]);
    exit;
}

$filePath = $schedulesDir . '/' . $competitionName . '.json';

// Check if the requested schedule file exists
if (file_exists($filePath)) {
    // Read the file content and output it directly
    // The content is already in JSON format.
    readfile($filePath);
} else {
    // If file not found, return an error message
    echo json_encode(['error' => 'Competition schedule not found.']);
}
?>