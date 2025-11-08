const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  blood: String,
  location: String,
  password: String,
  lastDonation: Date,
});

// ✅ Prevent model overwrite error
module.exports =
  mongoose.models.Donor || mongoose.model("Donor", donorSchema);
