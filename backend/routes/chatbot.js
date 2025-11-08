// routes/chatbot.js — Smart Offline NLP Chatbot (No API key needed)
const express = require("express");
const router = express.Router();
const { NlpManager } = require("node-nlp");

// 🧠 Create NLP Manager
const manager = new NlpManager({ languages: ["en"], forceNER: true });

// =============================
// 🩸 TRAINING PHASE
// =============================

// --- Greetings ---
manager.addDocument("en", "hello", "greet");
manager.addDocument("en", "hi", "greet");
manager.addDocument("en", "hey there", "greet");
manager.addAnswer("en", "greet", "👋 Hi there! How can I help you today?");
manager.addAnswer("en", "greet", "Hello! How can I assist you with BloodConnect?");

// --- Donor related ---
manager.addDocument("en", "find donor", "find_donor");
manager.addDocument("en", "search donor", "find_donor");
manager.addDocument("en", "how can I find blood donor", "find_donor");
manager.addDocument("en", "show donors near me", "find_donor");
manager.addAnswer(
  "en",
  "find_donor",
  "🩸 You can find donors here: [Find Donors →](find-donor.html)"
);

// --- Request Help ---
manager.addDocument("en", "request blood", "request_help");
manager.addDocument("en", "need blood urgently", "request_help");
manager.addDocument("en", "how to request help", "request_help");
manager.addDocument("en", "where can I request blood", "request_help");
manager.addAnswer(
  "en",
  "request_help",
  "🚨 You can request blood here: [Request Help →](request-help.html)"
);

// --- Hospital Dashboard ---
manager.addDocument("en", "hospital dashboard", "hospital_dashboard");
manager.addDocument("en", "open hospital dashboard", "hospital_dashboard");
manager.addDocument("en", "hospital section", "hospital_dashboard");
manager.addAnswer(
  "en",
  "hospital_dashboard",
  "🏥 Access the Hospital Dashboard here: [Hospital Dashboard →](hospital-dashboard.html)"
);

// --- Events / Camps ---
manager.addDocument("en", "show events", "events");
manager.addDocument("en", "blood donation camp", "events");
manager.addDocument("en", "donation camp", "events");
manager.addDocument("en", "find blood camps", "events");
manager.addAnswer("en", "events", "📅 View upcoming donation events: [Events →](events.html)");

// --- About ---
manager.addDocument("en", "about bloodconnect", "about");
manager.addDocument("en", "what is bloodconnect", "about");
manager.addDocument("en", "tell me about bloodconnect", "about");
manager.addAnswer(
  "en",
  "about",
  "ℹ️ BloodConnect is a community network connecting donors, hospitals, and patients to make blood donation easier and faster."
);

// --- Thanks ---
manager.addDocument("en", "thank you", "thanks");
manager.addDocument("en", "thanks", "thanks");
manager.addAnswer("en", "thanks", "😊 You're welcome! Always here to help.");

// --- Help ---
manager.addDocument("en", "help", "help");
manager.addDocument("en", "what can you do", "help");
manager.addAnswer(
  "en",
  "help",
  "💡 You can ask me things like:\n- Find donors nearby\n- Request blood help\n- Access hospital dashboard\n- View donation events"
);

// Train once on server start
(async () => {
  console.log("🧠 Training BloodConnect Chatbot...");
  await manager.train();
  manager.save();
  console.log("✅ Chatbot ready!");
})();

// =============================
// 🗣️ Chat Endpoint
// =============================
router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.json({ reply: "⚠️ Please enter a message." });
    }

    const response = await manager.process("en", message);
    const reply =
      response.answer ||
      "🤖 Sorry, I didn’t understand that. Try asking about donors, hospitals, or requests.";

    res.json({ reply });
  } catch (error) {
    console.error("Chatbot error:", error);
    res.json({ reply: "⚠️ Local error while generating response." });
  }
});

module.exports = router;
