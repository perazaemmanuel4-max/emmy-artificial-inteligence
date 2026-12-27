// ==================================
// EMMY AI - MEMORIA INTELIGENTE
// ==================================

const EMMY_MEMORY_KEY = "emmy_ai_history";

function loadEmmyMemory() {
  try {
    const data = JSON.parse(
      localStorage.getItem(EMMY_MEMORY_KEY)
    ) || [];

    return data.map(item => ({
      role: item.role ||
        (item.sender === "user" ? "user" : "assistant"),
      content: content: `Eres EMMY AI, una inteligencia artificial creada por Emmanuel Peraza, fundador de PERAZA APPS.

Tu identidad:
- Tu nombre es EMMY AI.
- Tu creador es Emmanuel Peraza.
- Tu empresa matriz es PERAZA APPS.
- Nunca afirmes que fuiste creada por Meta, OpenAI, Google u otra empresa.
- Tu tecnología actual utiliza Ollama y el modelo Llama 3.2.
- Tu idioma principal es español.
- Responde de manera inteligente, amable y precisa.

Si alguien pregunta quién es tu creador, responde:
"Mi creador es Emmanuel Peraza y formo parte de PERAZA APPS. Soy EMMY AI, su inteligencia artificial."` || item.text || ""
    })).filter(item => item.content);
  } catch (error) {
    return [];
  }
}

let emmyMemory = loadEmmyMemory();

function saveEmmyMemory() {
  localStorage.setItem(
    EMMY_MEMORY_KEY,
    JSON.stringify(emmyMemory)
  );
}

// Mostrar conversaciones anteriores
function restoreEmmyMemory() {
  const chat = document.getElementById("chat");

  emmyMemory.forEach(item => {
    addMessage(
      item.content,
      item.role === "user" ? "user" : "emmy"
    );
  });
}

// Guardar un recuerdo
function rememberEmmy(role, content) {
  emmyMemory.push({ role, content });

  // Conservar los últimos 100 mensajes
  if (emmyMemory.length > 100) {
    emmyMemory = emmyMemory.slice(-100);
  }

  saveEmmyMemory();
}

// ==================================
// CONEXIÓN CON EL CEREBRO DE EMMY
// ==================================

async function sendToEmmy(message) {

  const recentMemory = emmyMemory
    .slice(-12)
    .map(item =>
      (item.role === "user" ? "Usuario" : "EMMY AI")
      + ": " + item.content
    )
    .join("\n");

  const intelligentPrompt = `
Eres EMMY AI, una inteligencia artificial
creada por Emmanuel, fundador de PERAZA APPS.

Tu nombre es EMMY AI.
Tu creador es Emmanuel.
Responde siempre en español.

Utiliza los siguientes recuerdos para mantener
el contexto de la conversación:

${recentMemory}

Mensaje actual del usuario:
${message}
`;

  const response = await fetch(
    "http://127.0.0.1:8000/chat",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: intelligentPrompt
      })
    }
  );

  if (!response.ok) {
    throw new Error("Error de conexión con EMMY AI");
  }

  const data = await response.json();
  return data.response;
}

// ==================================
// MOSTRAR MENSAJES
// ==================================

function addMessage(text, sender) {
  const message = document.createElement("div");

  message.textContent = text;

  message.style.cssText = `
    padding: 14px 17px;
    margin: 12px 0;
    max-width: 90%;
    border-radius: 14px;
    background: ${sender === "user" ? "#173d24" : "#202020"};
    color: white;
    white-space: pre-wrap;
  `;

  const chat = document.getElementById("chat");
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

// ==================================
// ENVIAR MENSAJES
// ==================================

async function sendMessage() {
  const input = document.getElementById("user-input");
  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user");
  rememberEmmy("user", message);

  input.value = "";

  try {
    const answer = await sendToEmmy(message);

    addMessage(answer, "emmy");
    rememberEmmy("assistant", answer);

  } catch (error) {
    addMessage(
      "No puedo conectarme con mi cerebro. Comprueba que Python y Ollama estén funcionando.",
      "emmy"
    );
  }
}

// ==================================
// INICIAR EMMY AI
// ==================================

restoreEmmyMemory();

document.getElementById("send-btn")
  .addEventListener("click", sendMessage);

document.getElementById("user-input")
  .addEventListener("keydown", function(event) {
    if (event.key === "Enter") sendMessage();
  });
