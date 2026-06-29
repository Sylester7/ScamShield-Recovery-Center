# ScamShield - Cybercrime Victim Recovery Center

ScamShield is an interactive cybercrime victim recovery portal and legal complaint compiler designed to help victims of financial fraud freeze stolen funds, draft official complaint documents, and navigate their recovery journey.

By transforming details from an incident narrative, ScamShield auto-extracts fraud indicators and prepares a legal dossier containing bank recall emails, beneficiary bank freeze notifications, and a formal petition requesting police to invoke Section 91 of the Code of Criminal Procedure (CrPC).

---

## 🌟 Key Features

### 1. Incident Wizards & Real-Time Parser
* **Flexible Incident Form**: Zero mandatory fields for evidence markers. Victims submit whatever partial indicators (phone numbers, links, UPI IDs) they have, and the legal templates adapt automatically.
* **Auto-Extraction Helper**: Real-time regex matching parses the text narrative as the victim writes, automatically extracting UPI IDs, transaction reference/UTR numbers, and suspect numbers to pre-fill form fields.
* **Beneficiary Bank Resolver**: Suffix matching automatically translates UPI handles (e.g., `@okaxis` -> Axis Bank, `@ybl` -> Yes Bank, `@okhdfcbank` -> HDFC Bank) to target the correct nodal officer.

### 2. Legal Document Compiler
* **Police SHO Petition (Section 91 CrPC)**: Generates a formal application addressed to local cyber cells/Station House Officers requesting they initiate an investigation and issue Section 91 CrPC orders to target banks to block debit operations and produce KYC details.
* **Sender Bank Reverse Request**: Drafts an urgent dispute email to the Nodal Officer of the victim's bank seeking a transaction chargeback or recall.
* **Receiver Bank Freeze Alert**: Drafts a fraud alert email to the beneficiary bank demanding they freeze the suspect account to prevent siphoning of proceeds.
* **Cybercrime Portal Draft**: Formats a chronological fact sheet ready to copy-paste into the MHA National Cybercrime reporting portal (*cybercrime.gov.in*).

### 3. AI Support Advisor Chatbot
* An empathetic consultation chatbot (ScamShield AI) helps victims understand legal jargon, details recovery steps, and provides reassurance during stressful periods.
* **Online Mode**: Integrates the Falcon-7B model via the Hugging Face Inference API.
* **Offline Mode**: Uses a local rule-based advisor engine matching critical queries (like *"Will I get my money back?"*, *"What is Section 91 CrPC?"*) to remain 100% functional in sandboxed environments.
* Saves consultation transcripts directly within the victim's case database record for persistent tracking.

### 4. Recovery Roadmap & Golden Hour Timer
* Tracks an interactive 5-step recovery roadmap (from securing screenshots to filing police petitions).
* Tracks the **"Golden Hour Window"** (critical first 24 hours of transaction) with a countdown clock and visual progress bar highlighting the urgency of immediate bank reporting.

---

## 📂 Project Architecture

```
scam_report_bot/
│
├── recovery_portal/
│   ├── app.py                     # Flask backend server & REST API
│   ├── recovery_engine.py         # Document compilers & Advisor advice engine
│   ├── requirements.txt           # Python dependency declarations
│   ├── db.json                    # Local database file storing logged cases
│   │
│   └── static/                    # Frontend UI static assets
│       ├── index.html             # Dashboard page structure
│       ├── style.css              # Glassmorphic recovery UI theme styles
│       └── app.js                 # UI controller, regex extraction, & timer
│
├── .gitignore                     # Git filter configuration
└── README.md                      # Documentation
```

---

## ⚡ How to Install & Run

### Prerequisites
* Python 3.8 or higher installed on your system.

### Steps
1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Sylester7/ScamShield-Recovery-Center.git
   cd ScamShield-Recovery-Center
   ```

2. **Set up Virtual Environment**:
   ```bash
   python -m venv .venv
   # On Windows (PowerShell)
   .\.venv\Scripts\Activate.ps1
   # On macOS/Linux
   source .venv/bin/activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r recovery_portal/requirements.txt
   ```

4. **Launch the Server**:
   ```bash
   python recovery_portal/app.py
   ```

5. **Access the Portal**:
   Open your browser and navigate to:
   ```
   http://127.0.0.1:5000
   ```

---

## 🔒 Security & Privacy Notice
All incident cases, victim contact information, and advisor chat logs are stored **locally** on your computer in the `recovery_portal/db.json` file. None of your confidential data is uploaded or transmitted to external servers, except when sending queries to the Hugging Face Inference API (if a token is configured in the system settings).
