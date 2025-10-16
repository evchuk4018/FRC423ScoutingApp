// Wait for the DOM to be fully loaded before running any scripts
document.addEventListener('DOMContentLoaded', () => {

    // --- Global Helper Functions ---

    /**
     * Displays a feedback message to the user.
     * @param {string} message - The message to display.
     * @param {string} type - 'success' or 'error'.
     * @param {string} elementId - The ID of the feedback element.
     */
    const showFeedback = (message, type, elementId = 'feedback-message') => {
        const feedbackElement = document.getElementById(elementId);
        if (feedbackElement) {
            feedbackElement.textContent = message;
            feedbackElement.className = `feedback ${type}`;
            // Hide the message after 5 seconds
            setTimeout(() => {
                feedbackElement.className = 'feedback';
                feedbackElement.textContent = '';
            }, 5000);
        }
    };

    // --- Page-Specific Logic ---

    const bodyId = document.body.id;

    // 1. Logic for the Team Entry Page
    if (bodyId === 'team-entry-page') {
        const form = document.getElementById('add-team-form');
        const teamNumberInput = document.getElementById('teamNumber');

        form.addEventListener('submit', async (event) => {
            event.preventDefault(); // Prevent default form submission
            const teamNumber = teamNumberInput.value.trim();
            if (!teamNumber) {
                showFeedback('Please enter a team number.', 'error');
                return;
            }

            try {
                const response = await fetch('create_team_file.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ teamNumber: teamNumber })
                });
                const result = await response.json();
                
                if (result.status === 'success') {
                    showFeedback(result.message, 'success');
                    teamNumberInput.value = ''; // Clear input for next entry
                } else {
                    showFeedback(result.message || 'An unknown error occurred.', 'error');
                }
            } catch (error) {
                showFeedback('Failed to connect to the server.', 'error');
                console.error('Error:', error);
            }
        });
    }

    // 2. Logic for the Match Schedule Page
    if (bodyId === 'schedule-page') {
        const addMatchBtn = document.getElementById('add-match-btn');
        const saveScheduleBtn = document.getElementById('save-schedule-btn');
        const matchesContainer = document.getElementById('matches-container');
        const competitionNameInput = document.getElementById('competitionName');
        let matchCounter = 0;

        const addMatch = () => {
            matchCounter++;
            const matchHTML = `
                <div class="match" data-match-id="${matchCounter}">
                    <h4>Match ${matchCounter}</h4>
                    <div class="match-grid">
                        <div class="alliance-inputs">
                            <h5 class="red">Red Alliance</h5>
                            <input type="number" placeholder="Team 1" class="red-team">
                            <input type="number" placeholder="Team 2" class="red-team">
                            <input type="number" placeholder="Team 3" class="red-team">
                        </div>
                        <div class="alliance-inputs">
                            <h5 class="blue">Blue Alliance</h5>
                            <input type="number" placeholder="Team 1" class="blue-team">
                            <input type="number" placeholder="Team 2" class="blue-team">
                            <input type="number" placeholder="Team 3" class="blue-team">
                        </div>
                    </div>
                </div>
            `;
            matchesContainer.insertAdjacentHTML('beforeend', matchHTML);
        };

        addMatchBtn.addEventListener('click', addMatch);
        // Add one match by default
        addMatch(); 

        saveScheduleBtn.addEventListener('click', async () => {
            const competitionName = competitionNameInput.value.trim();
            if (!competitionName) {
                showFeedback('Please enter a competition name.', 'error');
                return;
            }

            const schedule = {
                competitionName: competitionName,
                matches: []
            };

            const matchElements = document.querySelectorAll('.match');
            let allFieldsValid = true;

            matchElements.forEach(matchEl => {
                const redTeams = Array.from(matchEl.querySelectorAll('.red-team')).map(input => input.value);
                const blueTeams = Array.from(matchEl.querySelectorAll('.blue-team')).map(input => input.value);

                if (redTeams.some(t => !t) || blueTeams.some(t => !t)) {
                    allFieldsValid = false;
                }

                schedule.matches.push({
                    matchNumber: matchEl.dataset.matchId,
                    red: redTeams,
                    blue: blueTeams
                });
            });

            if (!allFieldsValid) {
                showFeedback('Please fill in all team numbers for all matches.', 'error');
                return;
            }

            try {
                const response = await fetch('save_schedule.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(schedule)
                });
                const result = await response.json();
                showFeedback(result.message, result.status);
            } catch (error) {
                showFeedback('Failed to connect to the server.', 'error');
            }
        });
    }

    // 3. Logic for the Dashboard Page
    if (bodyId === 'dashboard-page') {
        const competitionSelect = document.getElementById('competition-select');
        const matchSelectContainer = document.getElementById('match-select-container');
        const matchSelect = document.getElementById('match-select');
        const teamsDisplay = document.getElementById('teams-display');
        const redAllianceDisplay = document.getElementById('red-alliance-display');
        const blueAllianceDisplay = document.getElementById('blue-alliance-display');
        const scoutingButtonsContainer = document.getElementById('scouting-buttons-container');
        
        // Modal elements
        const modal = document.getElementById('scouting-modal');
        const closeModalBtn = document.querySelector('.close-modal');
        const scoutingForm = document.getElementById('scouting-form');
        const modalTitle = document.getElementById('modal-title');
        const scoutTeamNumberInput = document.getElementById('scout-team-number');
        const scoutMatchNumberInput = document.getElementById('scout-match-number');
        
        let currentScheduleData = null;

        // --- Data Loading Functions ---
        const loadCompetitions = async () => {
            try {
                const response = await fetch('get_competitions.php');
                const competitions = await response.json();
                competitionSelect.innerHTML = '<option value="">-- Select a Competition --</option>';
                competitions.forEach(comp => {
                    const option = document.createElement('option');
                    option.value = comp;
                    option.textContent = comp.replace(/_/g, ' '); // Make filename more readable
                    competitionSelect.appendChild(option);
                });
            } catch (error) {
                showFeedback('Could not load competitions.', 'error');
            }
        };

        const loadSchedule = async (competitionName) => {
            if (!competitionName) {
                matchSelectContainer.style.display = 'none';
                teamsDisplay.style.display = 'none';
                return;
            }
            try {
                const response = await fetch(`get_schedule.php?competition=${competitionName}`);
                currentScheduleData = await response.json();
                
                matchSelect.innerHTML = '<option value="">-- Select a Match --</option>';
                currentScheduleData.matches.forEach((match, index) => {
                    const option = document.createElement('option');
                    option.value = index;
                    option.textContent = `Match ${match.matchNumber}`;
                    matchSelect.appendChild(option);
                });
                matchSelectContainer.style.display = 'block';
            } catch (error) {
                showFeedback('Could not load schedule for this competition.', 'error');
            }
        };

        // --- UI Update Functions ---
        const displayMatchTeams = (matchIndex) => {
            if (matchIndex === '' || !currentScheduleData) {
                teamsDisplay.style.display = 'none';
                return;
            }
            const match = currentScheduleData.matches[matchIndex];
            redAllianceDisplay.innerHTML = `<strong>Red:</strong> ${match.red.join(', ')}`;
            blueAllianceDisplay.innerHTML = `<strong>Blue:</strong> ${match.blue.join(', ')}`;

            scoutingButtonsContainer.innerHTML = ''; // Clear old buttons
            
            const createButton = (teamNumber, alliance) => {
                const button = document.createElement('button');
                button.textContent = `Scout Team ${teamNumber}`;
                button.dataset.team = teamNumber;
                button.dataset.match = match.matchNumber;
                button.className = alliance;
                button.addEventListener('click', openScoutingModal);
                scoutingButtonsContainer.appendChild(button);
            };

            match.red.forEach(team => createButton(team, 'red'));
            match.blue.forEach(team => createButton(team, 'blue'));

            teamsDisplay.style.display = 'block';
        };

        // --- Modal Functions ---
        const openScoutingModal = (event) => {
            const button = event.target;
            const teamNumber = button.dataset.team;
            const matchNumber = button.dataset.match;

            modalTitle.textContent = `Scouting Team ${teamNumber} in Match ${matchNumber}`;
            scoutTeamNumberInput.value = teamNumber;
            scoutMatchNumberInput.value = matchNumber;
            
            scoutingForm.reset(); // Reset form fields for new entry
            modal.style.display = 'flex';
        };
        
        const closeScoutingModal = () => {
            modal.style.display = 'none';
        };
        
        const handleScoutingSubmit = async (event) => {
            event.preventDefault();
            const data = {
                teamNumber: scoutTeamNumberInput.value,
                matchNumber: scoutMatchNumberInput.value,
                coral: document.getElementById('coral-scored').value,
                algae: document.getElementById('algae-scored').value,
                cycleTime: document.getElementById('cycle-time').value,
                endgameParticipate: document.getElementById('participated-endgame').checked,
                endgameSuccess: document.getElementById('successful-endgame').checked,
                defense: document.getElementById('played-defense').checked,
            };

            try {
                const response = await fetch('save_scouting_data.php', {
                   method: 'POST',
                   headers: {'Content-Type': 'application/json'},
                   body: JSON.stringify(data)
                });
                const result = await response.json();
                showFeedback(result.message, result.status);
                if (result.status === 'success') {
                    closeScoutingModal();
                }
            } catch (error) {
                showFeedback('Failed to save data. Check server connection.', 'error');
            }
        };

        // --- Event Listeners ---
        competitionSelect.addEventListener('change', () => loadSchedule(competitionSelect.value));
        matchSelect.addEventListener('change', () => displayMatchTeams(matchSelect.value));
        closeModalBtn.addEventListener('click', closeScoutingModal);
        scoutingForm.addEventListener('submit', handleScoutingSubmit);
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeScoutingModal();
            }
        });

        // --- Initial Load ---
        loadCompetitions();
    }
});