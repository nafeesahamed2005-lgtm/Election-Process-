from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# In-memory storage for prototype
election_state = {
    "phase": "registration", # phases: registration, campaigning, voting, results
    "candidates": [
        {"id": 1, "name": "Alice Smith", "party": "Progressive Vision", "votes": 0, "color": "#3b82f6"},
        {"id": 2, "name": "Bob Johnson", "party": "Traditional Values", "votes": 0, "color": "#ef4444"},
        {"id": 3, "name": "Charlie Davis", "party": "Green Future", "votes": 0, "color": "#10b981"}
    ],
    "total_voters": 1500,
    "votes_cast": 0
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/state', methods=['GET'])
def get_state():
    return jsonify(election_state)

@app.route('/api/set-phase', methods=['POST'])
def set_phase():
    data = request.json
    new_phase = data.get('phase')
    if new_phase in ["registration", "campaigning", "voting", "results"]:
        election_state["phase"] = new_phase
        return jsonify({"success": True, "phase": new_phase})
    return jsonify({"success": False, "message": "Invalid phase"}), 400

@app.route('/api/vote', methods=['POST'])
def vote():
    if election_state["phase"] != "voting":
        return jsonify({"success": False, "message": "Voting is not currently active."}), 400
        
    data = request.json
    candidate_id = data.get('candidate_id')
    
    for candidate in election_state["candidates"]:
        if candidate["id"] == candidate_id:
            candidate["votes"] += 1
            election_state["votes_cast"] += 1
            return jsonify({"success": True, "message": "Vote cast successfully!"})
            
    return jsonify({"success": False, "message": "Candidate not found."}), 404

@app.route('/api/simulate-votes', methods=['POST'])
def simulate_votes():
    # Helper for the prototype to simulate a bunch of votes instantly
    if election_state["phase"] != "voting":
         return jsonify({"success": False, "message": "Voting is not currently active."}), 400
         
    import random
    new_votes = random.randint(100, 300)
    for _ in range(new_votes):
        if election_state["votes_cast"] < election_state["total_voters"]:
            candidate = random.choice(election_state["candidates"])
            candidate["votes"] += 1
            election_state["votes_cast"] += 1
            
    return jsonify({"success": True, "message": f"Simulated {new_votes} votes."})

@app.route('/api/reset', methods=['POST'])
def reset():
    election_state["phase"] = "registration"
    election_state["votes_cast"] = 0
    for candidate in election_state["candidates"]:
        candidate["votes"] = 0
    return jsonify({"success": True, "message": "Election reset."})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
