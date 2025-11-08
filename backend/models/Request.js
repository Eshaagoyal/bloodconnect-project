const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
  name: String,
  age: Number,
  blood: String,
  units: Number,
  component: String,
  plasmaType: String,
  urgency: String,
  location: String,
  status: { type: String, default: "Pending" },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Request", requestSchema);
