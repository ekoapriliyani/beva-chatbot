document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const themeToggle = document.getElementById('theme-toggle');

    // Toggle Dark Mode
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    });

    // Maintain the conversation history array
    const conversation = [];

    // Helper function to append a message to the chat box
    function appendMessage(role, text) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', role); // e.g., 'user' or 'model'
        
        // Parse Markdown hanya untuk respons model
        if (role === 'model') {
            messageDiv.innerHTML = marked.parse(text);
        } else {
            messageDiv.textContent = text;
        }
        
        chatBox.appendChild(messageDiv);
        // Auto-scroll to the bottom of the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
        
        return messageDiv;
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const text = userInput.value.trim();
        if (!text) return;

        // 1. Add user's message to UI and conversation state
        appendMessage('user', text);
        conversation.push({ role: 'user', text });
        userInput.value = '';

        // 2. Show temporary loading animation
        const thinkingDiv = document.createElement('div');
        thinkingDiv.classList.add('message', 'model');
        thinkingDiv.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
        chatBox.appendChild(thinkingDiv);
        chatBox.scrollTop = chatBox.scrollHeight;

        try {
            // 3. Send POST request to your backend
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ conversation })
            });

            const data = await response.json();

            // 4. Handle response and replace "Thinking..." message
            if (response.ok && data.result) {
                // Gunakan innerHTML agar elemen hasil Markdown ter-render
                thinkingDiv.innerHTML = marked.parse(data.result);
                conversation.push({ role: 'model', text: data.result });
            } else {
                throw new Error(data.error || 'No result received');
            }
        } catch (error) {
            console.error('Chat error:', error);
            // 5. If an error occurs, update the UI and remove the failed attempt from history
            thinkingDiv.textContent = 'Sorry, failed to get response from server.';
            conversation.pop(); // Remove the user message so it's not sent on the next successful retry
        }
    });
});