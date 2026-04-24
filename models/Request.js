const mongoose = require("mongoose");

const RequestSchema = new mongoose.Schema({
  projectId: String,
  requester: String,
  status: { type: String, default: "Pending" }
});

module.exports = mongoose.model("Request", RequestSchema);