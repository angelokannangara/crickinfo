// Global API Configuration
const API_KEY = '7674af86-7a90-471a-a41d-d5f0f3aaf00f'; 
const BASE_URL = 'https://api.cricapi.com/v1';

// Function to get the match ID from the URL
function getMatchId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('matchId');
}

function renderBattingTable(inning) {
    let html = `
        <h4 class="mt-4">${inning.team || 'Team'} - Inning ${inning.inningNumber || ''}</h4>
        <p class="text-muted">Score: ${inning.runs}/${inning.wickets} (${inning.overs} Overs)</p>
        <table class="table table-striped table-sm">
            <thead>
                <tr>
                    <th>Batsman</th>
                    <th>R</th>
                    <th>B</th>
                    <th>4s</th>
                    <th>6s</th>
                    <th>SR</th>
                </tr>
            </thead>
            <tbody>
    `;

    // !!! CRITICAL: Loop through the actual batsmen array provided by your API !!!
    const batsmen = inning.batsmen || []; 
    if (batsmen.length === 0) {
        html += `<tr><td colspan="6">Batting details not available for this inning.</td></tr>`;
    } else {
        batsmen.forEach(p => {
            html += `
                <tr>
                    <td>${p.name || 'N/A'} <small class="text-secondary d-block">${p.dismissal || 'Not Out'}</small></td>
                    <td>${p.r || 0}</td>
                    <td>${p.b || 0}</td>
                    <td>${p['4s'] || 0}</td>
                    <td>${p['6s'] || 0}</td>
                    <td>${p.sr || 0}</td>
                </tr>
            `;
        });
    }

    html += `</tbody></table>`;
    return html;
}

async function fetchScorecard() {
    const matchId = getMatchId();
    const container = document.getElementById('scorecardDetails');
    const titleElement = document.getElementById('matchTitle');
    
    if (!matchId) {
        titleElement.textContent = 'Error: No Match ID Found.';
        container.innerHTML = `<div class="alert alert-danger">Please select a match from the schedule page.</div>`;
        return;
    }

    // CRITICAL: Use the specific Match Scorecard endpoint
    const SCORECARD_URL = `${BASE_URL}/matchScorecard?apikey=${API_KEY}&id=${matchId}`; 

    try {
        const response = await fetch(SCORECARD_URL);
        const data = await response.json();

        if (data.status !== 'success' || !data.data) {
            container.innerHTML = `<div class="alert alert-warning">Scorecard data not found for this match ID.</div>`;
            return;
        }

        const match = data.data;

        titleElement.textContent = match.name || 'Full Match Scorecard';
        document.getElementById('matchSummary').textContent = match.status || 'Match Summary Not Available';

        let scorecardHtml = '';

        // CRITICAL: The API returns innings data in an array/object. We must loop through it.
        const innings = match.innings || []; 

        if (innings.length === 0) {
            scorecardHtml = `<div class="alert alert-info">No innings data available yet.</div>`;
        } else {
            innings.forEach(inning => {
                scorecardHtml += renderBattingTable(inning);
                // **You would add a similar function here: renderBowlingTable(inning)**
            });
        }

        container.innerHTML = scorecardHtml;

    } catch (error) {
        console.error('Error fetching scorecard:', error);
        container.innerHTML = `<div class="alert alert-danger">Error fetching detailed scorecard data.</div>`;
    }
}

document.addEventListener('DOMContentLoaded', fetchScorecard);