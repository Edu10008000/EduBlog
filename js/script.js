// --- CONFIGURACIÓN DE LLAVES ---
const GROQ_API_KEY = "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";
const EMAILJS_PUBLIC_KEY = "xHMHhfN0CROwCEswK";
const EMAILJS_SERVICE_ID = "service_zywchbn";
const EMAILJS_TEMPLATE_ID = "template_uaoaedc";

// Inicializar EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

// --- LÓGICA DEL CHAT (ABRIR/CERRAR) ---
const chatIcon = document.getElementById('chat-icon');
const chatContainer = document.getElementById('chat-container');
const closeChat = document.getElementById('close-chat');
const userInput = document.getElementById('user-input');

chatIcon.onclick = () => {
    chatContainer.classList.toggle('hidden');
    if (!chatContainer.classList.contains('hidden')) {
        userInput.focus(); // Esto permite escribir inmediatamente
    }
};

closeChat.onclick = () => chatContainer.classList.add('hidden');

// --- LÓGICA DE SUSCRIPCIÓN (EMAILJS) ---
const subForm = document.getElementById('contact-form');
const subMessage = document.getElementById('sub-message');

subForm.onsubmit = (e) => {
    e.preventDefault();
    const btn = document.getElementById('sub-btn');
    btn.innerText = "Enviando...";

    emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, subForm)
        .then(() => {
            subMessage.style.color = "green";
            subMessage.innerText = "¡Bienvenido! Revisa tu correo pronto.";
            subForm.reset();
            btn.innerText = "Suscribirse";
        }, (err) => {
            subMessage.style.color = "red";
            subMessage.innerText = "Error al suscribirse. Intenta de nuevo.";
            btn.innerText = "Suscribirse";
        });
};

// --- LÓGICA CHATBOT (GROQ) ---
const chatWindow = document.getElementById('chat-window');
const sendBtn = document.getElementById('send-btn');

const context = `Eres el asistente del blog de Eduardo.
Sobre Eduardo: Estudiante de ingeniería en sistemas de Cunduacán, Tabasco. Le gustan los algoritmos y la programación.
Sobre el Viaje:
- Cancún: Mar turquesa, arena blanca, zona hotelera.
- Isla Mujeres: Llegó en ferry. Playa Norte es tranquila y se ve Cancún. Del otro lado es mar abierto. NO usó carritos de golf; caminó y recorrió la isla disfrutando el viento.
Responde de forma entusiasta y breve. Si preguntan algo que no esté aquí, di que no tienes esa información.`;

function showTyping() {
    const div = document.createElement('div');
    div.id = 'typing';
    div.className = 'mensaje bot';
    div.innerHTML = '<div class="typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>';
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function getChatResponse(text) {
    renderMsg(text, 'user');
    userInput.value = '';
    showTyping();

    try {
        const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [{role: "system", content: context}, {role: "user", content: text}]
            })
        });
        const data = await resp.json();
        document.getElementById('typing').remove();
        renderMsg(data.choices[0].message.content, 'bot');
    } catch (e) {
        if(document.getElementById('typing')) document.getElementById('typing').remove();
        renderMsg("Error al conectar con el asistente.", 'bot');
    }
}

function renderMsg(text, type) {
    const d = document.createElement('div');
    d.className = `mensaje ${type}`;
    d.innerText = text;
    chatWindow.appendChild(d);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

sendBtn.onclick = () => userInput.value.trim() && getChatResponse(userInput.value);

userInput.onkeypress = (e) => {
    if (e.key === 'Enter') {
        sendBtn.onclick();
    }
};


