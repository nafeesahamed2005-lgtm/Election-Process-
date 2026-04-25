document.addEventListener('DOMContentLoaded', () => {
    // In-memory Mock State (Replaces Python Backend)
    let currentState = {
        phase: "registration",
        candidates: [
            {id: 1, name: "Alice Smith", party: "Progressive Vision", votes: 0, color: "#3b82f6"},
            {id: 2, name: "Bob Johnson", party: "Traditional Values", votes: 0, color: "#ef4444"},
            {id: 3, name: "Charlie Davis", party: "Green Future", votes: 0, color: "#10b981"}
        ],
        total_voters: 1500,
        votes_cast: 0
    };

    // Elements
    const phaseBadge = document.getElementById('current-phase-badge');
    const resetBtn = document.getElementById('reset-btn');
    const toast = document.getElementById('toast');
    
    // Initial UI render
    updateUI();

    // Event Listeners for phase advances
    document.querySelectorAll('.phase-advance').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const nextPhase = e.target.dataset.next;
            setPhase(nextPhase);
        });
    });

    resetBtn.addEventListener('click', () => {
        currentState.phase = "registration";
        currentState.votes_cast = 0;
        currentState.candidates.forEach(c => c.votes = 0);
        showToast("Simulation Reset.");
        
        // Clear voting booth status if it was locked
        const ballotContainer = document.getElementById('ballot-options');
        ballotContainer.innerHTML = '';
        
        updateUI();
    });

    document.getElementById('simulate-votes-btn').addEventListener('click', () => {
        if (currentState.phase !== 'voting') return;
        
        const newVotes = Math.floor(Math.random() * 200) + 100;
        let added = 0;
        for(let i=0; i<newVotes; i++) {
            if (currentState.votes_cast < currentState.total_voters) {
                const randCandidate = currentState.candidates[Math.floor(Math.random() * currentState.candidates.length)];
                randCandidate.votes += 1;
                currentState.votes_cast += 1;
                added++;
            }
        }
        showToast(`Simulated ${added} random votes.`);
        updateUI(); 
    });

    // Mock API Functions
    function setPhase(phase) {
        if (["registration", "campaigning", "voting", "results"].includes(phase)) {
            currentState.phase = phase;
            updateUI();
        }
    }

    // Export castVote to global scope so inline onclick can find it
    window.castVote = function(candidateId) {
        if (currentState.phase !== "voting") return;

        const candidate = currentState.candidates.find(c => c.id === candidateId);
        if (candidate) {
            candidate.votes += 1;
            currentState.votes_cast += 1;
            showToast("Vote cast successfully!");
            
            // Disable voting UI
            document.getElementById('ballot-options').innerHTML = '<p style="color: var(--success); font-weight: 600; padding: 1rem;"><i class="ph ph-check-circle"></i> Your personal vote has been recorded.</p>';
            updateUI();
        }
    }

    // UI Updates
    function updateUI() {
        // Update badge
        phaseBadge.textContent = currentState.phase.charAt(0).toUpperCase() + currentState.phase.slice(1);

        // Update active card
        document.querySelectorAll('.phase-card').forEach(card => {
            card.classList.remove('active');
        });
        const activeCard = document.getElementById(`card-${currentState.phase}`);
        if(activeCard) {
            activeCard.classList.add('active');
            activeCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // Phase specific logic
        if (currentState.phase === 'campaigning') {
            renderCandidates();
        } else if (currentState.phase === 'voting') {
            document.getElementById('voting-booth').style.display = 'block';
            document.getElementById('simulate-votes-btn').style.display = 'inline-flex';
            document.getElementById('end-voting-btn').style.display = 'inline-flex';
            renderBallot();
        } else if (currentState.phase === 'results') {
            document.getElementById('voting-booth').style.display = 'none';
            document.getElementById('simulate-votes-btn').style.display = 'none';
            document.getElementById('end-voting-btn').style.display = 'none';
            renderResults();
        } else if (currentState.phase === 'registration') {
            // Reset visibility
            document.getElementById('voting-booth').style.display = 'none';
            document.getElementById('simulate-votes-btn').style.display = 'none';
            document.getElementById('end-voting-btn').style.display = 'none';
            document.getElementById('winner-announcement').style.display = 'none';
        }
    }

    function renderCandidates() {
        const container = document.getElementById('candidate-list-preview');
        container.innerHTML = '';
        currentState.candidates.forEach(c => {
            const div = document.createElement('div');
            div.className = 'candidate-item';
            div.innerHTML = `
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span class="candidate-color" style="background-color: ${c.color}"></span>
                    <strong>${c.name}</strong>
                </div>
                <span style="color: var(--text-muted); font-size: 0.875rem;">${c.party}</span>
            `;
            container.appendChild(div);
        });
    }

    function renderBallot() {
        const container = document.getElementById('ballot-options');
        // Prevent re-rendering if already voted (inner text check)
        if(container.innerHTML.includes('recorded')) return;
        
        container.innerHTML = '';
        currentState.candidates.forEach(c => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-outline candidate-item';
            btn.style.textAlign = 'left';
            btn.innerHTML = `
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span class="candidate-color" style="background-color: ${c.color}"></span>
                    <strong>${c.name}</strong>
                </div>
                <span style="color: var(--text-muted); font-size: 0.875rem;">${c.party}</span>
            `;
            btn.onclick = () => window.castVote(c.id);
            container.appendChild(btn);
        });
    }

    function renderResults() {
        const totalVotes = currentState.votes_cast;
        const turnoutPct = currentState.total_voters > 0 ? ((totalVotes / currentState.total_voters) * 100).toFixed(1) : 0;
        
        document.getElementById('turnout-text').textContent = `${turnoutPct}% (${totalVotes} votes cast)`;
        document.getElementById('turnout-fill').style.width = `${turnoutPct}%`;

        const chart = document.getElementById('bars-chart');
        chart.innerHTML = '';

        let maxVotes = 0;
        let winner = null;

        currentState.candidates.forEach(c => {
            if (c.votes > maxVotes) {
                maxVotes = c.votes;
                winner = c;
            }
        });

        if (winner && totalVotes > 0) {
            const winDiv = document.getElementById('winner-announcement');
            winDiv.style.display = 'block';
            document.getElementById('winner-name').textContent = winner.name;
        } else {
             document.getElementById('winner-announcement').style.display = 'none';
        }

        currentState.candidates.forEach(c => {
            const pct = totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0;
            const row = document.createElement('div');
            row.className = 'chart-bar-container';
            row.innerHTML = `
                <div class="chart-label">${c.name}</div>
                <div class="chart-track">
                    <div class="chart-fill" style="width: ${pct}%; background-color: ${c.color}">
                        ${pct}% (${c.votes})
                    </div>
                </div>
            `;
            chart.appendChild(row);
        });
    }

    // Utilities
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 3000);
    }
});

// Expose scroll globally
window.scrollToSection = function(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}
