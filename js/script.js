// ------------------------------
// HAMBURGER MENU CONTROL
// ------------------------------
const hamburgerBtn = document.getElementById("hamburgerBtn");
const hamburgerMenu = document.getElementById("hamburgerMenu");

hamburgerBtn.addEventListener("click", () => {
  const isOpen = hamburgerMenu.classList.toggle("hidden");
  hamburgerBtn.setAttribute("aria-expanded", !isOpen);
  hamburgerMenu.setAttribute("aria-hidden", isOpen);
});

// Close menu when clicking outside
document.addEventListener("click", (e) => {
  if (!hamburgerMenu.classList.contains("hidden")) {
    if (!e.target.closest(".hamburger-wrap")) {
      hamburgerMenu.classList.add("hidden");
    }
  }
});

// ------------------------------
// MODE SWITCH (LIGHT/DARK)
// ------------------------------
document.getElementById("menuMode").onclick = () => {
  document.body.classList.toggle("dark");
};


// ------------------------------
// FORM SWITCHING
// ------------------------------
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const resetForm = document.getElementById("resetForm");

document.getElementById("showSignup").onclick = () => {
  loginForm.classList.add("hidden");
  signupForm.classList.remove("hidden");
};

document.getElementById("showLogin").onclick = () => {
  signupForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};

document.getElementById("forgotLink").onclick = () => {
  loginForm.classList.add("hidden");
  resetForm.classList.remove("hidden");
};

document.getElementById("resetCancel").onclick = () => {
  resetForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};

// ------------------------------
// PASSWORD VISIBILITY TOGGLE
// ------------------------------
document.querySelectorAll(".toggle-pass").forEach(btn => {
  btn.onclick = () => {
    const target = document.getElementById(btn.dataset.target);
    target.type = target.type === "password" ? "text" : "password";
  };
});


// ------------------------------------
// AUTH STORAGE - localStorage per user
// ------------------------------------
function loadUsers() {
  return JSON.parse(localStorage.getItem("users") || "{}");
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Signup
document.getElementById("btnSignup").onclick = () => {
  const users = loadUsers();

  const user = signupUser.value.trim();
  const pass = signupPass.value;
  const q = signupQ.value.trim();
  const a = signupA.value.trim();

  if (!user || !pass || !q || !a) {
    alert("Please fill all fields.");
    return;
  }

  if (users[user]) {
    alert("Username already exists!");
    return;
  }

  users[user] = {
    pass,
    q,
    a,
    logs: []
  };

  saveUsers(users);

  alert("Account created!");
  signupForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};

// Login
document.getElementById("btnLogin").onclick = () => {
  const users = loadUsers();

  const user = loginUser.value.trim();
  const pass = loginPass.value;

  if (!users[user] || users[user].pass !== pass) {
    alert("Invalid username or password.");
    return;
  }

  localStorage.setItem("currentUser", user);

  loadAttendancePanel();
};

// Logout (hamburger + footer)
document.getElementById("menuLogout").onclick = doLogout;
document.getElementById("logoutBtnPanel").onclick = doLogout;

function doLogout() {
  localStorage.removeItem("currentUser");
  attendancePanel.classList.add("hidden");
  authPanel.classList.remove("hidden");
}


// ------------------------------------
// RESET PASSWORD
// ------------------------------------
document.getElementById("btnFindUser").onclick = () => {
  const users = loadUsers();
  const user = resetUser.value.trim();

  if (!users[user]) {
    alert("User not found");
    return;
  }

  document.getElementById("resetQLabel").innerText = users[user].q;
  resetQArea.classList.remove("hidden");
};

document.getElementById("btnReset").onclick = () => {
  const users = loadUsers();
  const user = resetUser.value.trim();

  if (!resetA.value.trim() || resetA.value !== users[user].a) {
    alert("Wrong answer");
    return;
  }

  users[user].pass = resetNew.value;
  saveUsers(users);

  alert("Password updated!");
  resetForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};


// ------------------------------------
// ATTENDANCE PANEL LOGIC
// ------------------------------------
const authPanel = document.getElementById("authPanel");
const attendancePanel = document.getElementById("attendancePanel");
const logBody = document.getElementById("logBody");

function loadAttendancePanel() {
  const user = localStorage.getItem("currentUser");
  if (!user) return;

  const users = loadUsers();
  const data = users[user];

  authPanel.classList.add("hidden");
  attendancePanel.classList.remove("hidden");

  document.getElementById("avatar").innerText = user[0].toUpperCase();
  document.getElementById("profileName").innerText = user;

  updateLogTable(data.logs);
}


// CLOCK IN
document.getElementById("btnClockIn").onclick = () => {
  const user = localStorage.getItem("currentUser");
  const users = loadUsers();

  const time = new Date().toISOString();

  users[user].logs.push({
    in: time,
    out: null,
    duration: null
  });

  saveUsers(users);
  loadAttendancePanel();
};

// CLOCK OUT
document.getElementById("btnClockOut").onclick = () => {
  const user = localStorage.getItem("currentUser");
  const users = loadUsers();
  const logs = users[user].logs;

  if (!logs.length || logs[logs.length - 1].out !== null) {
    alert("No active session.");
    return;
  }

  const now = new Date();
  const inTime = new Date(logs[logs.length - 1].in);
  logs[logs.length - 1].out = now.toISOString();

  const diff = (now - inTime) / 1000;
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  logs[logs.length - 1].duration = `${h}h ${m}m`;

  saveUsers(users);
  loadAttendancePanel();
};

// Update log table
function updateLogTable(logs) {
  logBody.innerHTML = "";
  logs.forEach((log, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${log.in ? new Date(log.in).toLocaleString() : ""}</td>
      <td>${log.out ? new Date(log.out).toLocaleString() : ""}</td>
      <td>${log.duration || ""}</td>
    `;
    logBody.appendChild(tr);
  });
}


// ------------------------------------
// DIGITAL CLOCK
// ------------------------------------
setInterval(() => {
  const now = new Date();
  document.getElementById("digitalTime").innerText = now.toLocaleTimeString();
  document.getElementById("digitalDate").innerText = now.toDateString();
}, 1000);


// ------------------------------------
// ANALOG CLOCK
// ------------------------------------
setInterval(() => {
  const now = new Date();
  const sec = now.getSeconds() * 6;
  const min = now.getMinutes() * 6 + sec / 60;
  const hr = (now.getHours() % 12) * 30 + min / 12;

  hourHand.setAttribute("transform", `rotate(${hr} 100 100)`);
  minHand.setAttribute("transform", `rotate(${min} 100 100)`);
  secHand.setAttribute("transform", `rotate(${sec} 100 100)`);
}, 1000);


// ------------------------------------
// BUILD TICK MARKS FOR CLOCK
// ------------------------------------
const ticks = document.getElementById("ticks");
for (let i = 0; i < 60; i++) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  const angle = (i * 6) * Math.PI / 180;
  const inner = i % 5 === 0 ? 80 : 88;
  const outer = 96;

  line.setAttribute("x1", 100 + inner * Math.sin(angle));
  line.setAttribute("y1", 100 - inner * Math.cos(angle));
  line.setAttribute("x2", 100 + outer * Math.sin(angle));
  line.setAttribute("y2", 100 - outer * Math.cos(angle));
  line.setAttribute("stroke", "#888");
  line.setAttribute("stroke-width", i % 5 === 0 ? 3 : 1);

  ticks.appendChild(line);
}
