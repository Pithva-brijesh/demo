let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const form = document.getElementById("taskForm");
const titleEl = document.getElementById("title");
const deadlineEl = document.getElementById("deadline");
const statusEl = document.getElementById("status");
const editIdEl = document.getElementById("editId");
const errorEl = document.getElementById("error");
const listEl = document.getElementById("taskList");
const filterStatus = document.getElementById("filterStatus");
const searchInput = document.getElementById("searchTask");

form.addEventListener("submit", e => {
  e.preventDefault();
  errorEl.textContent = "";

  if (!titleEl.value.trim()) {
    errorEl.textContent = "Task title is required";
    return;
  }
  if (!deadlineEl.value) {
    errorEl.textContent = "Deadline is required";
    return;
  }
  if (!statusEl.value) {
    errorEl.textContent = "Select task status";
    return;
  }

  if (editIdEl.value) updateTask();
  else addTask();

  form.reset();
});

function addTask() {
  tasks.push({
    id: Date.now(),
    title: titleEl.value,
    deadline: deadlineEl.value,
    status: statusEl.value
  });
  save();
}

function updateTask() {
  const task = tasks.find(t => t.id == editIdEl.value);
  task.title = titleEl.value;
  task.deadline = deadlineEl.value;
  task.status = statusEl.value;
  editIdEl.value = "";
  save();
}

function render() {
  listEl.innerHTML = "";
  const today = new Date().toISOString().split("T")[0];

  let filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(searchInput.value.toLowerCase())
  );

  if (filterStatus.value === "overdue") {
    filtered = filtered.filter(t => t.deadline < today && t.status !== "completed");
  } else if (filterStatus.value !== "all") {
    filtered = filtered.filter(t => t.status === filterStatus.value);
  }

  filtered.forEach(t => {
    let cls = t.status;
    if (t.deadline < today && t.status !== "completed") cls = "overdue";

    const li = document.createElement("li");
    li.className = `task ${cls}`;
    li.innerHTML = `
      <div>
        <strong>${t.title}</strong><br>
        <small>📅 ${t.deadline}</small><br>
        <small>Status: ${t.status.toUpperCase()}</small>
      </div>
      <div class="actions">
        <button class="edit" onclick="editTask(${t.id})">Edit</button>
        <button class="delete" onclick="deleteTask(${t.id})">Delete</button>
      </div>
    `;
    listEl.appendChild(li);
  });
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  titleEl.value = task.title;
  deadlineEl.value = task.deadline;
  statusEl.value = task.status;
  editIdEl.value = task.id;
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  tasks = tasks.filter(t => t.id !== id);
  save();
}

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

filterStatus.addEventListener("change", render);
searchInput.addEventListener("input", render);

render();
