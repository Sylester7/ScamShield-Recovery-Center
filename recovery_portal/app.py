import os
import uuid
import json
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from recovery_engine import ComplaintEngine, AdvisorEngine

app = Flask(__name__, static_folder='static')

DB_FILE = os.path.join(os.path.dirname(__file__), 'db.json')
engine = ComplaintEngine()
advisor = AdvisorEngine()

# Helper to load/save cases database
def load_db():
    if not os.path.exists(DB_FILE):
        return {"cases": []}
    try:
        with open(DB_FILE, 'r') as f:
            data = json.load(f)
            if "cases" not in data:
                data = {"cases": []}
            return data
    except Exception:
        return {"cases": []}

def save_db(data):
    try:
        with open(DB_FILE, 'w') as f:
            json.dump(data, f, indent=4)
    except Exception as e:
        print(f"[DB Error]: Failed to save database. {e}")

# Serves the main UI page
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

# Serves static assets (CSS, JS, images)
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

# API: Get all cases
@app.route('/api/cases', methods=['GET'])
def get_cases():
    db = load_db()
    cases_list = db.get("cases", [])
    cases_list.sort(key=lambda x: x.get('created_at', ''), reverse=True)
    return jsonify(cases_list)

# API: Save a new or existing case
@app.route('/api/cases', methods=['POST'])
def save_case():
    data = request.json or {}
    case_id = data.get('id')
    db = load_db()
    
    default_steps = [
        {"id": "step1", "title": "Secure Evidence", "completed": False, "desc": "Take screenshots of chats and transaction statements."},
        {"id": "step2", "title": "Contact Sender Bank", "completed": False, "desc": "Send reverse transaction email to your bank Nodal Officer."},
        {"id": "step3", "title": "Alert Beneficiary Bank", "completed": False, "desc": "Send freeze alert email to scammer's bank fraud cell."},
        {"id": "step4", "title": "Submit National Cybercrime Incident", "completed": False, "desc": "File online complaint on cybercrime.gov.in (dial 1930)."},
        {"id": "step5", "title": "File Legal SHO Petition", "completed": False, "desc": "Submit Section 91 CrPC notice request at local Cyber Cell."}
    ]

    case_record = {
        "id": case_id or str(uuid.uuid4()),
        "created_at": data.get('created_at') or datetime.now().isoformat(),
        "victim_name": data.get('victim_name', '').strip(),
        "victim_phone": data.get('victim_phone', '').strip(),
        "victim_email": data.get('victim_email', '').strip(),
        "victim_bank": data.get('victim_bank', '').strip(),
        
        "scammer_name": data.get('scammer_name', '').strip(),
        "scammer_phone": data.get('scammer_phone', '').strip(),
        "scammer_upi": data.get('scammer_upi', '').strip(),
        "scammer_bank": data.get('scammer_bank', '').strip(),
        "scammer_link": data.get('scammer_link', '').strip(),
        
        "amount": data.get('amount', '').strip(),
        "txn_id": data.get('txn_id', '').strip(),
        "txn_date": data.get('txn_date', '').strip(),
        "txn_time": data.get('txn_time', '').strip(),
        "payment_method": data.get('payment_method', 'UPI').strip(),
        "story": data.get('story', '').strip(),
        "steps": data.get('steps') or default_steps,
        "advisor_history": data.get('advisor_history') or []
    }

    cases = db["cases"]
    updated = False
    for i, c in enumerate(cases):
        if c["id"] == case_record["id"]:
            # Retain advisor history if not provided in request
            if "advisor_history" not in data and "advisor_history" in c:
                case_record["advisor_history"] = c["advisor_history"]
            cases[i] = case_record
            updated = True
            break
            
    if not updated:
        cases.append(case_record)
        
    db["cases"] = cases
    save_db(db)
    
    return jsonify(case_record)

# API: Generate complaint and email letters
@app.route('/api/cases/generate', methods=['POST'])
def generate_complaints():
    case_data = request.json or {}
    docs = engine.generate_all_documents(case_data)
    return jsonify(docs)

# API: Toggle/update timeline steps progress
@app.route('/api/cases/update_step', methods=['POST'])
def update_step():
    data = request.json or {}
    case_id = data.get('case_id')
    step_id = data.get('step_id')
    completed = data.get('completed', False)
    
    if not case_id or not step_id:
        return jsonify({"error": "Missing case_id or step_id"}), 400
        
    db = load_db()
    for c in db["cases"]:
        if c["id"] == case_id:
            for s in c["steps"]:
                if s["id"] == step_id:
                    s["completed"] = completed
                    save_db(db)
                    return jsonify({"status": "success", "case": c})
                    
    return jsonify({"error": "Case or step not found"}), 404

# API: Advisor Chatbot Consultation
@app.route('/api/advisor/chat', methods=['POST'])
def advisor_chat():
    data = request.json or {}
    case_id = data.get('case_id')
    user_msg = data.get('message', '').strip()
    
    if not case_id or not user_msg:
        return jsonify({"error": "Missing case_id or message"}), 400
        
    db = load_db()
    case_record = None
    for c in db["cases"]:
        if c["id"] == case_id:
            case_record = c
            break
            
    if not case_record:
        return jsonify({"error": "Case not found"}), 404
        
    history = case_record.get("advisor_history", [])
    
    # Query the AdvisorEngine
    reply, mode = advisor.get_advice(user_msg, history)
    
    # Save history
    history.append({"role": "user", "content": user_msg, "timestamp": datetime.now().isoformat()})
    history.append({"role": "advisor", "content": reply, "mode": mode, "timestamp": datetime.now().isoformat()})
    
    case_record["advisor_history"] = history
    save_db(db)
    
    return jsonify({
        "reply": reply,
        "mode": mode,
        "history": history
    })

# API: Delete a case
@app.route('/api/cases/<case_id>', methods=['DELETE'])
def delete_case(case_id):
    db = load_db()
    cases = db.get("cases", [])
    new_cases = [c for c in cases if c["id"] != case_id]
    if len(cases) != len(new_cases):
        db["cases"] = new_cases
        save_db(db)
        return jsonify({"status": "success", "message": "Case deleted"})
    return jsonify({"error": "Case not found"}), 404

# API: Check/update backend token config
@app.route('/api/config', methods=['GET', 'POST'])
def config():
    if request.method == 'POST':
        data = request.json or {}
        new_token = data.get('token')
        if new_token is not None:
            advisor.token = new_token
            try:
                env_path = os.path.join(os.path.dirname(__file__), '.env')
                with open(env_path, 'w') as f:
                    f.write(f"HUGGINGFACEHUB_API_TOKEN={new_token}\nPORT=5000\nHOST=127.0.0.1\n")
            except Exception:
                pass
            return jsonify({"status": "success", "message": "Token updated"})
    return jsonify({
        "huggingface_token_configured": bool(advisor.token),
        "model_id": "tiiuae/falcon-7b-instruct"
    })

if __name__ == '__main__':
    app.run(host=os.getenv('HOST', '127.0.0.1'), port=int(os.getenv('PORT', 5000)), debug=True)
