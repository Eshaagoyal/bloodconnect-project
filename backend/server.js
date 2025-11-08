/*************************************************
 * server.js — BloodConnect Backend (Stable Build)
 *************************************************/

// ✅ Load environment variables
require("dotenv").config();

// ✅ Core imports
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

// ✅ Initialize express app
const app = express();

// ✅ CORS — Allow frontend (localhost & 127)
app.use(
  cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json()); // Parse JSON request bodies

/*************************************************
 * 🩸 MongoDB Connection (Safe & Modern)
 *************************************************/
const mongoURI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bloodconnect";

mongoose
  .connect(mongoURI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

/*************************************************
 * 🧩 Base Route (For Testing)
 *************************************************/
app.get("/", (req, res) => {
  res.send("🚀 BloodConnect backend is running successfully!");
});

/*************************************************
 * 📦 Import Routes
 *************************************************/
const authRoutes = require("./routes/auth");
const donorRoutes = require("./routes/donors");
const requestRoutes = require("./routes/requests");
const dispatchRoutes = require("./routes/dispatches");
const eventRoutes = require("./routes/events");
const chatbotRoutes = require("./routes/chatbot");

/*************************************************
 * 🧭 Route Middleware
 *************************************************/
app.use("/api", authRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/dispatches", dispatchRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/chatbot", chatbotRoutes);

/*************************************************
 * 🚀 Start Server
 *************************************************/
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🔥 Server running on http://localhost:${PORT}`);
});
