const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ----------------------------
// CONNECT MONGODB
// ----------------------------
mongoose
  .connect("mongodb://127.0.0.1:27017/devconnect")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log(err));

// ----------------------------
// SCHEMAS
// ----------------------------
const projectSchema = new mongoose.Schema({
  ownerName: String,
  ownerEmail: String,
  name: String,
  description: String,
  skills: String,
  members: String,
  team: [String],
});

const requestSchema = new mongoose.Schema({
  projectId: String,
  requester: String,
});

const Project = mongoose.model("Project", projectSchema);
const Request = mongoose.model("Request", requestSchema);

// ----------------------------
// CREATE PROJECT
// ----------------------------

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
});
const notificationSchema = new mongoose.Schema({
  email: String,
  message: String,
});

const Notification = mongoose.model("Notification", notificationSchema);
const User = mongoose.model("User", userSchema);
app.post("/project", async (req, res) => {
  try {
    const project = new Project({
      ...req.body,
      team: [],
    });

    await project.save();
    res.json({ message: "Project created ✅" });
  } catch {
    res.status(500).json({ message: "Error creating project ❌" });
  }
});

// ----------------------------
// GET ALL PROJECTS
// ----------------------------
app.get("/projects", async (req, res) => {
  const projects = await Project.find();
  res.json(projects);
});

// ----------------------------
// JOIN REQUEST
// ----------------------------
app.post("/request", async (req, res) => {
  const { projectId, requester } = req.body;

  try {
    // prevent duplicate request
    const existing = await Request.findOne({ projectId, requester });
    if (existing) {
      return res.json({ message: "Already requested ⚠️" });
    }

    await Request.create({ projectId, requester });
    res.json({ message: "Request sent ✅" });
  } catch {
    res.status(500).json({ message: "Error sending request ❌" });
  }
});

// ----------------------------
// VIEW REQUESTS (ONLY OWNER)
// ----------------------------
app.get("/requests/:projectId/:email", async (req, res) => {
  const { projectId, email } = req.params;

  const project = await Project.findById(projectId);

  if (!project || project.ownerEmail !== email) {
  return res.json({ message: "Unauthorized ❌" });
}

  const requests = await Request.find({ projectId });
  res.json(requests);
});

// ----------------------------
// ACCEPT REQUEST
// ----------------------------
app.post("/accept/:id", async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    const project = await Project.findById(request.projectId);

    if (!project.team.includes(request.requester)) {
  project.team.push(request.requester);
}
    await project.save();

    await Request.findByIdAndDelete(req.params.id);

    // 🔔 CREATE NOTIFICATION
    await Notification.create({
      email: request.requester,
      message: `You were accepted into ${project.name} 🎉`,
    });

    res.json({ message: "Accepted ✅" });
  } catch {
    res.status(500).json({ message: "Error ❌" });
  }
});

// ----------------------------
// REJECT REQUEST
// ----------------------------
app.post("/reject/:id", async (req, res) => {
  try {
    await Request.findByIdAndDelete(req.params.id);
    res.json({ message: "Rejected ❌" });
  } catch {
    res.status(500).json({ message: "Error ❌" });
  }
});
app.get("/notifications/:email", async (req, res) => {
  const data = await Notification.find({ email: req.params.email });
  res.json(data);
});

// ----------------------------
// DELETE PROJECT (ONLY OWNER)
// ----------------------------
app.delete("/project/:id/:email", async (req, res) => {
  const { id, email } = req.params;

  const project = await Project.findById(id);

  if (!project || project.ownerEmail !== email) {
    return res.json({ message: "Unauthorized ❌" });
  }

  await Project.findByIdAndDelete(id);
  await Request.deleteMany({ projectId: id });

  res.json({ message: "Project deleted ✅" });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, password });

  if (!user) {
    return res.json({ message: "Invalid credentials ❌" });
  }

  res.json({
  message: "Login successful ✅",
  user: {
    email: user.email
  }
});
});
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.json({ message: "User already exists ❌" });
  }

  await User.create({ email, password });

  // ✅ SEND USER DATA ALSO
  res.json({
    message: "Signup successful ✅",
    user: { email }
  });
});
// ----------------------------
// RESET DATABASE
// ----------------------------
app.get("/reset", async (req, res) => {
  await Project.deleteMany({});
  await Request.deleteMany({});
  await Notification.deleteMany({});
  res.send("Database cleared ✅");
});
app.listen(3000, () => {
  console.log("Server running on port 3000 🚀");
});