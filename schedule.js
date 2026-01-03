// Global API Configuration
const API_KEY = '7674af86-7a90-471a-a41d-d5f0f3aaf00f'; 
const BASE_URL = 'https://api.cricapi.com/v1';

// Endpoint for all matches (scheduled and finished)
// NOTE: This endpoint might require advanced filtering on your API plan.
const MATCHES_URL = `${BASE_URL}/matches?apikey=${API_KEY}`; 

function renderMatchList(match) {
    const statusClass = match.matchType === 'Finished' ? 'bg-success' : 'bg-info';
    const linkText = match.matchType === 'Finished' ? 'View Scorecard' : 'View Details';
    const linkURL = match.matchType === 'Finished' ? `scorecard.html?matchId=${match.id}` : '#'; // Link to scorecard only if finished

    const matchDate = new Date(match.dateTimeGMT).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    return `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            <div>
                <strong>${match.name || 'Match Name'}</strong>
                <p class="mb-0 text-muted">${match.venue || 'TBA'} | ${matchDate}</p>
                <span class="badge ${statusClass}">${match.matchType} - ${match.status || 'Scheduled'}</span>
            </div>
            <a href="${linkURL}" class="btn btn-sm btn-outline-primary">${linkText}</a>
        </li>
    `;
}

async function fetchSchedule() {
    const container = document.getElementById('scheduleContainer');
    container.innerHTML = `
        <div class="loader-placeholder text-center">
            <div class="loader"></div>
            <p>Fetching schedule data...</p>
        </div>
    `;

    try {
        const response = await fetch(MATCHES_URL);
        const data = await response.json();

        if (data.status !== 'success' || !data.data || data.data.length === 0) {
            container.innerHTML = `<div class="alert alert-warning">No matches found in the schedule.</div>`;
            return;
        }

        // Split matches into Upcoming and Finished
        const upcoming = data.data.filter(m => m.matchType !== 'Finished');
        const finished = data.data.filter(m => m.matchType === 'Finished');

        let html = '';

        // Render Upcoming Matches
        html += '<div class="col-md-12 mb-5"><h3>Upcoming Matches</h3><ul class="list-group">';
        html += upcoming.length > 0 ? upcoming.map(renderMatchList).join('') : '<li class="list-group-item text-center">No upcoming matches.</li>';
        html += '</ul></div>';
        
        // Render Finished Matches (Results)
        html += '<div class="col-md-12"><h3>Previous Results</h3><ul class="list-group">';
        html += finished.length > 0 ? finished.map(renderMatchList).join('') : '<li class="list-group-item text-center">No previous results.</li>';
        html += '</ul></div>';

        container.innerHTML = html;

    } catch (error) {
        console.error('Error fetching schedule:', error);
        container.innerHTML = `<div class="alert alert-danger">Error fetching schedule data.</div>`;
    }
}

document.addEventListener('DOMContentLoaded', fetchSchedule);