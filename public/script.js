async function loadProjects() {
  try {
    const res = await fetch("http://localhost:3000/projects");
    const data = await res.json();

    const container = document.getElementById("projects");
    container.innerHTML = "";

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    data.forEach((p) => {
      const div = document.createElement("div");
      div.className = "project-card";

      const isOwner =
  p.ownerEmail &&
  user.email &&
  p.ownerEmail.trim().toLowerCase() ===
    user.email.trim().toLowerCase();

      div.innerHTML = `
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <p><b>Skills:</b> ${p.skills}</p>
        <p><b>Created by:</b> ${p.ownerName}</p>
        <p><b>Team:</b> ${(p.team || []).join(", ") || "None"}</p>

        ${
          isOwner
            ? `
          <div class="project-actions">
            <button class="view-btn" onclick="viewRequests('${p._id}')">👀 View</button>
<button class="delete-btn" onclick="deleteProject('${p._id}')">🗑 Delete</button>
          </div>
          `
            : `
          <div class="project-actions">
            <button onclick="join('${p._id}', this)">🤝 Request</button>
          </div>
          `
        }
      `;

      container.appendChild(div);
      console.log("Logged User:", user.email);
console.log("Project Owner:", p.ownerEmail);
    });

  } catch (err) {
    console.error(err);
    alert("Failed to load projects ❌");
  }
  
}
loadProjects();
async function createProject() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return alert("Please login first");

  if (!user.email) {
  alert("User not logged in properly ❌");
  window.location.href = "login.html";
  return;
}

  const owner = user.name;

  const ownerName = document.getElementById("creatorName").value;
  const name = document.getElementById("pname").value;
  const skills = document.getElementById("skills").value;
  const members = document.getElementById("members").value;
  const desc = document.getElementById("desc").value;

  try {
    const res = await fetch("http://localhost:3000/project", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
  ownerName,
  ownerEmail: user.email,
  name,
  description: desc,
  skills,
  members,
}),
    });

    if (!res.ok) throw new Error();

    alert("Project created ✅");
    closeModal();
    loadProjects();
  } catch {
    alert("Failed to create project ❌");
  }
}

async function join(id, btn) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return alert("Please login first");

  btn.disabled = true; // prevent multiple clicks
  btn.innerText = "Requested ✅";

  const requester = user.email;

  try {
    const res = await fetch("http://localhost:3000/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: id, requester }),
    });

    const data = await res.json();
    alert(data.message || "Request sent ✅");
  } catch {
    alert("Failed to send request ❌");
    btn.disabled = false;
  }
}

async function viewRequests(projectId) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return alert("Please login first");

  // remove old popup
  document.getElementById("requestsBox")?.remove();

  try {
    const res = await fetch(
      `http://localhost:3000/requests/${projectId}/${user.email}`,
    );

    const data = await res.json();

    if (data.message === "Unauthorized ❌") {
      alert("You are not allowed to view this");
      return;
    }

    const container = document.createElement("div");
    container.id = "requestsBox";
    container.style.border = "1px solid black";
    container.style.padding = "10px";
    container.style.margin = "10px";
    container.style.background = "#f9f9f9";
    container.className = "request-box";

    if (!data || data.length === 0) {
  const empty = document.createElement("p");
  empty.innerText = "No requests yet 😴";
  container.appendChild(empty);
} else {
    data.forEach((r) => {
      const div = document.createElement("div");

      div.innerHTML = `
        <div class="request-item">
        <p>${r.requester}</p>
        <div>
          <button class="btn accept-btn" onclick="accept('${r._id}')">✅</button>
          <button class="btn reject-btn" onclick="reject('${r._id}')">❌</button>
        </div>
      </div>
      `;

      container.appendChild(div);
    });
}

    document.body.appendChild(container);
  } catch {
    alert("Error loading requests ❌");
  }
}
function setActive(element) {
  document.querySelectorAll(".sidebar p").forEach(p => {
    p.classList.remove("active");
  });
  element.classList.add("active");
}
async function accept(id) {
  try {
    await fetch(`http://localhost:3000/accept/${id}`, {
      method: "POST",
    });

    alert("Accepted ✅");

    document.getElementById("requestsBox")?.remove();
    loadProjects();
  } catch {
    alert("Failed to accept ❌");
  }
}

async function reject(id) {
  try {
    await fetch(`http://localhost:3000/reject/${id}`, {
      method: "POST",
    });

    alert("Rejected ❌");

    document.getElementById("requestsBox")?.remove();
    loadProjects();
  } catch {
    alert("Failed to reject ❌");
  }
}

// ----------------------------
// DELETE PROJECT
// ----------------------------
async function deleteProject(id) {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return alert("Please login first");

  const confirmDelete = confirm(
    "Are you sure you want to delete this project?",
  );
  if (!confirmDelete) return;

  try {
    const res = await fetch(
      `http://localhost:3000/project/${id}/${user.email}`,
      {
        method: "DELETE",
      },
    );

    const data = await res.json();
    alert(data.message);

    loadProjects();
  } catch {
    alert("Delete failed ❌");
  }
}
async function showNotifications() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  document.getElementById("notifBox")?.remove();

  const res = await fetch(
    `http://localhost:3000/notifications/${user.email}`
  );

  const data = await res.json();
  console.log(data); // 🔥 DEBUG

  const box = document.createElement("div");
  box.id = "notifBox";
  box.className = "notif-box";

  if (!data || data.length === 0) {
    box.innerHTML = "<p>No notifications 😴</p>";
  } else {
    data.forEach(n => {
      const p = document.createElement("p");
      p.innerText = "🔔 " + n.message;
      box.appendChild(p);
    });
  }

  document.body.appendChild(box);
}
async function showMyProjects() {
  const user = JSON.parse(localStorage.getItem("user"));

  const res = await fetch("http://localhost:3000/projects");
  const data = await res.json();

  const filtered = data.filter(p => p.ownerEmail === user.email);

  displayProjects(filtered);
}
function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}
async function showCollaborations() {
  const user = JSON.parse(localStorage.getItem("user"));

  const res = await fetch("http://localhost:3000/projects");
  const data = await res.json();

  const filtered = data.filter(p => p.team.includes(user.email));

  displayProjects(filtered);
}
function displayProjects(data) {
  const container = document.getElementById("projects");
  container.innerHTML = "";

  const user = JSON.parse(localStorage.getItem("user"));

  data.forEach((p) => {
    const div = document.createElement("div");
    div.className = "project-card";

    div.innerHTML = `
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <p><b>Skills:</b> ${p.skills}</p>
      <p><b>Created by:</b> ${p.ownerName}</p>
      <p><b>Team:</b> ${p.team.join(", ") || "None"}</p>

      ${
        p.ownerEmail === user.email
          ? `
        <div class="project-actions">
          <button class="btn view-btn" onclick="viewRequests('${p._id}')">👀 View</button>
          <button class="btn delete-btn" onclick="deleteProject('${p._id}')">🗑 Delete</button>
        </div>
`
          : `
        <div class="project-actions">
          <button class="btn request-btn" onclick="join('${p._id}', this)">
            🤝 Request
          </button>
        </div>
`
      }
    `;

    container.appendChild(div);
  });
}
function toggleProfile() {
  const box = document.getElementById("profileDropdown");
  box.classList.toggle("hidden");

  const user = JSON.parse(localStorage.getItem("user"));
  document.getElementById("userEmail").innerText = user.email;
}
function openModal() {
  document.getElementById("modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}
document.addEventListener("click", function (event) {
  const modal = document.getElementById("modal");
  const notifBox = document.getElementById("notifBox");
  const profileDropdown = document.getElementById("profileDropdown");

  // Close modal
  if (modal && event.target === modal) {
    closeModal();
  }

  // Close notifications
  if (
    notifBox &&
    !notifBox.contains(event.target) &&
    !event.target.closest(".icon-btn")
  ) {
    notifBox.remove();
  }

  // Close profile dropdown
  if (
    profileDropdown &&
    !profileDropdown.contains(event.target) &&
    !event.target.closest(".profile-menu")
  ) {
    profileDropdown.classList.add("hidden");
  }
});
window.onclick = function (event) {
  const modal = document.getElementById("modal");

  if (event.target === modal) {
    closeModal();
  }
};
