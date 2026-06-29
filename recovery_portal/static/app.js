// State variables
let activeCaseId = null;
let cases = [];
let goldenHourInterval = null;

// DOM Elements - Stats
const elStatMoney = document.getElementById('stat-money');
const elStatProgress = document.getElementById('stat-progress');
const elTimer = document.getElementById('golden-hour-timer');
const elTimerFill = document.getElementById('golden-hour-fill');
const elTimerBadge = document.getElementById('golden-hour-badge');

// DOM Elements - Sidebar List
const elCasesListContainer = document.getElementById('cases-list-container');
const elNewCaseBtn = document.getElementById('btn-new-case');

// DOM Elements - Tabs
const elTabBtns = document.querySelectorAll('.tab-btn');
const elTabContents = document.querySelectorAll('.tab-content');
const elBtnTabNotices = document.getElementById('btn-tab-notices');
const elBtnTabJourney = document.getElementById('btn-tab-journey');
const elBtnTabAdvisor = document.getElementById('btn-tab-advisor');

// DOM Elements - Incident Form
const elForm = document.getElementById('incident-form');
const elVictimName = document.getElementById('victim-name');
const elVictimPhone = document.getElementById('victim-phone');
const elVictimEmail = document.getElementById('victim-email');
const elVictimBank = document.getElementById('victim-bank');

const elScammerName = document.getElementById('scammer-name');
const elScammerPhone = document.getElementById('scammer-phone');
const elScammerUpi = document.getElementById('scammer-upi');
const elScammerBank = document.getElementById('scammer-bank');
const elScammerLink = document.getElementById('scammer-link');

const elAmount = document.getElementById('amount');
const elTxnId = document.getElementById('txn-id');
const elPaymentMethod = document.getElementById('payment-method');
const elTxnDate = document.getElementById('txn-date');
const elTxnTime = document.getElementById('txn-time');
const elStory = document.getElementById('story');

// DOM Elements - Generated Documents pre blocks
const elPrePolice = document.getElementById('pre-police');
const elPreSenderBank = document.getElementById('pre-sender-bank');
const elPreReceiverBank = document.getElementById('pre-receiver-bank');
const elPrePortal = document.getElementById('pre-portal');

// DOM Elements - notices sub-navigation
const elNoticeMenuBtns = document.querySelectorAll('.notice-menu-btn');
const elNoticeDocs = document.querySelectorAll('.notice-doc');

// DOM Elements - Recovery Timeline
const elTimelineFlow = document.getElementById('recovery-timeline-flow');

// DOM Elements - AI Advisor Tab elements
const elAdvisorMessages = document.getElementById('advisor-messages-container');
const elAdvisorForm = document.getElementById('advisor-input-form');
const elAdvisorUserInput = document.getElementById('advisor-user-input');
const elAdvisorTyping = document.getElementById('advisor-typing-indicator');

// DOM Elements - Side Controls & Export
const elExportControls = document.getElementById('export-controls-card');
const elDownloadDossierBtn = document.getElementById('btn-download-dossier');
const elDeleteCaseBtn = document.getElementById('btn-delete-case');

// Regex patterns for real-time form helper auto-extraction
const REGEX_UPI = /\b[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}\b/i;
const REGEX_UTR = /\b[a-zA-Z0-9]{8,22}\b/; 
const REGEX_PHONE = /(\+91[\s-]?)?\d{5}[\s-]?\d{5}\b/;

// Initialize Portal
document.addEventListener('DOMContentLoaded', async () => {
    setDefaultDateTime();
    await refreshCases();
    
    // Bind Tab switching
    elTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!btn.disabled) {
                switchTab(btn.getAttribute('data-tab'));
            }
        });
    });

    // Bind sub-tabs for documents
    elNoticeMenuBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elNoticeMenuBtns.forEach(b => b.classList.remove('active'));
            elNoticeDocs.forEach(d => d.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.getAttribute('data-notice')).classList.add('active');
        });
    });

    // Event Bindings
    elNewCaseBtn.addEventListener('click', resetFormToNewCase);
    elForm.addEventListener('submit', handleFormSubmit);
    elDeleteCaseBtn.addEventListener('click', handleDeleteCase);
    elDownloadDossierBtn.addEventListener('click', downloadDossier);
    
    // Bind Realtime story auto-extraction helper
    elStory.addEventListener('input', runRealtimeStoryExtraction);

    // Bind Advisor Chat form
    elAdvisorForm.addEventListener('submit', handleSendAdvisorMessage);
    
    // Auto-expand advisor textarea
    elAdvisorUserInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });
});

// Setup default date and time on load
function setDefaultDateTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    
    elTxnDate.value = `${year}-${month}-${day}`;
    
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    elTxnTime.value = `${hours}:${minutes}`;
}

// Switch tabs helper
function switchTab(tabId) {
    elTabBtns.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    elTabContents.forEach(content => {
        if (content.id === tabId) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });

    // Scroll chat on tab switch
    if (tabId === 'tab-advisor') {
        scrollAdvisorToBottom();
    }
}

// Real-time story field extraction
function runRealtimeStoryExtraction() {
    const text = elStory.value;
    if (!text) return;

    const upiMatch = text.match(REGEX_UPI);
    if (upiMatch && !elScammerUpi.value) {
        elScammerUpi.value = upiMatch[0];
        triggerInputHighlight(elScammerUpi);
        resolveBankSuffix(upiMatch[0]);
    }

    const utrMatch = text.match(REGEX_UTR);
    if (utrMatch && !elTxnId.value && isNaN(utrMatch[0])) {
        elTxnId.value = utrMatch[0];
        triggerInputHighlight(elTxnId);
    }
}

// UPI suffix bank resolver
function resolveBankSuffix(upi) {
    const parts = upi.split('@');
    if (parts.length < 2) return;
    const suffix = parts[1].toLowerCase().trim();
    
    const upiBanks = {
        "ybl": "Yes Bank",
        "okaxis": "Axis Bank",
        "axisbank": "Axis Bank",
        "okhdfcbank": "HDFC Bank",
        "hdfcbank": "HDFC Bank",
        "oksbi": "State Bank of India",
        "sbi": "State Bank of India",
        "okicici": "ICICI Bank",
        "icici": "ICICI Bank",
        "paytm": "Paytm Payments Bank"
    };

    if (upiBanks[suffix] && !elScammerBank.value) {
        elScammerBank.value = upiBanks[suffix];
        triggerInputHighlight(elScammerBank);
    }
}

function triggerInputHighlight(inputEl) {
    inputEl.style.borderColor = 'var(--accent-teal)';
    inputEl.style.boxShadow = '0 0 10px var(--accent-teal-glow)';
    setTimeout(() => {
        inputEl.style.borderColor = '';
        inputEl.style.boxShadow = '';
    }, 2000);
}

// Refresh Incidents Sidebar List
async function refreshCases() {
    try {
        const res = await fetch('/api/cases');
        cases = await res.json();
        
        // Update Stats
        const activeCount = cases.length;
        
        // Render List
        elCasesListContainer.innerHTML = '';
        if (cases.length === 0) {
            elCasesListContainer.innerHTML = `<div class="sessions-placeholder">No incidents recorded. Add one above!</div>`;
            return;
        }

        cases.forEach(c => {
            const item = document.createElement('div');
            item.className = `session-item ${c.id === activeCaseId ? 'active' : ''}`;
            
            const date = new Date(c.created_at);
            const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
            
            const completedSteps = c.steps.filter(s => s.completed).length;
            const progressPct = Math.round((completedSteps / c.steps.length) * 100);
            
            item.innerHTML = `
                <div class="session-icon">
                    <i class="fa-solid fa-file-invoice"></i>
                </div>
                <div class="session-info">
                    <div class="session-name">${escapeHTML(c.victim_name || 'Anonymous Case')}</div>
                    <div class="session-meta">
                        <span>INR ${c.amount || '0'}</span>
                        <span>${progressPct}% Done</span>
                    </div>
                </div>
            `;
            
            item.addEventListener('click', () => loadCase(c.id));
            elCasesListContainer.appendChild(item);
        });
    } catch (e) {
        console.error("Failed to fetch cases list", e);
    }
}

// Reset Form to New Case
function resetFormToNewCase() {
    activeCaseId = null;
    elForm.reset();
    setDefaultDateTime();
    
    // Clear sidebar highlights
    document.querySelectorAll('.session-item').forEach(item => item.classList.remove('active'));
    
    // Disable complaints/journey/advisor tabs
    elBtnTabNotices.disabled = true;
    elBtnTabJourney.disabled = true;
    elBtnTabAdvisor.disabled = true;
    
    // Reset Stats
    elStatMoney.textContent = "Rs. 0";
    elStatProgress.textContent = "0%";
    
    // Hide Dossier Actions
    elExportControls.style.display = 'none';
    
    // Switch to logging tab
    switchTab('tab-logger');
    
    // Clear Golden Hour Timer
    if (goldenHourInterval) clearInterval(goldenHourInterval);
    elTimer.textContent = "--h --m";
    elTimerFill.style.width = '0%';
    elTimerBadge.textContent = "Standby";
    elTimerBadge.className = 'badge mode-badge';
}

// Load Case details
async function loadCase(caseId) {
    activeCaseId = caseId;
    const caseRecord = cases.find(c => c.id === caseId);
    if (!caseRecord) return;
    
    // Sync form inputs
    elVictimName.value = caseRecord.victim_name;
    elVictimPhone.value = caseRecord.victim_phone;
    elVictimEmail.value = caseRecord.victim_email;
    elVictimBank.value = caseRecord.victim_bank;
    
    elScammerName.value = caseRecord.scammer_name;
    elScammerPhone.value = caseRecord.scammer_phone;
    elScammerUpi.value = caseRecord.scammer_upi;
    elScammerBank.value = caseRecord.scammer_bank;
    elScammerLink.value = caseRecord.scammer_link;
    
    elAmount.value = caseRecord.amount;
    elTxnId.value = caseRecord.txn_id;
    elPaymentMethod.value = caseRecord.payment_method;
    elTxnDate.value = caseRecord.txn_date;
    elTxnTime.value = caseRecord.txn_time;
    elStory.value = caseRecord.story;

    // Set Sidebar Stats
    elStatMoney.textContent = `Rs. ${Number(caseRecord.amount).toLocaleString('en-IN')}`;
    
    const completedCount = caseRecord.steps.filter(s => s.completed).length;
    const progressPct = Math.round((completedCount / caseRecord.steps.length) * 100);
    elStatProgress.textContent = `${progressPct}%`;
    
    // Enable notices, journey and advisor tabs
    elBtnTabNotices.disabled = false;
    elBtnTabJourney.disabled = false;
    elBtnTabAdvisor.disabled = false;
    
    // Enable Dossier controls
    elExportControls.style.display = 'block';

    // Compile documents dynamically
    await generateDocuments(caseRecord);

    // Render Journey timeline
    renderTimeline(caseRecord);

    // Render Advisor Chat history
    loadAdvisorHistory(caseRecord.advisor_history || []);

    // Refresh Sidebar highlighters
    document.querySelectorAll('.session-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Start Golden Hour Countdown Timer
    startGoldenHourTracker(caseRecord.txn_date, caseRecord.txn_time);
}

// Generate legal documents
async function generateDocuments(caseData) {
    try {
        const res = await fetch('/api/cases/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(caseData)
        });
        const docs = await res.json();
        
        elPrePolice.textContent = docs.police_petition;
        elPreSenderBank.textContent = docs.victim_bank_email;
        elPreReceiverBank.textContent = docs.scammer_bank_email;
        elPrePortal.textContent = docs.portal_complaint;
    } catch (e) {
        console.error("Failed to generate complaints", e);
    }
}

// Handle Form Submit
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const caseData = {
        id: activeCaseId,
        victim_name: elVictimName.value.trim(),
        victim_phone: elVictimPhone.value.trim(),
        victim_email: elVictimEmail.value.trim(),
        victim_bank: elVictimBank.value.trim(),
        
        scammer_name: elScammerName.value.trim(),
        scammer_phone: elScammerPhone.value.trim(),
        scammer_upi: elScammerUpi.value.trim(),
        scammer_bank: elScammerBank.value.trim(),
        scammer_link: elScammerLink.value.trim(),
        
        amount: elAmount.value.trim(),
        txn_id: elTxnId.value.trim(),
        payment_method: elPaymentMethod.value,
        txn_date: elTxnDate.value,
        txn_time: elTxnTime.value,
        story: elStory.value.trim()
    };
    
    try {
        const res = await fetch('/api/cases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(caseData)
        });
        const savedRecord = await res.json();
        
        activeCaseId = savedRecord.id;
        
        await refreshCases();
        await loadCase(savedRecord.id);
        
        // Auto-switch to Legal Notices Tab
        switchTab('tab-notices');
    } catch (err) {
        console.error("Save case error:", err);
    }
}

// Render Timeline checklist
function renderTimeline(caseRecord) {
    elTimelineFlow.innerHTML = '';
    
    caseRecord.steps.forEach((step, idx) => {
        const stepDiv = document.createElement('div');
        stepDiv.className = `timeline-step ${step.completed ? 'completed' : ''}`;
        
        stepDiv.innerHTML = `
            <div class="step-node" onclick="toggleTimelineStep('${step.id}', ${!step.completed})">
                ${step.completed ? '<i class="fa-solid fa-check"></i>' : (idx + 1)}
            </div>
            <div class="step-content">
                <div class="step-text">
                    <div class="step-title">${step.title}</div>
                    <div class="step-desc">${step.desc}</div>
                </div>
                <button class="step-checkbox-btn" onclick="toggleTimelineStep('${step.id}', ${!step.completed})" title="Mark done">
                    <i class="fa-solid ${step.completed ? 'fa-square-check' : 'fa-square'}"></i>
                </button>
            </div>
        `;
        
        elTimelineFlow.appendChild(stepDiv);
    });
}

// Toggle Step
async function toggleTimelineStep(stepId, completedState) {
    if (!activeCaseId) return;
    
    try {
        const res = await fetch('/api/cases/update_step', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                case_id: activeCaseId,
                step_id: stepId,
                completed: completedState
            })
        });
        
        const data = await res.json();
        await refreshCases();
        await loadCase(activeCaseId);
    } catch (e) {
        console.error("Step toggle error", e);
    }
}

window.toggleTimelineStep = toggleTimelineStep;

// --- AI ADVISOR CHATBOT LOGIC ---

// Load Advisor Chat history into chat window
function loadAdvisorHistory(history) {
    elAdvisorMessages.innerHTML = '';
    if (history.length === 0) {
        elAdvisorMessages.innerHTML = `
            <div class="chat-placeholder">
                <i class="fa-solid fa-user-doctor placeholder-icon"></i>
                <h3>AI Cybercrime Advisor Support</h3>
                <p>Ask any questions about financial fraud, Section 91 CrPC notices, MHA helpline 1930, or legal recovery paths. Our AI advisor is ready to guide and counsel you.</p>
            </div>
        `;
        return;
    }

    history.forEach(turn => {
        appendAdvisorMessageBubble(turn.role, turn.content, turn.timestamp, turn.mode);
    });
    scrollAdvisorToBottom();
}

// Append bubble to advisor chat
function appendAdvisorMessageBubble(role, content, timestamp, mode) {
    const isAdvisor = role === 'advisor';
    
    const placeholder = elAdvisorMessages.querySelector('.chat-placeholder');
    if (placeholder) placeholder.remove();
    
    const wrapper = document.createElement('div');
    wrapper.className = `message-wrapper ${isAdvisor ? 'advisor-msg' : 'user-msg'}`;
    
    const date = new Date(timestamp);
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const modeBadge = (isAdvisor && mode) ? `<span class="bubble-mode-badge">${mode.toUpperCase()}</span>` : '';
    
    wrapper.innerHTML = `
        <div class="message-bubble">
            <div class="message-content">${escapeHTML(content)}</div>
            <div class="message-meta">
                <span class="message-role">${isAdvisor ? 'Advisor AI' : 'You'}</span>
                <span>•</span>
                <span>${timeStr}</span>
                ${modeBadge ? '<span>•</span>' + modeBadge : ''}
            </div>
        </div>
    `;
    
    elAdvisorMessages.appendChild(wrapper);
}

// Handle sending advisor message
async function handleSendAdvisorMessage(e) {
    e.preventDefault();
    if (!activeCaseId) return;
    
    const text = elAdvisorUserInput.value.trim();
    if (!text) return;
    
    // Clear textarea
    elAdvisorUserInput.value = '';
    elAdvisorUserInput.style.height = 'auto';
    
    // 1. Render user message bubble immediately
    const userTimestamp = new Date().toISOString();
    appendAdvisorMessageBubble('user', text, userTimestamp);
    scrollAdvisorToBottom();
    
    // 2. Show Typing Indicator
    elAdvisorTyping.style.display = 'flex';
    scrollAdvisorToBottom();
    
    try {
        const res = await fetch('/api/advisor/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                case_id: activeCaseId,
                message: text
            })
        });
        
        const data = await res.json();
        
        // 3. Hide Typing indicator
        elAdvisorTyping.style.display = 'none';
        
        if (data.error) {
            alert(data.error);
            return;
        }
        
        // 4. Render Advisor response
        const lastMsg = data.history[data.history.length - 1];
        appendAdvisorMessageBubble('advisor', lastMsg.content, lastMsg.timestamp, lastMsg.mode);
        
        // 5. Update local cache
        const caseRecord = cases.find(c => c.id === activeCaseId);
        if (caseRecord) {
            caseRecord.advisor_history = data.history;
        }
        
        scrollAdvisorToBottom();
    } catch (err) {
        elAdvisorTyping.style.display = 'none';
        console.error("Advisor chat error:", err);
    }
}

// Suggestion Chip global handler
window.askAdvisor = function(text) {
    elAdvisorUserInput.value = text;
    // Dispatch submit event
    const event = new Event('submit', { cancelable: true });
    elAdvisorForm.dispatchEvent(event);
};

function scrollAdvisorToBottom() {
    elAdvisorMessages.scrollTop = elAdvisorMessages.scrollHeight;
}

// --- UTILITIES & EXPORTS ---

// Copy text documents
window.copyDocument = function(preId) {
    const pre = document.getElementById(preId);
    if (!pre) return;
    
    navigator.clipboard.writeText(pre.textContent);
    
    const btn = pre.parentElement.previousElementSibling.querySelector('.btn-copy');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
    setTimeout(() => {
        btn.innerHTML = originalText;
    }, 1500);
};

// Golden Hour Tracker countdown calculation
function startGoldenHourTracker(dateStr, timeStr) {
    if (goldenHourInterval) clearInterval(goldenHourInterval);
    
    const txnDateTime = new Date(`${dateStr}T${timeStr}`);
    
    const updateTimer = () => {
        const now = new Date();
        const diffMs = now - txnDateTime;
        
        const limitMs = 24 * 60 * 60 * 1000;
        const timeRemaining = limitMs - diffMs;
        
        if (timeRemaining <= 0) {
            elTimer.textContent = "Expired (24h+)";
            elTimerFill.style.width = '0%';
            elTimerBadge.textContent = "Standard";
            elTimerBadge.className = 'badge mode-badge';
            clearInterval(goldenHourInterval);
        } else {
            const hours = Math.floor(timeRemaining / (1000 * 60 * 60));
            const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
            
            elTimer.textContent = `${hours}h ${String(minutes).padStart(2, '0')}m`;
            
            const fillPct = (timeRemaining / limitMs) * 100;
            elTimerFill.style.width = `${fillPct}%`;
            
            if (hours < 4) {
                elTimerBadge.textContent = "Critical";
                elTimerBadge.className = 'badge active-badge';
                elTimer.style.color = 'var(--accent-red)';
            } else {
                elTimerBadge.textContent = "Urgent";
                elTimerBadge.className = 'badge active-badge';
                elTimer.style.color = '';
            }
        }
    };
    
    updateTimer();
    goldenHourInterval = setInterval(updateTimer, 60000); 
}

// Download Case dossier
function downloadDossier() {
    if (!activeCaseId) return;
    
    const caseRecord = cases.find(c => c.id === activeCaseId);
    if (!caseRecord) return;
    
    // Format conversation history with Advisor
    let advisorLogs = "";
    if (caseRecord.advisor_history && caseRecord.advisor_history.length > 0) {
        caseRecord.advisor_history.forEach(m => {
            const role = m.role === 'user' ? 'VICTIM' : 'ADVISOR AI';
            advisorLogs += `[${role}]: ${m.content}\n`;
        });
    } else {
        advisorLogs = "[No consultation log recorded with Advisor]";
    }

    const reportText = `======================================================================
SCAMSHIELD RECOVERY DOSSIER - ID: ${activeCaseId.substring(0, 8).toUpperCase()}
Incident Filed On: ${caseRecord.created_at}
======================================================================

1. INCIDENT FACTS & DATA POINTS
-------------------------------
Victim Name: ${caseRecord.victim_name}
Victim Mobile: ${caseRecord.victim_phone}
Victim Email: ${caseRecord.victim_email}
Sender Bank: ${caseRecord.victim_bank}

Suspect UPI ID: ${caseRecord.scammer_upi || 'None'}
Suspect Bank: ${caseRecord.scammer_bank || 'None'}
Suspect Phone: ${caseRecord.scammer_phone || 'None'}
Suspect Phishing Link: ${caseRecord.scammer_link || 'None'}

Transaction Reference ID / UTR: ${caseRecord.txn_id}
Transaction Amount: INR ${caseRecord.amount}
Transaction Date/Time: ${caseRecord.txn_date} at ${caseRecord.txn_time}
Mode of Transfer: ${caseRecord.payment_method}

Description of Scam:
${caseRecord.story}

======================================================================
RECOVERY FILE A: Section 91 CrPC Police Application
======================================================================
${elPrePolice.textContent}

======================================================================
RECOVERY FILE B: Dispute Reverse Email to Sender Bank
======================================================================
${elPreSenderBank.textContent}

======================================================================
RECOVERY FILE C: Freeze Lien Request Email to Scammer Bank
======================================================================
${elPreReceiverBank.textContent}

======================================================================
RECOVERY FILE D: National Cyber Crime Portal Narrative Text
======================================================================
${elPrePortal.textContent}

======================================================================
RECOVERY FILE E: Consultation Logs with AI Advisor
======================================================================
${advisorLogs}
`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `ScamShield-Dossier-${activeCaseId.substring(0, 8)}.txt`;
    document.body.appendChild(a);
    a.click();
    
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Delete Case
async function handleDeleteCase() {
    if (!activeCaseId) return;
    if (!confirm("Are you sure you want to permanently delete this recovery record?")) return;
    
    try {
        const res = await fetch(`/api/cases/${activeCaseId}`, {
            method: 'DELETE'
        });
        const result = await res.json();
        
        if (result.status === 'success') {
            resetFormToNewCase();
            await refreshCases();
        }
    } catch (e) {
        console.error("Delete case error", e);
    }
}

// HTML Escaper
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
