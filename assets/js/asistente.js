/**
 * assets/js/asistente.js
 * Gestión del Asistente Virtual Zenny
 */

document.addEventListener('DOMContentLoaded', () => {
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const iconOpen = document.getElementById('icon-open');
    const iconClose = document.getElementById('icon-close');

    // 1. ESTADO INICIAL: Asegurar que el chat esté cerrado al cargar la página
    if (chatWindow) {
        chatWindow.classList.add('hidden');
    }

    // 2. ABRIR / CERRAR VENTANA
    if (chatToggle) {
        chatToggle.addEventListener('click', (e) => {
            // Evitamos que el clic se propague a otros elementos del DOM
            e.stopPropagation(); 
            
            const isHidden = chatWindow.classList.toggle('hidden');
            
            // Sincronización de iconos (Hamburguesa/Mensaje vs Aspa)
            if (isHidden) {
                iconOpen.classList.remove('hidden');
                iconClose.classList.add('hidden');
            } else {
                iconOpen.classList.add('hidden');
                iconClose.classList.remove('hidden');
                // Al abrir, hacemos foco en el input para mejorar la UX
                chatInput.focus();
            }
        });
    }

    // 3. ENVIAR MENSAJE
    if (chatForm) {
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            
            if (!text) return;

            // Añadir mensaje del usuario a la pantalla
            appendMsg('user', text);
            chatInput.value = '';

            // Mostrar indicador de carga "Escribiendo..."
            const botMsg = appendMsg('bot', 'Zenny está pensando...');

            try {
                // Conexión con el backend PHP
                const res = await fetch('api/routes/atencion/asistente.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: text })
                });

                if (!res.ok) throw new Error('Error en la respuesta del servidor');

                const data = await res.json();
                
                // Actualizamos el mensaje burbuja con la respuesta real
                botMsg.textContent = data.reply || "He recibido tu mensaje, ¿en qué más puedo ayudarte?";

            } catch (err) {
                console.error("Error Asistente:", err);
                botMsg.textContent = "Lo siento, mi conexión ha fallado. Por favor, inténtalo de nuevo en unos momentos.";
            }
        });
    }

    /**
     * Función auxiliar para crear burbujas de chat
     * @param {string} role - 'user' o 'bot'
     * @param {string} text - Contenido del mensaje
     */
    function appendMsg(role, text) {
        const wrapper = document.createElement('div');
        wrapper.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`;
        
        const bubble = document.createElement('div');
        
        // Estilos diferenciados por rol (Siguiendo el diseño Zen)
        if (role === 'user') {
            bubble.className = 'bg-blue-600 text-white p-3 rounded-2xl rounded-tr-none max-w-[85%] font-bold shadow-md text-xs';
        } else {
            bubble.className = 'bg-white p-3 rounded-2xl rounded-tl-none max-w-[85%] font-medium border border-slate-100 shadow-sm text-slate-600 text-xs';
        }
        
        bubble.textContent = text;
        wrapper.appendChild(bubble);
        
        if (chatMessages) {
            chatMessages.appendChild(wrapper);
            // Auto-scroll hacia el último mensaje
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        return bubble;
    }
});