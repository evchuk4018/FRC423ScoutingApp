<?php
// Set content type to JSON
header('Content-Type: application/json');

$schedulesDir = 'schedules';
$competitions = [];

// Check if the directory exists to avoid errors
if (is_dir($schedulesDir)) {
    // Scan the directory for files
    $files = scandir($schedulesDir);
    foreach ($files as $file) {
        // Check if the file has a .json extension
        if (pathinfo($file, PATHINFO_EXTENSION) == 'json') {
            // Add the filename (without extension) to our list
            $competitions[] = pathinfo($file, PATHINFO_FILENAME);
        }
    }
}

// Encode the list of competitions as JSON and output it
echo json_encode($competitions);
?>