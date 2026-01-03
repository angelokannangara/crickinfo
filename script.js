document.addEventListener('DOMContentLoaded', () => {
    const scoreContainer = document.getElementById('score-container');
    
    // 1. CRITICAL: Use the Current Matches API Endpoint
    const API_ENDPOINT = 'https://api.cricapi.com/v1/currentMatches';
    
    // 2. Your API Key (from the 'Players Search' screen)
    const API_KEY = '7674af86-7a90-471a-a41d-d5f0f3aaf00f';      

    // Construct the full URL for the API call
    const API_URL = `${API_ENDPOINT}?apikey=${API_KEY}`;
    
    const REFRESH_INTERVAL = 10000; // Refresh every 10 seconds

    async function fetchLiveScore() {
        // Show loading state while fetching
        scoreContainer.innerHTML = `
            <div class="loading-message">
                Fetching latest score...
                <div class="loader"></div>
            </div>
        `;

        try {
            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            
            // --- CRITICAL DATA PARSING SECTION ---
            
            // The Cricket Data API usually wraps results in a 'data' array.
            // We'll focus on the first match in that array.
            const matches = data.data;

            if (!matches || matches.length === 0) {
                 scoreContainer.innerHTML = `
                    <div class="match-status">
                        ✅ API Connected, but no Live Matches are currently scheduled.
                    </div>
                    <div class="match-info">
                        Try again when a match is active!
                    </div>
                `;
                return;
            }

            // Get the first available match
            const liveMatch = matches[0];

            // Extract core details
            const matchName = liveMatch.name || 'Unknown Match';
            const matchStatus = liveMatch.status || 'Data Not Available';
            
            // Match score is typically in a separate array called 'score'
            const scoreDetails = liveMatch.score || []; 
            
            let team1Name = liveMatch['teamInfo'][0]['name'] || 'Team A';
            let team2Name = liveMatch['teamInfo'][1]['name'] || 'Team B';
            let team1Score = "Yet to bat";
            let team2Score = "Yet to bat";

            // Loop through the score array to find the latest scores
            scoreDetails.forEach(s => {
                if (s.inning === 1 && s.r) { // Assuming 'r' is runs for team 1's first inning
                    team1Score = `${s.r}/${s.w} (${s.o} Overs)`;
                } else if (s.inning === 2 && s.r) { // Assuming 'r' is runs for team 2's first inning
                    team2Score = `${s.r}/${s.w} (${s.o} Overs)`;
                }
                // NOTE: For 4-inning Test matches, this logic is more complex.
            });


            // Build the HTML for the score display
            scoreContainer.innerHTML = `
                <div class="match-info">${matchName}</div>
                
                <div class="team-score">
                    <span class="team-name">${team1Name}</span>
                    <span class="score-details">${team1Score}</span>
                </div>
                
                <div class="team-score">
                    <span class="team-name">${team2Name}</span>
                    <span class="score-details">${team2Score}</span>
                </div>
                
                <div class="match-status">${matchStatus}</div>
            `;
            // ------------------------------------

        } catch (error) {
            console.error('Error fetching cricket score:', error);
            // Display a clear error message if the fetch fails
            scoreContainer.innerHTML = `
                <div class="error-message">
                    <h3>❌ Connection Error</h3>
                    <p>Could not fetch data. Check your API key, internet connection, and the browser console for details.</p>
                </div>
            `;
        }
    }

    // 1. Fetch the score immediately on page load
    fetchLiveScore();

    // 2. Set up the interval to auto-refresh the score
    setInterval(fetchLiveScore, REFRESH_INTERVAL);
});