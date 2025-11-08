const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/*************************************************
 * 🧬 Donor Schema
 *************************************************/
const Donor =
  mongoose.models.Donor ||
  mongoose.model(
    "Donor",
    new mongoose.Schema({
      name: String,
      email: { type: String, required: true },
      phone: String,
      blood: String,
      location: String,
      password: String,
      lastDonation: Date,
    })
  );

/*************************************************
 * 🏥 Hospital Schema
 *************************************************/
const Hospital =
  mongoose.models.Hospital ||
  mongoose.model(
    "Hospital",
    new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: String,
      password: { type: String, required: true },
      address: String,
      registeredAt: { type: Date, default: Date.now },
    })
  );

/*************************************************
 * 🩸 Register Donor
 *************************************************/
router.post("/donors/register", async (req, res) => {
  try {
    const { name, email, phone, blood, location, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const existing = await Donor.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Donor already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const donor = new Donor({
      name,
      email,
      phone,
      blood,
      location,
      password: hashed,
    });
    await donor.save();
    res.status(201).json({ message: "Donor registered successfully" });
  } catch (err) {
    console.error("Donor Register Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/*************************************************
 * 🏥 Register Hospital
 *************************************************/
router.post("/hospitals/register", async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const existing = await Hospital.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Hospital already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const hospital = new Hospital({
      name,
      email,
      phone,
      password: hashed,
      address,
    });
    await hospital.save();

    res.status(201).json({ message: "Hospital registered successfully" });
  } catch (err) {
    console.error("Hospital Register Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/*************************************************
 * 🔐 Login (Donor + Hospital)
 *************************************************/
router.post("/login", async (req, res) => {
  try {
    const { role, emailOrPhone, password } = req.body;

    if (!role || !emailOrPhone || !password)
      return res.status(400).json({ message: "Missing credentials" });

    console.log(`🔑 LOGIN ATTEMPT:`, { role, emailOrPhone });

    let user = null;
    if (role === "donor") {
      user = await Donor.findOne({
        $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
      });
    } else if (role === "hospital") {
      user = await Hospital.findOne({
        $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
      });
    } else {
      return res.status(400).json({ message: "Invalid role type" });
    }

    if (!user) {
      console.log("❌ No user found for:", emailOrPhone);
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    console.log("✅ Login success:", user.name);
    res.status(200).json({
      message: "Login successful",
      role,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
