document.addEventListener('DOMContentLoaded', () => {
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const iconOpen = document.getElementById('icon-open');
    const iconClose = document.getElementById('icon-close');

    // Abrir/Cerrar ventana
    chatToggle.addEventListener('click', () => {
        chatWindow.classList.toggle('hidden');
        iconOpen.classList.toggle('hidden');
        iconClose.classList.toggle('hidden');
    });

    // Enviar mensaje
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;

        // Añadir mensaje usuario
        appendMsg('user', text);
        chatInput.value = '';

        // Indicador de carga
        const botMsg = appendMsg('bot', 'Escribiendo...');

        try {
            const res = await fetch('api/routes/atencion/asistente.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            botMsg.textContent = data.reply;
        } catch (err) {
            botMsg.textContent = "Lo siento, Zenny no está disponible ahora mismo.";
        }
    });

    function appendMsg(role, text) {
        const wrapper = document.createElement('div');
        wrapper.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'}`;
        
        const bubble = document.createElement('div');
        bubble.className = role === 'user' 
            ? 'bg-blue-600 text-white p-3 rounded-2xl rounded-tr-none max-w-[85%] font-bold shadow-md'
            : 'bg-white p-3 rounded-2xl rounded-tl-none max-w-[85%] font-medium border border-slate-100 shadow-sm';
        
        bubble.textContent = text;
        wrapper.appendChild(bubble);
        chatMessages.appendChild(wrapper);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return bubble;
    }
});