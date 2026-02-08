const chatContainer = document.querySelector('.chat-container');
const messageArea = document.getElementById('messages-area');
const inputField = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const typingIndicator = document.getElementById('typing-indicator');

// Constants
const API_URL = 'http://localhost:3000/api/chat';
const STORAGE_KEY = 'tech_academy_chat_id';

// Helper: Generate ID
function generateConversationId() {
    return 'conv_' + Math.random().toString(36).substr(2, 9);
}

// Get or Create Conversation ID
let conversationId = localStorage.getItem(STORAGE_KEY);
if (!conversationId) {
    conversationId = generateConversationId();
    localStorage.setItem(STORAGE_KEY, conversationId);
}

// Show lead status indicator
let leadCaptured = false;
let userName = null;

function updateLeadStatus(stage, data) {
    const statusDiv = document.getElementById('leadStatus');

    // Check if lead captured (based on response data)
    if (data && data.leadCaptured) {
        leadCaptured = true;
        userName = data.leadData.name;
        statusDiv.innerHTML = `✅ Welcome, ${userName}!`;
        statusDiv.className = 'lead-status captured';
    } else {
        // If not full captured, show pending state
        // We could enable progress updates here if we had detailed stages in response
        statusDiv.innerHTML = '👤 Getting to know you...';
        statusDiv.className = 'lead-status pending';
    }
}


// Add Message to UI
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    // Map 'assistant' from backend to 'bot-message' class
    if (sender === 'assistant') sender = 'bot';

    messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');
    messageDiv.innerText = text;
    messageArea.appendChild(messageDiv);
    scrollToBottom();
}

// Scroll to Bottom
function scrollToBottom() {
    messageArea.scrollTop = messageArea.scrollHeight;
}

// Send Message Logic
async function sendMessage() {
    const text = inputField.value.trim();
    if (!text) return;

    // Add user message
    addMessage(text, 'user');
    inputField.value = '';

    // Disable send button
    sendBtn.disabled = true;

    // Show typing indicator
    typingIndicator.classList.remove('hidden');
    scrollToBottom();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, conversationId })
        });

        const data = await response.json();

        typingIndicator.classList.add('hidden');

        if (data.response) {
            addMessage(data.response, 'bot');
            updateLeadStatus(data.stage, data);
        } else {
            addMessage("⚠️ Sorry, something went wrong.", 'bot');
        }

    } catch (error) {
        console.error('Error:', error);
        typingIndicator.classList.add('hidden');
        addMessage("⚠️ Network error. Please try again.", 'bot');
    }

    sendBtn.disabled = false;
    inputField.focus();
}

// Handle Enter Key
inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Initial Welcome Message check - we do NOT send a welcome message locally anymore
// The bot flow starts with the *User's* first message or we can trigger a start
// But AGENT.md says: "When user sends their FIRST message (anything...) -> Bot asks for NAME"
// So we wait for user to type "Hi" or anything.
// Optionally, we could have a "Start" button, but the UI has an input field.
// We can display a gentle prompt to start.
window.onload = function () {
    // If empty history, maybe show a hint?
    // Actually, let's just let the user type "Hi"
};
