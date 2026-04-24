const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema({
  owner: String,
  name: String,
  description: String,
  skills: String,
  members: Number,
  membersList: { type: [String], default: [] }
});

module.exports = mongoose.model("Project", ProjectSchema);