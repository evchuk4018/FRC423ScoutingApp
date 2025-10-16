<?php
// Set content type to JSON
header('Content-Type: application/json');

// --- Directory Setup ---
$dataDir = 'data';

// --- Input Handling ---
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Validate that all required fields are present
$requiredFields = ['teamNumber', 'matchNumber', 'coral', 'algae', 'endgameParticipate', 'endgameSuccess', 'cycleTime', 'defense'];
foreach ($requiredFields as $field) {
    if (!isset($data[$field])) {
        echo json_encode(['status' => 'error', 'message' => 'Missing data field: ' . $field]);
        exit;
    }
}

// Sanitize team number
$teamNumber = filter_var($data['teamNumber'], FILTER_SANITIZE_NUMBER_INT);
$filePath = $dataDir . '/' . $teamNumber . '.csv';

// --- File Writing Logic ---
// Check if the target CSV file exists before trying to append data.
if (!file_exists($filePath)) {
    echo json_encode(['status' => 'error', 'message' => 'Team file for ' . $teamNumber . ' does not exist. Please create it first.']);
    exit;
}

// Open the file in append mode ('a') to add data to the end.
$file = fopen($filePath, 'a');

if ($file) {
    // Create an array of the data in the correct order for the CSV row.
    $rowData = [
        $data['matchNumber'],
        $data['coral'],
        $data['algae'],
        $data['endgameParticipate'] ? 'true' : 'false',
        $data['endgameSuccess'] ? 'true' : 'false',
        $data['cycleTime'],
        $data['defense'] ? 'true' : 'false'
    ];

    // Write the data as a new row in the CSV file.
    fputcsv($file, $rowData);
    // Close the file handle.
    fclose($file);
    // Send a success confirmation.
    echo json_encode(['status' => 'success', 'message' => 'Data for match ' . $data['matchNumber'] . ' saved for team ' . $teamNumber . '.']);
} else {
    // Send an error if the file could not be opened.
    echo json_encode(['status' => 'error', 'message' => 'Could not open team file for writing. Check permissions.']);
}
?>