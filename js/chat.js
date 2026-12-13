/* =========================================================
   CrisnRizz 86st - chat.js
   The front end of "Ask my AI".
   For now the replies are fake (see getReply at the bottom).
   ========================================================= */

/* 1. FIND THE ELEMENTS WE NEED
   getElementById looks up an element by its id="..." in the HTML. */
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const suggestionsBox = document.getElementById('chat-suggestions');

/* 2. STATE
   history remembers the whole conversation. Later it is sent to the
   backend so the AI knows what was said before.
   (The role "assistant" is the name AI services use for the AI side.) */
const history = [];
let isWaiting = false;   // true while we wait for a reply


/* 3. SHOWING MESSAGES */

// Adds one bubble to the chat. role is "user" or "ai" (used as a CSS class).
function addMessage(role, text) {
    const bubble = document.createElement('div');
    bubble.classList.add('message', role);

    // textContent treats the text as plain text only. innerHTML would
    // run any HTML or script a visitor types: a security hole (XSS).
    bubble.textContent = text;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;   // scroll to newest
    return bubble;
}

// The three animated dots shown while the AI "thinks"
function showTyping() {
    const bubble = document.createElement('div');
    bubble.classList.add('message', 'ai', 'typing');
    bubble.innerHTML = '<span></span><span></span><span></span>';  // our own fixed HTML: safe

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return bubble;   // returned so we can remove it later
}

// Locks or unlocks the input so nobody sends a second message mid-reply
function setWaiting(state) {
    isWaiting = state;
    chatInput.disabled = state;
    chatSend.disabled = state;
}


/* 4. SENDING A MESSAGE */
async function sendMessage(text) {
    text = text.trim();                  // remove spaces at both ends
    if (!text || isWaiting) return;      // ignore empty messages

    suggestionsBox.hidden = true;        // hide the starter questions
    setWaiting(true);

    addMessage('user', text);
    history.push({ role: 'user', content: text });
    chatInput.value = '';

    const typing = showTyping();

    try {
        const reply = await getReply(history);   // wait for the answer
        typing.remove();
        addMessage('ai', reply);
        history.push({ role: 'assistant', content: reply });
    } catch (error) {
        console.error(error);            // details for you in the F12 Console
        typing.remove();
        addMessage('ai', 'Sorry, something went wrong. Please try again in a moment.');
    } finally {
        setWaiting(false);               // runs whether it worked or failed
        chatInput.focus();               // put the cursor back in the box
    }
}


/* 5. EVENTS */

// Pressing Enter or clicking Send submits the form
chatForm.addEventListener('submit', (event) => {
    event.preventDefault();              // stops the browser reloading the page
    sendMessage(chatInput.value);
});

// Clicking a starter question sends its text
suggestionsBox.querySelectorAll('.suggestion').forEach((button) => {
    button.addEventListener('click', () => sendMessage(button.textContent));
});

// First message when the page loads
addMessage(
    'ai',
    "Hello, I am the AI version of Cris. I can tell you about my skills, " +
    "projects and experience. What would you like to know?"
);


/* 6. THE REPLY (PLACEHOLDER)
   This is the ONLY function that changes when we connect the real AI.
   Later it will send `history` to our backend with fetch() and return
   the answer. For now it waits a moment and returns a fixed message. */
const CHAT_API_URL = 'https://cris-chat.00cris00smp.workers.dev';

async function getReply(history) {
    const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
    });

    // Daily limit (429) or capacity reached (503): show the friendly message
    if (response.status === 429 || response.status === 503) {
        const data = await response.json();
        return data.reply;
    }

    if (!response.ok) throw new Error('Server answered with status ' + response.status);

    const data = await response.json();
    return data.reply;
}