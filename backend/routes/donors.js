const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// ✅ Donor Model
const Donor =
  mongoose.models.Donor ||
  mongoose.model(
    "Donor",
    new mongoose.Schema({
      name: String,
      email: String,
      phone: String,
      blood: String,
      location: String,
      password: String,
      lastDonation: Date,
      totalDonations: { type: Number, default: 0 },
      createdAt: { type: Date, default: Date.now },
    })
  );

// ✅ Helper — Check if donor is eligible
function isEligible(donor) {
  if (!donor.lastDonation) return true;
  const last = new Date(donor.lastDonation);
  const next = new Date(last);
  next.setMonth(next.getMonth() + 3);
  return new Date() >= next;
}

// ✅ Get all donors (optional filter)
router.get("/", async (req, res) => {
  try {
    const { eligible } = req.query;
    const donors = await Donor.find().sort({ createdAt: -1 });
    if (eligible === "true") return res.json(donors.filter(isEligible));
    res.json(donors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get donor by ID (used in dashboard)
router.get("/:id", async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id).select("-password");
    if (!donor) return res.status(404).json({ message: "Donor not found" });
    res.json(donor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Mark donation (update last donation date)

router.post("/donate/:id", async (req, res) => {
  try {
    const donor = await Donor.findById(req.params.id);
    if (!donor) return res.status(404).json({ message: "Donor not found" });

    donor.lastDonation = new Date();
    donor.totalDonations = (donor.totalDonations || 0) + 1;
    await donor.save();

    res.json({ message: "Donation recorded successfully", donor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
