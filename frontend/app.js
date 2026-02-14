const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const messages = document.getElementById('messages');
let sessionId = null;

function addMessage(text, role, sources = []) {
    const div = document.createElement('div');
    div.className = `message ${role}`;
    let html = `<p>${text}</p>`;
    if (sources.length > 0) {
        html += '<div class="sources">Sources: ' +
            sources.map(s => s.url ? `<a href="${s.url}" target="_blank">${s.title}</a>` : s.title).join(', ') +
            '</div>';
    }
    div.innerHTML = html;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    input.value = '';

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, session_id: sessionId }),
        });
        const data = await res.json();
        sessionId = data.session_id;
        addMessage(data.reply, 'assistant', data.sources);
    } catch (err) {
        addMessage('Erreur de connexion au serveur.', 'assistant');
    }
});
