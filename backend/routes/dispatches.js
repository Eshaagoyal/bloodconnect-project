const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// ✅ Dispatch Schema
const DispatchSchema = new mongoose.Schema({
  patientName: String,
  hospital: String,
  bloodType: String,
  component: String,
  units: Number,
  date: { type: Date, default: Date.now },
});

// ✅ Use existing model if already compiled
const Dispatch = mongoose.models.Dispatch || mongoose.model("Dispatch", DispatchSchema);

// ✅ Import or reuse Request and Stock models safely
const Request =
  mongoose.models.Request ||
  mongoose.model(
    "Request",
    new mongoose.Schema({
      name: String,
      blood: String,
      units: Number,
      component: String,
      plasmaType: String,
      urgency: String,
      location: String,
      timestamp: Date,
    })
  );

const Stock =
  mongoose.models.Stock ||
  mongoose.model(
    "Stock",
    new mongoose.Schema({
      hospital: String,
      bloodType: String,
      component: String,
      plasmaType: String,
      units: Number,
      expiry: Date,
    })
  );

// 🔹 Get all dispatch records
router.get("/", async (req, res) => {
  try {
    const dispatches = await Dispatch.find().sort({ date: -1 });
    res.json(dispatches);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// 🔹 Add new dispatch + sync hospital stock & requests
router.post("/", async (req, res) => {
  try {
    const { patientName, hospital, bloodType, component, units, date } = req.body;
    if (!patientName || !hospital || !bloodType || !component || !units)
      return res.status(400).json({ message: "Missing required fields" });

    // 1️⃣ Create dispatch record
    const newDispatch = new Dispatch({
      patientName,
      hospital,
      bloodType,
      component,
      units,
      date: date || new Date(),
    });
    await newDispatch.save();

    // 2️⃣ Deduct from stock
    const stockItem = await Stock.findOne({
      hospital,
      bloodType,
      component,
    });

    if (stockItem) {
      stockItem.units = Math.max(0, stockItem.units - units);
      await stockItem.save();
    }

    // 3️⃣ Mark related request as fulfilled (same blood & component)
    const matchedRequest = await Request.findOne({
      blood: bloodType,
      component,
    });

    if (matchedRequest) {
      await Request.deleteOne({ _id: matchedRequest._id });
    }

    res.status(201).json({
      message: "Dispatch recorded, stock synced & request fulfilled.",
      dispatch: newDispatch,
    });
  } catch (err) {
    console.error("Dispatch error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
