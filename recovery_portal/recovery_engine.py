import os
import requests
import re
from datetime import datetime

# Helper map to resolve common UPI suffixes to Bank Names
UPI_BANK_MAP = {
    "ybl": "Yes Bank",
    "okaxis": "Axis Bank",
    "axisbank": "Axis Bank",
    "okhdfcbank": "HDFC Bank",
    "hdfcbank": "HDFC Bank",
    "oksbi": "State Bank of India",
    "sbi": "State Bank of India",
    "okicici": "ICICI Bank",
    "icici": "ICICI Bank",
    "paytm": "Paytm Payments Bank",
    "apl": "Amazon Pay (Axis Bank)",
    "barodampay": "Bank of Baroda",
    "unionbank": "Union Bank of India",
    "idbi": "IDBI Bank",
    "postbank": "India Post Payments Bank",
    "pnb": "Punjab National Bank",
    "sib": "South Indian Bank",
    "federal": "Federal Bank",
    "yesbank": "Yes Bank"
}

def resolve_bank_from_upi(upi_id):
    """Resolves bank name from a UPI handle suffix (e.g. user@okaxis -> Axis Bank)."""
    if not upi_id or "@" not in upi_id:
        return "Beneficiary Bank"
    try:
        suffix = upi_id.split("@")[1].lower().strip()
        if suffix in UPI_BANK_MAP:
            return UPI_BANK_MAP[suffix]
        
        for key, bank_name in UPI_BANK_MAP.items():
            if key in suffix:
                return bank_name
    except Exception:
        pass
    return "Beneficiary Bank"

class ComplaintEngine:
    def __init__(self):
        pass

    def generate_all_documents(self, case_data):
        """Generates Section 91 police petition and dispute emails."""
        v_name = case_data.get("victim_name", "").strip() or "[Victim Name]"
        v_phone = case_data.get("victim_phone", "").strip() or "[Victim Phone]"
        v_email = case_data.get("victim_email", "").strip() or "[Victim Email]"
        v_bank = case_data.get("victim_bank", "").strip() or "[Victim Bank Name]"
        
        s_name = case_data.get("scammer_name", "").strip() or "Unknown / Suspect"
        s_phone = case_data.get("scammer_phone", "").strip() or "Not Available"
        s_upi = case_data.get("scammer_upi", "").strip() or "Not Available"
        s_link = case_data.get("scammer_link", "").strip() or "Not Available"
        
        amount = case_data.get("amount", "").strip() or "[Amount]"
        txn_id = case_data.get("txn_id", "").strip() or "[Transaction ID / UTR]"
        txn_date = case_data.get("txn_date", "").strip() or datetime.now().strftime("%Y-%m-%d")
        txn_time = case_data.get("txn_time", "").strip() or datetime.now().strftime("%H:%M")
        payment_method = case_data.get("payment_method", "UPI").strip()
        story = case_data.get("story", "").strip() or "The user was induced by the scammer under false pretenses to transfer funds."

        s_bank = case_data.get("scammer_bank", "").strip()
        if not s_bank and s_upi != "Not Available":
            s_bank = resolve_bank_from_upi(s_upi)
        if not s_bank:
            s_bank = "[Beneficiary Bank]"

        docs = {
            "police_petition": self._generate_police_petition(v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, s_link, amount, txn_id, txn_date, txn_time, payment_method, story),
            "victim_bank_email": self._generate_victim_bank_email(v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, amount, txn_id, txn_date, txn_time, payment_method),
            "scammer_bank_email": self._generate_scammer_bank_email(v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, amount, txn_id, txn_date, txn_time, payment_method),
            "portal_complaint": self._generate_portal_complaint(v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, s_link, amount, txn_id, txn_date, txn_time, payment_method, story)
        }
        return docs

    def _generate_police_petition(self, v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, s_link, amount, txn_id, txn_date, txn_time, payment_method, story):
        return f"""To,
The Station House Officer (SHO) / Nodal Officer,
Cyber Crime Police Station / Cyber Cell Department,
[City/District, State, Pin]

Subject: Request to register complaint, initiate investigation, and issue notice under Section 91 CrPC for freezing scammer bank account regarding financial cyber fraud of Rs. {amount}.

Respected Sir/Madam,

I, {v_name}, resident of [Your Address], holding contact number {v_phone} and email address {v_email}, wish to bring to your immediate notice an incident of online financial cybercrime in which I was defrauded of Rs. {amount}.

The details of the fraudulent transaction(s) are as follows:
- Transaction Date & Time: {txn_date} at {txn_time}
- Defrauded Amount: Rs. {amount}
- Transaction Reference ID / UTR Number: {txn_id}
- Source Bank Account/App: {v_bank}
- Mode of Payment: {payment_method}
- Suspect/Scammer UPI ID (if applicable): {s_upi}
- Suspect Bank Account / Beneficiary Bank: {s_bank}
- Suspect Contact Details: {s_phone}
- Suspect Phishing URL / Platform: {s_link}

NARRATIVE / DESCRIPTION OF THE INCIDENT:
----------------------------------------
{story}

LEGAL CLAIMS & REQUESTS:
-------------------------
As per RBI Circulars and MHA Cyber Cell guidelines, the transfer of funds is fraudulent and lacks valid consent. Therefore:
1. I request you to kindly register my formal complaint and issue an Acknowledgement / FIR for the same.
2. I urgently request you to issue a legal notice under Section 91 of the Code of Criminal Procedure (CrPC) to the Nodal Officer of the beneficiary bank ({s_bank}) to:
   a. Freeze/block the beneficiary account associated with UPI ID {s_upi} / Transaction ID {txn_id} to secure the defrauded amount.
   b. Produce the KYC details, account opening documents, IP logs, and transaction history of the suspect account holder.
3. Kindly issue a similar notice to the telecom service provider or relevant platforms to trace the suspect contact number {s_phone} and phishing link {s_link}.

I am enclosing the transaction receipt/screenshot and communication history for your perusal. I request your prompt action to secure my hard-earned money from being siphoned off.

Thanking you.

Yours faithfully,

____________________________
({v_name})
Date: {datetime.now().strftime("%Y-%m-%d")}
Mobile: {v_phone}
Email: {v_email}
"""

    def _generate_victim_bank_email(self, v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, amount, txn_id, txn_date, txn_time, payment_method):
        return f"""From: {v_email}
To: [Grievance/Nodal Officer Email of {v_bank}]  *(Look up on {v_bank}'s website)*
Cc: cybercell@[yourstate]police.gov.in, support@cybercrime.gov.in
Subject: URGENT: Fraudulent Transaction Dispute & Request for Chargeback/Recall - Ref: {txn_id}

Dear Nodal Officer,

I am writing to report a fraudulent transaction initiated from my account on {txn_date} at {txn_time} involving an amount of Rs. {amount} via {payment_method}.

Transaction Summary:
- My Bank Name: {v_bank}
- Transaction Amount: Rs. {amount}
- Reference ID / UTR: {txn_id}
- Beneficiary Bank Name: {s_bank}
- Beneficiary Account / UPI ID: {s_upi}
- Victim Name: {v_name}
- Victim Mobile: {v_phone}

Description of Dispute:
I was victimized by an online scammer who fraudulently induced this transaction. I have already filed a complaint on the National Cybercrime Portal (cybercrime.gov.in) with Acknowledgement ID [Enter Ack ID if filed].

Action Requested:
1. Kindly raise a dispute or chargeback ticket immediately with the beneficiary bank ({s_bank}) to hold/freeze the transaction amount of Rs. {amount}.
2. Issue a recall request for the funds as the beneficiary account holds proceeds of cybercrime.
3. Please register this case in your internal fraud reporting registry under RBI guidelines on customer protection.

I request you to share the Dispute Reference Number and the status of fund block at the earliest.

Sincerely,

{v_name}
Contact: {v_phone}
"""

    def _generate_scammer_bank_email(self, v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, amount, txn_id, txn_date, txn_time, payment_method):
        return f"""From: {v_email}
To: [Nodal/Grievance Officer Email of {s_bank}] *(Look up on {s_bank}'s website or nodal directory)*
Cc: cybercell@[yourstate]police.gov.in, support@cybercrime.gov.in
Subject: URGENT: Fraud Alert & Account Freeze Request - Suspect UPI/Account: {s_upi} - Txn Ref: {txn_id}

Dear Nodal Officer,

This is an urgent alert regarding a financial cyber fraud committed against me. An amount of Rs. {amount} has been fraudulently transferred to an account/UPI ID held with your bank:

Transaction Details:
- Beneficiary Bank: {s_bank}
- Beneficiary UPI ID / Account Number: {s_upi}
- Defrauded Amount: Rs. {amount}
- Transaction ID / UTR Number: {txn_id}
- Sender Bank: {v_bank}
- Date & Time of Transfer: {txn_date} at {txn_time}

A formal police complaint is being lodged. As the beneficiary account is receiving proceeds of cybercrime:
1. I request you to immediately place a lien/freeze on the beneficiary account associated with UPI ID {s_upi} to prevent the withdrawal of Rs. {amount}.
2. Secure the KYC details of the account holder to assist the cyber police cell during investigation under Section 91 of CrPC.

Please treat this as priority to prevent further siphoning of defrauded funds. Kindly revert with confirmation of the account freeze.

Sincerely,

{v_name}
Contact: {v_phone}
Email: {v_email}
"""

    def _generate_portal_complaint(self, v_name, v_phone, v_email, v_bank, s_name, s_phone, s_upi, s_bank, s_link, amount, txn_id, txn_date, txn_time, payment_method, story):
        return f"""CYBERCRIME.GOV.IN COMPLAINT DRAFT (COPY & PASTE INTO THE NARRATIVE BOX)
---------------------------------------------------------------------------------

I wish to report a financial cyber fraud wherein I was induced to transfer Rs. {amount} on {txn_date} at {txn_time}.

The details of the incident are as follows:
- Defrauded Amount: Rs. {amount}
- Mode of Payment: {payment_method}
- Transaction Reference Number / UTR ID: {txn_id}
- My Bank / Source Account: {v_bank}
- Suspect Bank / Beneficiary Bank: {s_bank}
- Suspect UPI ID / Beneficiary Account: {s_upi}
- Suspect Mobile Number: {s_phone}
- Suspect Website / Platform Link: {s_link}

Description of Incident:
{story}

This fraudulent transaction has been reported to my bank ({v_bank}) and the beneficiary bank ({s_bank}) for freezing of funds. I request the cyber crime cell to register this case, trace the suspect IP addresses/KYC details, and assist in recovering the frozen funds.
"""


class AdvisorEngine:
    def __init__(self, token=None):
        self.token = token or os.getenv("HUGGINGFACEHUB_API_TOKEN", "")
        self.api_url = "https://api-inference.huggingface.co/models/tiiuae/falcon-7b-instruct"

    def get_advice(self, user_query, chat_history=None):
        """
        Gets recovery advisory advice.
        Falls back to Offline Rule-based answers when offline.
        """
        if chat_history is None:
            chat_history = []

        # Try Hugging Face online first
        if self.token:
            try:
                system_prompt = (
                    "You are ScamShield AI, an empathetic cybercrime recovery assistant. Answer the victim's questions "
                    "about cyber fraud, banking regulations, and legal steps under Indian cyber law (such as Section 91 CrPC, "
                    "filing complaints on cybercrime.gov.in, or dialing 1930). Keep your answers helpful, clear, and reassuring. "
                    "Keep replies under 120 words."
                )
                
                formatted_history = ""
                for turn in chat_history[-4:]:
                    role = "Victim" if turn["role"] == "user" else "Advisor"
                    formatted_history += f"{role}: {turn['content']}\n"
                    
                prompt = (
                    f"{system_prompt}\n\n"
                    f"{formatted_history}"
                    f"Victim: {user_query}\n"
                    f"Advisor:"
                )

                headers = {"Authorization": f"Bearer {self.token}"}
                payload = {
                    "inputs": prompt,
                    "parameters": {
                        "max_new_tokens": 150,
                        "temperature": 0.5,
                        "return_full_text": False
                    }
                }
                response = requests.post(self.api_url, headers=headers, json=payload, timeout=8)
                if response.status_code == 200:
                    result = response.json()
                    text = ""
                    if isinstance(result, list) and len(result) > 0:
                        text = result[0].get("generated_text", "").strip()
                    elif isinstance(result, dict):
                        text = result.get("generated_text", "").strip()
                    
                    # Clean output
                    text = re.sub(r'^(Advisor:|Victim:|AI:)', '', text, flags=re.IGNORECASE).strip()
                    text = text.split("Victim:")[0].split("Advisor:")[0].strip()
                    if text:
                        return text, "online"
            except Exception as e:
                print(f"[Advisor Network Exception]: {e}. Falling back to offline advice.")

        # Offline Fallback Engine
        query_lower = user_query.lower()
        
        if any(w in query_lower for w in ["reversal", "refund", "money", "get back", "recover", "back"]):
            reply = (
                "To get your money back, speed is essential. In India, reporting within the 'Golden Hour' (first 24 hours) "
                "via 1930 or cybercrime.gov.in allows police to block transactions before scammers siphon them. Send the "
                "Sender Bank Email immediately to request a chargeback, and ensure you obtain a police FIR/acknowledgement. "
                "Once frozen, the court/bank process will resolve the refund to your account."
            )
        elif any(w in query_lower for w in ["91 crpc", "section 91", "police", "sho", "cell"]):
            reply = (
                "Section 91 of the Code of Criminal Procedure (CrPC) is a legal order that cyber police officers issue "
                "to banks to freeze suspicious beneficiary accounts and request KYC details (Name, Address, PAN/Aadhaar, logs). "
                "You cannot issue this notice yourself. Instead, print our generated 'Police SHO Petition' and submit it "
                "at your local Cyber Cell. The police will then issue the Section 91 notice to the scammer's bank."
            )
        elif any(w in query_lower for w in ["1930", "helpline", "portal", "call"]):
            reply = (
                "1930 is the National Cyber Crime Helpline operated by the Ministry of Home Affairs (MHA). When you call, "
                "the police register a ticket containing transaction IDs and immediately notify bank nodal desks to place a "
                "temporary block on the beneficiary account. Ensure you dial this as soon as you detect a fraud."
            )
        elif any(w in query_lower for w in ["threat", "police call", "jail", "arrest", "cbi", "customs", "scared"]):
            reply = (
                "Do not panic. Scammers frequently masquerade as customs officials, CBI inspectors, or police officers, "
                "staging fake video calls or claiming you are under 'digital arrest' for illegal parcels. Law enforcement "
                "agencies NEVER demand money, OTPs, or threaten digital arrest over phone calls. Cut the call, block the number, "
                "and share details in our log so we can complain."
            )
        else:
            reply = (
                "I understand this is a stressful situation, but please stay calm. Begin by taking screenshots of all "
                "chats and payment statements. Next, copy the bank email templates under 'Legal Notices' and mail them to the Nodal "
                "Officers of both banks. Finally, file your cybercrime portal complaint and visit your local Cyber Cell."
            )
            
        return reply, "offline"
