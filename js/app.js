/* =========================================================
   Do List — App Logic
   Single Page App sederhana (vanilla JS + localStorage)
   ========================================================= */

/* --------------------- STATE & STORAGE --------------------- */

const STORAGE_TASKS = "dolist_tasks_v1";
const STORAGE_CATS  = "dolist_categories_v1";
const STORAGE_USER  = "dolist_user_v1";

const DEFAULT_CATEGORIES = [
  { id: "kuliah",       name: "Kuliah",            cls: "kuliah" },
  { id: "pribadi",      name: "Pribadi",           cls: "pribadi" },
  { id: "pengembangan", name: "Pengembangan Diri",  cls: "pengembangan" },
];

const DEFAULT_TASKS = [
  { id: 1, title: "Membuat laporan praktikum", description: "Menyusun laporan hasil praktikum minggu ini.", category: "kuliah", priority: "progress", deadline: "2025-07-20", done: false },
  { id: 2, title: "Belajar untuk UTS Basis Data", description: "Mempelajari materi normalisasi, ERD, dan SQL Query.", category: "kuliah", priority: "high", deadline: "2025-07-22", done: false },
  { id: 3, title: "Olahraga pagi", description: "Lari pagi selama 30 menit di sekitar komplek.", category: "pribadi", priority: "medium", deadline: "2025-07-18", done: true },
  { id: 4, title: "Beli kebutuhan bulanan", description: "Belanja kebutuhan rumah tangga bulan ini.", category: "pribadi", priority: "medium", deadline: "2025-07-21", done: false },
  { id: 5, title: "Baca buku 30 menit", description: "Melanjutkan bacaan buku pengembangan diri.", category: "pengembangan", priority: "progress", deadline: "2025-07-19", done: false },
];

const DEFAULT_USER = {
  name: "Taufik Nurjaman",
  email: "taufik.nurjaman@email.com",
  avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Taufik%20Nurjaman&backgroundColor=2563eb&textColor=ffffff",
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}
function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

let tasks      = loadJSON(STORAGE_TASKS, DEFAULT_TASKS);
let categories = loadJSON(STORAGE_CATS, DEFAULT_CATEGORIES);
let user       = loadJSON(STORAGE_USER, DEFAULT_USER);

function persistTasks()      { saveJSON(STORAGE_TASKS, tasks); }
function persistCategories() { saveJSON(STORAGE_CATS, categories); }
function persistUser()       { saveJSON(STORAGE_USER, user); }

/* --------------------- HELPERS --------------------- */

const PRIORITY_LABELS = {
  progress: "Sedang Dikerjakan",
  high:     "Prioritas Tinggi",
  medium:   "Prioritas Sedang",
  low:      "Prioritas Rendah",
};
const PRIORITY_CLASSES = {
  progress: "badge-status-progress",
  high:     "badge-status-high",
  medium:   "badge-status-medium",
  low:      "badge-status-low",
};

function catInfo(id) {
  return categories.find(c => c.id === id) || { name: "Lainnya", cls: "lainnya" };
}

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  const bulan = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, s => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[s]));
}

function nextTaskId() {
  return tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

/* --------------------- STATUS BADGE --------------------- */

function statusBadge(task) {
  if (task.done) return `<span class="badge badge-status-done">Selesai</span>`;
  const cls = PRIORITY_CLASSES[task.priority] || "badge-status-low";
  const label = PRIORITY_LABELS[task.priority] || "Belum Dimulai";
  return `<span class="badge ${cls}">${label}</span>`;
}

function categoryBadge(catId) {
  const c = catInfo(catId);
  return `<span class="badge badge-cat-${c.cls}">${escapeHtml(c.name)}</span>`;
}

/* --------------------- TASK ROW / LIST RENDER --------------------- */

function taskRowHtml(t) {
  return `
    <div class="task-row" data-id="${t.id}">
      <button class="checkbox ${t.done ? "checked" : ""}" data-action="toggle" data-id="${t.id}" aria-label="Tandai selesai">
        ${t.done ? "✓" : ""}
      </button>
      <div class="task-main">
        <div class="task-title-row">
          <span class="task-title ${t.done ? "done" : ""}">${escapeHtml(t.title)}</span>
          ${categoryBadge(t.category)}
        </div>
        <div class="task-deadline">Deadline: ${formatDate(t.deadline)}</div>
      </div>
      <div class="task-status">${statusBadge(t)}</div>
      <div class="task-actions">
        <button class="btn-icon edit" data-action="edit" data-id="${t.id}" title="Edit">✏️</button>
        <button class="btn-icon del" data-action="delete" data-id="${t.id}" title="Hapus">🗑️</button>
      </div>
    </div>`;
}

function renderTaskList(list) {
  if (!list.length) {
    return `<div class="empty-state">
      <div class="emoji">🗒️</div>
      <p>Belum ada tugas di sini.</p>
    </div>`;
  }
  return list.map(taskRowHtml).join("");
}

/* --------------------- VIEWS --------------------- */

function viewDashboard() {
  const total = tasks.length;
  const belum = tasks.filter(t => !t.done).length;
  const selesai = tasks.filter(t => t.done).length;
  const todayIso = new Date().toISOString().slice(0, 10);
  const hariIni = tasks.filter(t => t.deadline === todayIso).length || Math.min(5, total);

  const categoryOptions = ['<option value="all">Semua Kategori</option>']
    .concat(categories.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)).join("");

  const list = [...tasks].sort((a, b) => (a.done - b.done) || a.deadline.localeCompare(b.deadline));

  return `
    <div class="stats">
      <div class="stat-card">
        <div class="stat-ico blue">📋</div>
        <div><div class="stat-label">Total Tugas</div><div class="stat-value">${total}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-ico amber">📌</div>
        <div><div class="stat-label">Belum Selesai</div><div class="stat-value">${belum}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-ico green">✅</div>
        <div><div class="stat-label">Selesai</div><div class="stat-value">${selesai}</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-ico purple">📅</div>
        <div><div class="stat-label">Tugas Hari Ini</div><div class="stat-value">${hariIni}</div></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h2>Daftar Tugas</h2>
        <div class="panel-controls">
          <select id="filterCategory">${categoryOptions}</select>
          <select id="sortBy">
            <option value="deadline">Urutkan: Deadline</option>
            <option value="title">Urutkan: Judul (A-Z)</option>
            <option value="status">Urutkan: Status</option>
          </select>
          <a href="#/tambah" class="btn btn-primary">+ Tambah Tugas</a>
        </div>
      </div>
      <div id="taskListWrap">${renderTaskList(list)}</div>
    </div>
  `;
}

function viewTugasSaya() {
  const list = [...tasks].sort((a, b) => a.deadline.localeCompare(b.deadline));
  return `
    <div class="panel">
      <div class="panel-head">
        <h2>Semua Tugas Saya</h2>
        <a href="#/tambah" class="btn btn-primary">+ Tambah Tugas</a>
      </div>
      <div id="taskListWrap">${renderTaskList(list)}</div>
    </div>
  `;
}

function viewSelesai() {
  const list = tasks.filter(t => t.done);
  return `
    <div class="panel">
      <div class="panel-head">
        <h2>Tugas Selesai</h2>
      </div>
      <div id="taskListWrap">${renderTaskList(list)}</div>
      ${list.length ? `<p class="muted" style="text-align:center;margin-top:16px;">Semua tugas selesai. 🎉</p>` : ""}
    </div>
  `;
}

function formFields(t) {
  t = t || { title: "", description: "", category: categories[0]?.id || "", priority: "medium", deadline: "" };
  const catOptions = categories.map(c =>
    `<option value="${c.id}" ${c.id === t.category ? "selected" : ""}>${escapeHtml(c.name)}</option>`
  ).join("");
  const prioOptions = Object.entries(PRIORITY_LABELS).map(([val, label]) =>
    `<option value="${val}" ${val === t.priority ? "selected" : ""}>${label}</option>`
  ).join("");

  return `
    <div class="field">
      <label for="f_title">Judul Tugas</label>
      <input type="text" id="f_title" placeholder="Masukkan judul tugas" value="${escapeHtml(t.title)}">
    </div>
    <div class="field">
      <label for="f_desc">Deskripsi (Opsional)</label>
      <textarea id="f_desc" placeholder="Masukkan deskripsi tugas">${escapeHtml(t.description)}</textarea>
    </div>
    <div class="field-row">
      <div class="field">
        <label for="f_cat">Kategori</label>
        <select id="f_cat">${catOptions}</select>
      </div>
      <div class="field">
        <label for="f_prio">Prioritas</label>
        <select id="f_prio">${prioOptions}</select>
      </div>
    </div>
    <div class="field">
      <label for="f_deadline">Deadline</label>
      <input type="date" id="f_deadline" value="${t.deadline || ""}">
    </div>
  `;
}

function viewTambah() {
  return `
    <p class="breadcrumb">Dashboard / Tambah Tugas</p>
    <div class="panel" style="margin-top:14px;">
      <div class="panel-head"><h2>Tambah Tugas Baru</h2></div>
      <div class="form-grid">
        ${formFields(null)}
        <div class="form-actions">
          <a href="#/dashboard" class="btn btn-ghost">Batal</a>
          <button class="btn btn-primary" id="saveNewTask">Simpan Tugas</button>
        </div>
      </div>
    </div>
  `;
}

function viewEdit(id) {
  const t = tasks.find(tk => tk.id === id);
  if (!t) return `<div class="panel"><p>Tugas tidak ditemukan. <a href="#/tugas">Kembali</a></p></div>`;
  return `
    <p class="breadcrumb">Dashboard / Tugas Saya / Edit Tugas</p>
    <div class="panel" style="margin-top:14px;">
      <div class="panel-head"><h2>Edit Tugas</h2></div>
      <div class="form-grid">
        ${formFields(t)}
        <div class="form-actions">
          <a href="#/tugas" class="btn btn-ghost">Batal</a>
          <button class="btn btn-primary" id="updateTask" data-id="${t.id}">Update Tugas</button>
        </div>
      </div>
    </div>
  `;
}

function viewKategori() {
  const cards = categories.map(c => {
    const count = tasks.filter(t => t.category === c.id).length;
    return `
      <div class="cat-card">
        <span class="cat-swatch badge-cat-${c.cls}"></span>
        <span class="cat-name">${escapeHtml(c.name)}</span>
        <span class="cat-count">${count} tugas</span>
        <div class="task-actions">
          <button class="btn-icon del" data-action="delete-cat" data-id="${c.id}" title="Hapus kategori">🗑️</button>
        </div>
      </div>`;
  }).join("");

  return `
    <div class="panel">
      <div class="panel-head"><h2>Kategori Tugas</h2></div>
      <div class="cat-grid">${cards}</div>
      <div class="cat-add-form">
        <input type="text" id="newCatName" placeholder="Nama kategori baru">
        <button class="btn btn-primary" id="addCatBtn">+ Tambah Kategori</button>
      </div>
    </div>
  `;
}

function viewProfil() {
  return `
    <div class="panel">
      <div class="profile-card">
        <div class="profile-avatar-wrap">
          <img class="profile-avatar" src="${user.avatar}" alt="Foto profil">
          <div class="profile-avatar-edit">✏️</div>
        </div>
        <div>
          <div class="profile-name">${escapeHtml(user.name)}</div>
          <div class="profile-email">${escapeHtml(user.email)}</div>
        </div>
      </div>
      <div class="form-grid">
        <div class="field-row">
          <div class="field">
            <label for="p_name">Nama Lengkap</label>
            <input type="text" id="p_name" value="${escapeHtml(user.name)}">
          </div>
          <div class="field">
            <label for="p_email">Email</label>
            <input type="text" id="p_email" value="${escapeHtml(user.email)}">
          </div>
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" id="saveProfile">Simpan Perubahan</button>
        </div>
      </div>
    </div>
  `;
}

/* --------------------- ROUTER --------------------- */

const ROUTES = {
  dashboard: { title: `Halo, ${() => user.name}! 👋`, sub: "Kelola tugasmu dengan terorganisir dan selesaikan tepat waktu.", render: viewDashboard },
  tugas:     { title: "Tugas Saya", sub: "Semua tugas yang kamu miliki.", render: viewTugasSaya },
  selesai:   { title: "Tugas Selesai", sub: "Daftar tugas yang telah kamu selesaikan.", render: viewSelesai },
  tambah:    { title: "Tambah Tugas", sub: "Buat tugas baru dan atur prioritasnya.", render: viewTambah },
  kategori:  { title: "Kategori", sub: "Kelola kategori untuk mengelompokkan tugasmu.", render: viewKategori },
  profil:    { title: "Profil", sub: "Kelola informasi akunmu.", render: viewProfil },
};

function currentHash() {
  return location.hash.replace(/^#\/?/, "") || "dashboard";
}

function render() {
  const hashPath = currentHash();
  const [routeKey, param] = hashPath.split("/");

  document.getElementById("userAvatar").src = user.avatar;
  document.getElementById("userName").textContent = user.name;

  // Nav active state
  document.querySelectorAll(".nav-link[data-route]").forEach(a => {
    a.classList.toggle("active", a.dataset.route === routeKey || (routeKey === "edit" && a.dataset.route === "tugas"));
  });

  const view = document.getElementById("view");
  const titleEl = document.getElementById("pageTitle");
  const subEl = document.getElementById("pageSubtitle");

  if (routeKey === "edit") {
    titleEl.textContent = "Edit Tugas";
    subEl.textContent = "Perbarui detail tugasmu.";
    view.innerHTML = viewEdit(Number(param));
    return;
  }

  const route = ROUTES[routeKey] || ROUTES.dashboard;
  titleEl.textContent = `Halo, ${user.name.split(" ")[0]}! 👋`;
  if (routeKey !== "dashboard") titleEl.textContent = route.title;
  subEl.textContent = route.sub;
  view.innerHTML = route.render();
}

window.addEventListener("hashchange", render);

/* --------------------- EVENTS (delegated) --------------------- */

let pendingDeleteId = null;
const confirmModal = document.getElementById("confirmModal");

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");

  // ----- Task list actions -----
  if (btn) {
    const action = btn.dataset.action;
    const id = Number(btn.dataset.id);

    if (action === "toggle") {
      const t = tasks.find(x => x.id === id);
      if (t) { t.done = !t.done; persistTasks(); render(); toast(t.done ? "Tugas ditandai selesai" : "Tugas ditandai belum selesai"); }
      return;
    }
    if (action === "edit") {
      location.hash = `#/edit/${id}`;
      return;
    }
    if (action === "delete") {
      pendingDeleteId = id;
      confirmModal.classList.add("show");
      return;
    }
    if (action === "delete-cat") {
      const inUse = tasks.some(t => t.category === btn.dataset.id);
      if (inUse) { toast("Tidak bisa dihapus, masih ada tugas di kategori ini"); return; }
      categories = categories.filter(c => c.id !== btn.dataset.id);
      persistCategories(); render(); toast("Kategori dihapus");
      return;
    }
  }

  // ----- Save new task -----
  if (e.target.id === "saveNewTask") {
    const title = document.getElementById("f_title").value.trim();
    if (!title) { toast("Judul tugas wajib diisi"); return; }
    const newTask = {
      id: nextTaskId(),
      title,
      description: document.getElementById("f_desc").value.trim(),
      category: document.getElementById("f_cat").value,
      priority: document.getElementById("f_prio").value,
      deadline: document.getElementById("f_deadline").value,
      done: false,
    };
    tasks.push(newTask);
    persistTasks();
    toast("Tugas berhasil ditambahkan");
    location.hash = "#/dashboard";
  }

  // ----- Update task -----
  if (e.target.id === "updateTask") {
    const id = Number(e.target.dataset.id);
    const t = tasks.find(x => x.id === id);
    if (!t) return;
    const title = document.getElementById("f_title").value.trim();
    if (!title) { toast("Judul tugas wajib diisi"); return; }
    t.title = title;
    t.description = document.getElementById("f_desc").value.trim();
    t.category = document.getElementById("f_cat").value;
    t.priority = document.getElementById("f_prio").value;
    t.deadline = document.getElementById("f_deadline").value;
    persistTasks();
    toast("Tugas berhasil diperbarui");
    location.hash = "#/tugas";
  }

  // ----- Category add -----
  if (e.target.id === "addCatBtn") {
    const input = document.getElementById("newCatName");
    const name = input.value.trim();
    if (!name) { toast("Nama kategori wajib diisi"); return; }
    const palette = ["kuliah", "pribadi", "pengembangan", "lainnya"];
    const cls = palette[categories.length % palette.length];
    categories.push({ id: "cat" + Date.now(), name, cls });
    persistCategories();
    render();
    toast("Kategori ditambahkan");
  }

  // ----- Profile save -----
  if (e.target.id === "saveProfile") {
    user.name = document.getElementById("p_name").value.trim() || user.name;
    user.email = document.getElementById("p_email").value.trim() || user.email;
    persistUser();
    render();
    toast("Profil disimpan");
  }

  // ----- Modal -----
  if (e.target.id === "cancelDelete" || e.target === confirmModal) {
    confirmModal.classList.remove("show");
    pendingDeleteId = null;
  }
  if (e.target.id === "confirmDelete") {
    tasks = tasks.filter(t => t.id !== pendingDeleteId);
    persistTasks();
    confirmModal.classList.remove("show");
    pendingDeleteId = null;
    render();
    toast("Tugas dihapus");
  }

  // ----- Logout -----
  if (e.target.closest("#logoutBtn")) {
    e.preventDefault();
    if (confirm("Yakin ingin keluar?")) {
      toast("Berhasil keluar (demo)");
    }
  }
});

// Filter & sort on dashboard
document.addEventListener("change", (e) => {
  if (e.target.id === "filterCategory" || e.target.id === "sortBy") {
    const catSel = document.getElementById("filterCategory");
    const sortSel = document.getElementById("sortBy");
    let list = [...tasks];
    if (catSel && catSel.value !== "all") list = list.filter(t => t.category === catSel.value);
    const sortVal = sortSel ? sortSel.value : "deadline";
    if (sortVal === "deadline") list.sort((a, b) => a.deadline.localeCompare(b.deadline));
    if (sortVal === "title") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sortVal === "status") list.sort((a, b) => a.done - b.done);
    document.getElementById("taskListWrap").innerHTML = renderTaskList(list);
  }
});

/* --------------------- INIT --------------------- */

if (!location.hash) location.hash = "#/dashboard";
render();
