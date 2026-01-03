// Global API Configuration
const API_KEY = '7674af86-7a90-471a-a41d-d5f0f3aaf00f'; 
const BASE_URL = 'https://api.cricapi.com/v1';
const LIVE_MATCHES_URL = `${BASE_URL}/currentMatches?apikey=${API_KEY}`;
const REFRESH_INTERVAL = 15000; // 15 seconds

function renderMatchCard(match) {
    // Determine status and style
    const statusText = match.status || 'Toss yet to happen';
    const headerClass = statusText.toLowerCase().includes('live') ? 'card-header-live' : 'bg-secondary text-white';

    // Extract Score Info (simplistic approach for display)
    let scoreDisplay = 'Score yet to be updated';
    if (match.score && match.score.length > 0) {
        scoreDisplay = match.score.map(s => {
            return `${s.r}/${s.w} (${s.o} Ov)`;
        }).join(' | ');
    }

    return `
        <div class="col-lg-6 col-md-12 mb-4">
            <div class="card">
                <div class="card-header ${headerClass}">
                    ${match.name || 'Match Title'} 
                    <span class="badge bg-light text-dark float-end">${match.matchType || 'T20'}</span>
                </div>
                <div class="card-body">
                    <h5 class="card-title text-primary">${match.teams.join(' vs ')}</h5>
                    <p class="live-score-details">${scoreDisplay}</p>
                    <p class="status-text">${statusText}</p>
                    <a href="scorecard.html?matchId=${match.id}" class="btn btn-sm btn-outline-success">Full Scorecard</a>
                </div>
            </div>
        </div>
    `;
}

async function fetchLiveScores(searchQuery = '') {
    const container = document.getElementById('liveMatchesContainer');
    container.innerHTML = `
        <div class="loader-placeholder text-center">
            <div class="loader"></div>
            <p>Fetching latest data...</p>
        </div>
    `;

    try {
        let url = LIVE_MATCHES_URL;
        if (searchQuery) {
            // NOTE: The currentMatches endpoint might not support 'search'.
            // This is a conceptual addition, relying on the API documentation
            // which shows a 'search' parameter in other endpoints.
            url = `${BASE_URL}/matches?apikey=${API_KEY}&search=${encodeURIComponent(searchQuery)}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();

        if (data.status !== 'success' || !data.data || data.data.length === 0) {
            container.innerHTML = `
                <div class="alert alert-warning">
                    ${searchQuery ? `No matches found for "${searchQuery}".` : 'No live matches currently available.'}
                </div>
            `;
            return;
        }

        container.innerHTML = data.data
            .map(renderMatchCard)
            .join('');

    } catch (error) {
        console.error('Error fetching live scores:', error);
        container.innerHTML = `
            <div class="alert alert-danger">
                <strong>Connection Error:</strong> Could not connect to the Cricket Data API. Please check your key or plan.
            </div>
        `;
    }
}

function searchMatches() {
    const query = document.getElementById('matchSearchInput').value;
    fetchLiveScores(query);
}

// Initial fetch and set interval for live scores
document.addEventListener('DOMContentLoaded', () => {
    fetchLiveScores();
    setInterval(() => fetchLiveScores(), REFRESH_INTERVAL);
});