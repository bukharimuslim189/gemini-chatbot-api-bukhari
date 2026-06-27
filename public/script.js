const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');

let conversation = [];

form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversation.push({ role: 'user', text: userMessage });

  input.value = '';
  setFormEnabled(false);

  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || 'Failed to get response from server.');
    }

    const botReply = data.result && data.result.trim()
      ? data.result.trim()
      : 'Sorry, no response received.';

    conversation.push({ role: 'model', text: botReply });
    updateMessage(thinkingMessage, botReply);
  } catch (error) {
    const fallbackMessage = error.message || 'Failed to get response from server.';
    updateMessage(thinkingMessage, fallbackMessage);
  } finally {
    setFormEnabled(true);
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  scrollToBottom();
  return msg;
}

function updateMessage(element, text) {
  element.textContent = text;
  scrollToBottom();
}

function setFormEnabled(isEnabled) {
  input.disabled = !isEnabled;
  submitButton.disabled = !isEnabled;
}

function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}
