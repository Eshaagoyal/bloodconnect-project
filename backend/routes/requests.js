const express = require("express");
const router = express.Router();
const Request = require("../models/Request");

// ✅ Create new request
router.post("/", async (req, res) => {
  try {
    const {
      name,
      age,
      blood,
      units,
      component,
      plasmaType,
      urgency,
      location,
    } = req.body;

    // Basic validation
    if (!name || !blood || !units || !component || !location) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newRequest = new Request({
      name,
      age,
      blood,
      units,
      component,
      plasmaType,
      urgency,
      location,
      date: new Date(),
      status: "Pending",
    });

    await newRequest.save();
    res.status(201).json({ message: "Request submitted successfully" });
  } catch (err) {
    console.error("Error saving request:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Get all requests
router.get("/", async (req, res) => {
  try {
    const requests = await Request.find().sort({ date: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Error fetching requests" });
  }
});

module.exports = router;
