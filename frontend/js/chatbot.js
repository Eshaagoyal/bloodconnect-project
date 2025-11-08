/*************************************************
 * chatbot.js — Auto-Injected Smart Chatbot (Visible Everywhere)
 *************************************************/

document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "http://localhost:5000/api/chatbot";

  /* 🧩 STEP 1: Inject Chatbot HTML if not present */
  if (!document.querySelector(".chatbot-container")) {
    const chatbotHTML = `
      <div class="chatbot-container">
        <button class="chatbot-btn">💬</button>
        <div class="chatbot-box">
          <div class="chatbot-header">
            <h4>BloodConnect Assistant</h4>
          </div>
          <div id="chat-messages" class="chatbot-messages">
            <div class="msg bot">👋 Hi! I’m your BloodConnect Assistant. Ask me anything like “find donors” or “request help”.</div>
          </div>
          <div class="chatbot-input">
            <input type="text" id="chat-input" placeholder="Type your question..." />
            <button id="chat-send">➤</button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", chatbotHTML);
  }

  /* 🧩 STEP 2: Inject Chatbot CSS Dynamically */
  if (!document.getElementById("chatbot-styles")) {
    const style = document.createElement("style");
    style.id = "chatbot-styles";
    style.innerHTML = `
      .chatbot-container {
        position: fixed;
        bottom: 25px;
        right: 25px;
        z-index: 9999;
      }
      .chatbot-btn {
        background: linear-gradient(135deg, #e11d48, #9333ea);
        color: #fff;
        border: none;
        border-radius: 50%;
        width: 55px;
        height: 55px;
        font-size: 1.4rem;
        cursor: pointer;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
      }
      .chatbot-box {
        display: none;
        flex-direction: column;
        justify-content: space-between;
        position: absolute;
        bottom: 70px;
        right: 0;
        width: 320px;
        height: 430px;
        background: #fff;
        border-radius: 16px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        overflow: hidden;
      }
      .chatbot-box.open {
        display: flex;
        animation: fadeIn 0.3s ease;
      }
      .chatbot-header {
        background: #dc2626;
        color: white;
        text-align: center;
        padding: 10px;
        font-weight: bold;
      }
      .chatbot-messages {
        flex: 1;
        overflow-y: auto;
        padding: 10px;
      }
      .msg {
        margin-bottom: 10px;
        padding: 8px 10px;
        border-radius: 12px;
        line-height: 1.4;
      }
      .msg.user {
        background: #f3f4f6;
        align-self: flex-end;
      }
      .msg.bot {
        background: #fce7f3;
        border-left: 4px solid #dc2626;
      }
      .chatbot-input {
        display: flex;
        border-top: 1px solid #ddd;
      }
      .chatbot-input input {
        flex: 1;
        padding: 8px;
        border: none;
        outline: none;
      }
      .chatbot-input button {
        background: #dc2626;
        color: white;
        border: none;
        padding: 8px 14px;
        cursor: pointer;
        font-size: 1.1rem;
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: scale(0.9); }
        to { opacity: 1; transform: scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  /* 🧩 STEP 3: Setup Logic After Injection */
  const chatbotBtn = document.querySelector(".chatbot-btn");
  const chatbotBox = document.querySelector(".chatbot-box");
  const chatInput = document.querySelector("#chat-input");
  const sendBtn = document.querySelector("#chat-send");
  const chatMessages = document.querySelector("#chat-messages");

  // Generate or retrieve session ID for memory
  let sessionId = localStorage.getItem("chatSessionId");
  if (!sessionId) {
    sessionId = "session-" + Date.now();
    localStorage.setItem("chatSessionId", sessionId);
  }

  // Toggle chatbot open/close
  chatbotBtn.addEventListener("click", () => {
    chatbotBox.classList.toggle("open");
  });

  // Function to add messages to chat window
  function addMessage(sender, text) {
    const msg = document.createElement("div");
    msg.className = sender === "user" ? "msg user" : "msg bot";
    msg.textContent = text;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Send message to backend
  async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    addMessage("user", message);
    chatInput.value = "";

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId }),
      });

      const data = await res.json();
      addMessage("bot", data.reply);

      // Handle navigation redirections based on chatbot response
      const lowerReply = data.reply.toLowerCase();
      if (lowerReply.includes("request help")) {
        setTimeout(() => window.location.href = "request-help.html", 1500);
      } else if (lowerReply.includes("find donor")) {
        setTimeout(() => window.location.href = "find-donor.html", 1500);
      } else if (lowerReply.includes("hospital dashboard")) {
        setTimeout(() => window.location.href = "hospital-dashboard.html", 1500);
      }
    } catch (err) {
      console.error("Chatbot error:", err);
      addMessage("bot", "⚠️ Unable to connect. Please try again later.");
    }
  }

  // Send on button click
  sendBtn.addEventListener("click", sendMessage);

  // Send on pressing Enter key
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });
});
