
const STORAGE_KEY = "reminders.items.v1";

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function setEmptyStateVisible(isVisible) {
  const empty = document.getElementById("emptyState");
  empty.style.display = isVisible ? "block" : "none";
}

function render(items) {
  const list = document.getElementById("list");
  list.innerHTML = "";

  if (!items.length) {
    setEmptyStateVisible(true);
    return;
  }

  setEmptyStateVisible(false);

  for (const item of items) {
    const row = document.createElement("div");
    row.className = `item${item.completed ? " completed" : ""}`;
    row.setAttribute("role", "listitem");
    row.dataset.id = item.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!item.completed;
    checkbox.setAttribute("aria-label", "Mark as completed");
    checkbox.addEventListener("change", () => {
      state.items = state.items.map((x) =>
        x.id === item.id ? { ...x, completed: !x.completed } : x
      );
      saveItems(state.items);
      render(state.items);
    });

    const text = document.createElement("div");
    text.className = "text";
    text.textContent = item.text;

    const del = document.createElement("button");
    del.className = "del";
    del.type = "button";
    del.textContent = "Del";
    del.setAttribute("aria-label", "Delete reminder");
    del.addEventListener("click", () => {
      state.items = state.items.filter((x) => x.id !== item.id);
      saveItems(state.items);
      render(state.items);
    });

    row.appendChild(checkbox);
    row.appendChild(text);
    row.appendChild(del);
    list.appendChild(row);
  }
}

const state = {
  items: loadItems()
};

window.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("reminderInput");
  const form = document.getElementById("addForm");
  const clearCompletedBtn = document.getElementById("clearCompletedBtn");

  render(state.items);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    state.items = [{ id: createId(), text, completed: false }, ...state.items];
    saveItems(state.items);
    input.value = "";
    render(state.items);
  });

  clearCompletedBtn.addEventListener("click", () => {
    state.items = state.items.filter((x) => !x.completed);
    saveItems(state.items);
    render(state.items);
  });
});
