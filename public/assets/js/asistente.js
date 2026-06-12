/**
 * assets/js/asistente.js
 * Gestión del Asistente Virtual Zenny para AutoZen
 * ------------------------------------------------
 * Controla la apertura, cierre y comunicación con la IA
 * evita conflictos con la carga dinámica de vehículos
 */

document.addEventListener('DOMContentLoaded', () => {
    // Seleccionamos todos los elementos necesarios del DOM
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const iconOpen = document.getElementById('icon-open');
    const iconClose = document.getElementById('icon-close');

    /**
     * 1. CONFIGURACIÓN DE SEGURIDAD INICIAL
     */
    if (chatWindow) {
        chatWindow.classList.add('hidden'); // Ocultamos por clase (Tailwind)
        chatWindow.style.display = 'none';   // Ocultamos por estilo (Fuerza bruta)
    }

    /**
     * 2. LÓGICA DE APERTURA Y CIERRE (El interruptor)
     * ----------------------------------------------
     * Aquí manejamos el clic en el botón circular.
     */
    if (chatToggle) {
        chatToggle.addEventListener('click', (e) => {
            e.stopPropagation(); 
            
            const isNowHidden = chatWindow.classList.toggle('hidden');
            
            if (isNowHidden) {
                chatWindow.style.display = 'none';   
                iconOpen.classList.remove('hidden'); 
                iconClose.classList.add('hidden');    
            } else {
                chatWindow.style.display = 'flex';   
                iconOpen.classList.add('hidden');    
                iconClose.classList.remove('hidden'); 
                
                setTimeout(() => chatInput.focus(), 100);
            }
        });
    }

    /**
     * 3. GESTIÓN DE ENVÍO DE MENSAJES
     * -------------------------------
     * Capturamos el formulario para que la página no se recargue al dar a Enter.
     */
    if (chatForm) {
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            
            // Si el usuario no ha escrito nada, no hacemos nada
            if (!text) return;

            // Pintamos el mensaje del usuario en la pantalla
            appendMsg('user', text);
            chatInput.value = ''; // Limpiamos el campo de escritura

            // Creamos una burbuja temporal de "pensando..."
            const botMsg = appendMsg('bot', 'Zenny está pensando...');

            try {
                // Llamada al backend de PHP donde reside la lógica de la IA
                const res = await fetch('../../api/routes/atencion/asistente.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: text })
                });

                if (!res.ok) throw new Error('Error de conexión');

                const data = await res.json();
                
                // Reemplazamos el "pensando..." por la respuesta real de Zenny
                botMsg.textContent = data.reply || "He recibido tu mensaje, ¿en qué puedo ayudarte?";

            } catch (err) {
                console.error("Fallo en Asistente:", err);
                botMsg.textContent = "Ups, parece que mi conexión se ha cortado. ¿Podrías repetirlo?";
            }
        });
    }

    /**
     * FUNCIÓN AUXILIAR: appendMsg
     * ---------------------------
     * Esta función elabora las burbujas de texto en el HTML sobre la marcha.
     */
    function appendMsg(role, text) {
        const wrapper = document.createElement('div');
        // Usamos animaciones de entrada suaves (animate-in)
        wrapper.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`;
        
        const bubble = document.createElement('div');
        
        // Estilo visual según quién hable (Azul para usuario, Blanco para Zenny)
        if (role === 'user') {
            bubble.className = 'bg-blue-600 text-white p-3 rounded-2xl rounded-tr-none max-w-[85%] font-bold shadow-md text-xs';
        } else {
            bubble.className = 'bg-white p-3 rounded-2xl rounded-tl-none max-w-[85%] font-medium border border-slate-100 shadow-sm text-slate-600 text-xs';
        }
        
        bubble.textContent = text;
        wrapper.appendChild(bubble);
        
        if (chatMessages) {
            chatMessages.appendChild(wrapper);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        return bubble;
    }
});