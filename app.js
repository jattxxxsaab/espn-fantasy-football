// ESPN Fantasy Football API Integration

class ESPNFantasyAPI {
    constructor() {
        this.baseUrl = 'https://lm-api-reads.fantasy.espn.com/apis/v3/games/ffl/seasons';
        this.leagueId = null;
        this.seasonYear = null;
        this.swid = null;
        this.espnS2 = null;
    }

    setConfig(leagueId, seasonYear, swid = null, espnS2 = null) {
        this.leagueId = leagueId;
        this.seasonYear = seasonYear;
        this.swid = swid;
        this.espnS2 = espnS2;
    }

    async fetchLeagueData() {
        const url = `${this.baseUrl}/${this.seasonYear}/segments/0/leagues/${this.leagueId}`;

        const params = new URLSearchParams({
            view: 'mTeam',
            view: 'mStandings'
        });

        try {
            const headers = {};

            // Add cookies for private leagues
            if (this.swid && this.espnS2) {
                headers['Cookie'] = `SWID=${this.swid}; espn_s2=${this.espnS2}`;
            }

            const response = await fetch(`${url}?${params}`, {
                method: 'GET',
                headers: headers,
                credentials: 'include'
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Unauthorized - Please check your SWID and ESPN_S2 cookies for private leagues');
                } else if (response.status === 404) {
                    throw new Error('League not found - Please check your League ID and Season Year');
                }
                throw new Error(`Failed to fetch league data (Status: ${response.status})`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    parseStandings(leagueData) {
        const teams = leagueData.teams || [];

        const standings = teams.map(team => {
            const teamId = team.id;
            const teamName = team.location + ' ' + team.nickname;
            const ownerName = this.getOwnerName(team, leagueData.members);
            const logo = team.logo || 'https://via.placeholder.com/40/667eea/ffffff?text=Team';

            // Get record
            const record = team.record?.overall || {};
            const wins = record.wins || 0;
            const losses = record.losses || 0;
            const ties = record.ties || 0;
            const winPct = record.percentage || 0;

            // Get points
            const pointsFor = record.pointsFor || 0;
            const pointsAgainst = record.pointsAgainst || 0;
            const pointsDiff = pointsFor - pointsAgainst;

            // Get streak
            const streakLength = record.streakLength || 0;
            const streakType = record.streakType || 'NONE';

            // Get playoff seed (rank)
            const playoffSeed = team.playoffSeed || team.rankCalculatedFinal || teamId;

            return {
                teamId,
                teamName,
                ownerName,
                logo,
                wins,
                losses,
                ties,
                winPct,
                pointsFor,
                pointsAgainst,
                pointsDiff,
                streakLength,
                streakType,
                playoffSeed,
                rank: playoffSeed
            };
        });

        // Sort by rank/playoff seed
        standings.sort((a, b) => a.rank - b.rank);

        return standings;
    }

    getOwnerName(team, members) {
        if (!members || !team.owners) return 'Unknown';

        const ownerId = team.owners[0];
        const member = members.find(m => m.id === ownerId);

        if (member) {
            return `${member.firstName || ''} ${member.lastName || ''}`.trim() || 'Unknown';
        }

        return 'Unknown';
    }

    getLeagueInfo(leagueData) {
        return {
            name: leagueData.settings?.name || 'Fantasy League',
            size: leagueData.teams?.length || 0,
            scoringPeriod: leagueData.scoringPeriodId || 0,
            currentWeek: leagueData.scoringPeriodId || 0
        };
    }
}

// UI Controller
class UIController {
    constructor() {
        this.configForm = document.getElementById('configForm');
        this.loadingState = document.getElementById('loadingState');
        this.errorState = document.getElementById('errorState');
        this.errorMessage = document.getElementById('errorMessage');
        this.standingsSection = document.getElementById('standingsSection');
        this.standingsBody = document.getElementById('standingsBody');
        this.leagueInfo = document.getElementById('leagueInfo');
    }

    showLoading() {
        this.hideAll();
        this.loadingState.classList.remove('hidden');
    }

    showError(message) {
        this.hideAll();
        this.errorMessage.textContent = message;
        this.errorState.classList.remove('hidden');
    }

    showStandings() {
        this.hideAll();
        this.standingsSection.classList.remove('hidden');
    }

    hideAll() {
        this.loadingState.classList.add('hidden');
        this.errorState.classList.add('hidden');
        this.standingsSection.classList.add('hidden');
    }

    displayLeagueInfo(info) {
        this.leagueInfo.innerHTML = `
            <strong>${info.name}</strong> | ${info.size} Teams | Week ${info.currentWeek}
        `;
    }

    displayStandings(standings) {
        this.standingsBody.innerHTML = '';

        standings.forEach((team, index) => {
            const row = document.createElement('tr');

            // Determine rank badge class
            let rankClass = 'regular';
            if (index < 3) {
                rankClass = 'top-3';
            } else if (index < 6) {
                rankClass = 'playoff';
            }

            // Determine win percentage class
            let winPctClass = 'medium';
            if (team.winPct >= 0.6) {
                winPctClass = 'high';
            } else if (team.winPct < 0.4) {
                winPctClass = 'low';
            }

            // Format streak
            let streakHtml = '-';
            if (team.streakLength > 0) {
                const streakClass = team.streakType === 'WIN' ? 'win' : 'loss';
                const streakSymbol = team.streakType === 'WIN' ? 'W' : 'L';
                streakHtml = `<span class="streak ${streakClass}">${streakSymbol}${team.streakLength}</span>`;
            }

            // Format points difference
            const diffClass = team.pointsDiff >= 0 ? 'positive' : 'negative';
            const diffSymbol = team.pointsDiff >= 0 ? '+' : '';

            row.innerHTML = `
                <td class="rank-col">
                    <span class="rank-badge ${rankClass}">${index + 1}</span>
                </td>
                <td class="team-col">
                    <div class="team-info">
                        <img src="${team.logo}" alt="${team.teamName}" class="team-logo" onerror="this.src='https://via.placeholder.com/40/667eea/ffffff?text=T'">
                        <div class="team-details">
                            <div class="team-name">${team.teamName}</div>
                            <div class="owner-name">${team.ownerName}</div>
                        </div>
                    </div>
                </td>
                <td class="stat-col">
                    <span class="record">${team.wins}-${team.losses}${team.ties > 0 ? '-' + team.ties : ''}</span>
                </td>
                <td class="stat-col">
                    <span class="win-pct ${winPctClass}">${(team.winPct * 100).toFixed(1)}%</span>
                </td>
                <td class="stat-col">
                    <span class="points-for">${team.pointsFor.toFixed(1)}</span>
                </td>
                <td class="stat-col">
                    ${team.pointsAgainst.toFixed(1)}
                </td>
                <td class="stat-col">
                    <span class="points-diff ${diffClass}">${diffSymbol}${team.pointsDiff.toFixed(1)}</span>
                </td>
                <td class="stat-col">
                    ${streakHtml}
                </td>
            `;

            this.standingsBody.appendChild(row);
        });
    }
}

// App Controller
class App {
    constructor() {
        this.api = new ESPNFantasyAPI();
        this.ui = new UIController();
        this.init();
    }

    init() {
        this.ui.configForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        const leagueId = document.getElementById('leagueId').value.trim();
        const seasonYear = document.getElementById('seasonYear').value.trim();
        const swid = document.getElementById('swid').value.trim();
        const espnS2 = document.getElementById('espnS2').value.trim();

        if (!leagueId || !seasonYear) {
            this.ui.showError('Please enter both League ID and Season Year');
            return;
        }

        this.api.setConfig(leagueId, seasonYear, swid || null, espnS2 || null);

        try {
            this.ui.showLoading();

            const leagueData = await this.api.fetchLeagueData();
            const standings = this.api.parseStandings(leagueData);
            const leagueInfo = this.api.getLeagueInfo(leagueData);

            this.ui.displayLeagueInfo(leagueInfo);
            this.ui.displayStandings(standings);
            this.ui.showStandings();

        } catch (error) {
            console.error('Error loading league data:', error);
            this.ui.showError(error.message || 'Failed to load league data. Please check your settings and try again.');
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new App();
});
