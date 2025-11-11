// ----- Controller / UI -----
const tm = new TaskManager();

const els = {
  form: document.getElementById("task-form"),
  id: document.getElementById("task-id"),
  title: document.getElementById("title"),
  desc: document.getElementById("description"),
  due: document.getElementById("dueDate"),
  prio: document.getElementById("priority"),
  status: document.getElementById("status"),
  reset: document.getElementById("reset-btn"),
  list: document.getElementById("task-list"),
  tmpl: document.getElementById("task-item-template"),
  search: document.getElementById("search"),
  filterStatus: document.getElementById("filter-status"),
  sortBy: document.getElementById("sort-by"),
  clearDone: document.getElementById("clear-done"),
};

// initial render
render();

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = {
    id: els.id.value || undefined,
    title: els.title.value,
    description: els.desc.value,
    dueDate: els.due.value,
    priority: els.prio.value,
    status: els.status.value,
  };
  if (!data.title.trim()) return;
  tm.upsert(data);
  els.form.reset();
  els.id.value = "";
  render();
});

els.reset.addEventListener("click", () => {
  els.form.reset();
  els.id.value = "";
});

els.search.addEventListener("input", render);
els.filterStatus.addEventListener("change", render);
els.sortBy.addEventListener("change", render);
els.clearDone.addEventListener("click", () => {
  tm.clearDone();
  render();
});

function render() {
  const q = els.search.value.toLowerCase().trim();
  const fStatus = els.filterStatus.value;

  let items = tm.all().filter(t => {
    const matchesSearch =
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q);
    const matchesStatus = fStatus === "all" ? true : t.status === fStatus;
    return matchesSearch && matchesStatus;
  });

  // Sorting
  const sort = els.sortBy.value;
  items.sort((a, b) => {
    if (sort === "createdAt") return b.createdAt - a.createdAt;
    if (sort === "dueDate") return (a.dueDate || "9999") < (b.dueDate || "9999") ? -1 : 1;
    if (sort === "priority") {
      const rank = { high: 0, medium: 1, low: 2 };
      return rank[a.priority] - rank[b.priority];
    }
    if (sort === "title") return a.title.localeCompare(b.title);
    return 0;
  });

  // Render list
  els.list.innerHTML = "";
  const frag = document.createDocumentFragment();
  for (const t of items) {
    const li = els.tmpl.content.firstElementChild.cloneNode(true);
    const checkbox = li.querySelector(".toggle");
    const title = li.querySelector(".title");
    const desc = li.querySelector(".desc");
    const badges = li.querySelector(".badges");

    checkbox.checked = t.status === "done";
    title.textContent = t.title;
    desc.textContent = t.description || "—";
    desc.classList.toggle("muted", !t.description);

    // badges
    badges.append(badge(`Priority: ${cap(t.priority)}`, `priority-${t.priority}`));
    if (t.dueDate) badges.append(badge(`Due: ${t.dueDate}`));
    badges.append(badge(`Status: ${cap(t.status)}`));
    if (t.isOverdue) badges.append(badge("Overdue", "overdue"));

    // actions
    li.querySelector(".edit").addEventListener("click", () => fillForm(t));
    li.querySelector(".delete").addEventListener("click", () => { tm.remove(t.id); render(); });
    checkbox.addEventListener("change", () => {
      t.toggleDone();
      tm.upsert(t);
      render();
    });

    frag.append(li);
  }
  els.list.append(frag);
}

function fillForm(t) {
  els.id.value = t.id;
  els.title.value = t.title;
  els.desc.value = t.description;
  els.due.value = t.dueDate;
  els.prio.value = t.priority;
  els.status.value = t.status;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function badge(text, cls = "") {
  const span = document.createElement("span");
  span.className = `badge ${cls ? cls : ""}`.trim();
  span.textContent = text;
  return span;
}
function cap(s){ return s[0].toUpperCase() + s.slice(1); }
