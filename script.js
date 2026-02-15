const STORAGE_KEY = "my-todos";
let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter = "all";


const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const footer = document.getElementById("footer");
const footerText = document.getElementById("footer-text");
const themeBtn = document.getElementById("theme-toggle");
const filterBtns = document.querySelectorAll(".filter-btn");


function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
  updateThemeIcon();
}

function updateThemeIcon() {
  const isDark = document.documentElement.classList.contains("dark");
  themeBtn.textContent = isDark ? "☀️" : "🌙";
}

themeBtn.addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", document.documentElement.classList.contains("dark") ? "dark" : "light");
  updateThemeIcon();
});


function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}


form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ id: crypto.randomUUID(), text, completed: false });
  input.value = "";
  save();
  render();
});


function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.completed = !todo.completed;
  save();
  render();
}


function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  save();
  render();
}

function startEdit(id) {
  render(id);
}

function saveEdit(id, newText) {
  if (!newText.trim()) return;
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.text = newText.trim();
  save();
  render();
}


filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
});


function render(editingId = null) {
  const filtered = todos.filter((t) => {
    if (currentFilter === "pending") return !t.completed;
    if (currentFilter === "completed") return t.completed;
    return true;
  });

  
  const all = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const pending = all - completed;
  document.getElementById("count-all").textContent = `(${all})`;
  document.getElementById("count-pending").textContent = `(${pending})`;
  document.getElementById("count-completed").textContent = `(${completed})`;

  
  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty">${currentFilter === "all" ? "No tasks yet. Add one above!" : `No ${currentFilter} tasks.`}</div>`;
  } else {
    list.innerHTML = filtered
      .map((todo) => {
        const isEditing = editingId === todo.id;
        return `
        <div class="todo-item ${todo.completed ? "completed" : ""}">
          <button class="todo-checkbox ${todo.completed ? "checked" : ""}" onclick="toggleTodo('${todo.id}')">
            ${todo.completed ? "✓" : ""}
          </button>
          ${
            isEditing
              ? `<input class="todo-edit-input" value="${todo.text}" onkeydown="if(event.key==='Enter')saveEdit('${todo.id}',this.value);if(event.key==='Escape')render();" onblur="saveEdit('${todo.id}',this.value)" autofocus />`
              : `<span class="todo-text ${todo.completed ? "done" : ""}">${todo.text}</span>`
          }
          <div class="todo-actions">
            ${
              !isEditing && !todo.completed
                ? `<button class="edit-btn" onclick="startEdit('${todo.id}')">✏️</button>`
                : ""
            }
            ${
              isEditing
                ? `<button class="edit-btn" onclick="render()">✕</button>`
                : `<button class="delete-btn" onclick="deleteTodo('${todo.id}')">🗑️</button>`
            }
          </div>
        </div>`;
      })
      .join("");
  }

  
  if (all > 0) {
    footer.style.display = "block";
    footerText.textContent = `${completed} of ${all} tasks completed`;
  } else {
    footer.style.display = "none";
  }
}

initTheme();
render();
