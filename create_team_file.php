<?php
// Set content type to JSON
header('Content-Type: application/json');

// --- Directory Setup ---
// Define the directory where team data CSV files will be stored.
$dataDir = 'data';

// Check if the data directory exists. If not, create it.
// The `0777` permission allows read, write, and execute for everyone.
// The `true` parameter allows the creation of nested directories if needed.
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0777, true);
}

// --- Input Handling ---
// Get the raw POST data from the request body.
$json = file_get_contents('php://input');
// Decode the JSON string into a PHP associative array.
$data = json_decode($json, true);

// Check if the 'teamNumber' key exists and is not empty in the decoded data.
if (!isset($data['teamNumber']) || empty(trim($data['teamNumber']))) {
    // If not, respond with an error and exit the script.
    echo json_encode(['status' => 'error', 'message' => 'Team number is required.']);
    exit;
}

// Sanitize the team number to ensure it's a valid integer.
$teamNumber = filter_var($data['teamNumber'], FILTER_SANITIZE_NUMBER_INT);
$filePath = $dataDir . '/' . $teamNumber . '.csv';

// --- File Creation Logic ---
// Check if a file for this team already exists.
if (file_exists($filePath)) {
    // If it exists, send a success message indicating it was already there.
    echo json_encode(['status' => 'success', 'message' => 'Team file for ' . $teamNumber . ' already exists.']);
} else {
    // If the file does not exist, try to open it in write mode ('w').
    $file = fopen($filePath, 'w');
    if ($file) {
        // Define the header row for the CSV file.
        $header = ['Match', 'Coral', 'Algae', 'EndgameParticipate', 'EndgameSuccess', 'CycleTime', 'Defense'];
        // Write the header row to the CSV file.
        fputcsv($file, $header);
        // Close the file handle.
        fclose($file);
        // Send a success message confirming file creation.
        echo json_encode(['status' => 'success', 'message' => 'Successfully created file for team ' . $teamNumber . '.']);
    } else {
        // If the file could not be opened, send an error message.
        echo json_encode(['status' => 'error', 'message' => 'Failed to create file for team ' . $teamNumber . '. Check server permissions.']);
    }
}
?>