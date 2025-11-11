// ----- Models & Persistence (OOP) -----

class Task {
  constructor({ id, title, description = "", dueDate = "", priority = "medium", status = "todo", createdAt = Date.now() }) {
    this.id = id ?? cryptoRandomId();
    this.title = title.trim();
    this.description = description.trim();
    this.dueDate = dueDate || "";      // ISO date string (YYYY-MM-DD)
    this.priority = priority;          // "low" | "medium" | "high"
    this.status = status;              // "todo" | "doing" | "done"
    this.createdAt = createdAt;        // epoch ms
  }
  toggleDone() {
    this.status = this.status === "done" ? "todo" : "done";
  }
  get isOverdue() {
    if (!this.dueDate) return false;
    const today = new Date().toISOString().slice(0,10);
    return this.status !== "done" && this.dueDate < today;
  }
}

class TaskManager {
  constructor(storageKey = "tm_tasks_v1") {
    this.storageKey = storageKey;
    this.tasks = this.#load();
  }

  #save() { localStorage.setItem(this.storageKey, JSON.stringify(this.tasks)); }
  #load() {
    try { return (JSON.parse(localStorage.getItem(this.storageKey)) || []).map(t => new Task(t)); }
    catch { return []; }
  }

  all() { return [...this.tasks]; }

  upsert(taskInput) {
    const t = new Task(taskInput);
    const idx = this.tasks.findIndex(x => x.id === t.id);
    if (idx >= 0) this.tasks[idx] = t; else this.tasks.unshift(t);
    this.#save();
    return t;
  }

  remove(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.#save();
  }

  clearDone() {
    this.tasks = this.tasks.filter(t => t.status !== "done");
    this.#save();
  }
}

// Small, crypto-safe id without external libs
function cryptoRandomId() {
  if (window.crypto?.getRandomValues) {
    const a = window.crypto.getRandomValues(new Uint32Array(2));
    return [...a].map(n => n.toString(36)).join("");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// Expose for app.js
window.Task = Task;
window.TaskManager = TaskManager;
