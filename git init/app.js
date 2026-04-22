(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-items";
  const todoForm = document.getElementById("todoForm");
  const todoInput = document.getElementById("todoInput");
  const todoList = document.getElementById("todoList");
  const todoCount = document.getElementById("todoCount");
  const clearCompleted = document.getElementById("clearCompleted");
  const filterButtons = document.querySelectorAll(".filters__btn");

  let items = [];
  let currentFilter = "all";

  function loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (entry) =>
            entry &&
            typeof entry.id === "string" &&
            typeof entry.text === "string" &&
            typeof entry.done === "boolean"
        )
        .map((entry) => ({
          id: entry.id,
          text: entry.text.slice(0, 500),
          done: Boolean(entry.done),
        }));
    } catch {
      return [];
    }
  }

  function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function updateCount() {
    const activeCount = items.filter((item) => !item.done).length;
    todoCount.textContent =
      activeCount === 0 ? "全部完成" : `${activeCount} 项未完成`;

    const hasCompleted = items.some((item) => item.done);
    clearCompleted.hidden = !hasCompleted;
  }

  function visibleItems() {
    if (currentFilter === "active") return items.filter((item) => !item.done);
    if (currentFilter === "completed") return items.filter((item) => item.done);
    return items;
  }

  function render() {
    const list = visibleItems();
    todoList.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("li");
      empty.className = "todo-empty";
      empty.textContent =
        items.length === 0
          ? "还没有任务，在上方添加一条吧。"
          : currentFilter === "active"
            ? "没有未完成的任务。"
            : "没有已完成的任务。";
      todoList.appendChild(empty);
      updateCount();
      return;
    }

    for (const item of list) {
      const li = document.createElement("li");
      li.className = "todo-item" + (item.done ? " todo-item--done" : "");
      li.dataset.id = item.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-item__check";
      checkbox.checked = item.done;
      checkbox.setAttribute("aria-label", item.done ? "标记为未完成" : "标记为已完成");

      const label = document.createElement("label");
      label.className = "todo-item__label";
      label.htmlFor = `todo-${item.id}`;
      label.textContent = item.text;

      checkbox.id = `todo-${item.id}`;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "todo-item__delete";
      del.textContent = "删除";

      checkbox.addEventListener("change", () => {
        const found = items.find((i) => i.id === item.id);
        if (found) {
          found.done = checkbox.checked;
          saveToStorage();
          render();
        }
      });

      del.addEventListener("click", () => {
        items = items.filter((i) => i.id !== item.id);
        saveToStorage();
        render();
      });

      li.appendChild(checkbox);
      li.appendChild(label);
      li.appendChild(del);
      todoList.appendChild(li);
    }

    updateCount();
  }

  todoForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    const newItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(),
      text,
      done: false,
    };
    items.unshift(newItem);
    todoInput.value = "";
    saveToStorage();
    render();
    todoInput.focus();
  });

  clearCompleted.addEventListener("click", () => {
    items = items.filter((item) => !item.done);
    saveToStorage();
    render();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      if (!filter) return;
      currentFilter = filter;
      filterButtons.forEach((b) => b.classList.remove("filters__btn--active"));
      btn.classList.add("filters__btn--active");
      render();
    });
  });

  items = loadFromStorage();
  render();
})();
