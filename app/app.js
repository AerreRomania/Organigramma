(() => {
  const data = window.ORG_DATA;
  const maxHeadcount = Math.max(...data.departments.map((d) => d.headcount));

  const HIRING_STORAGE_KEY = "organigramma-egitto-hiring-plan";
  const WEEKDAY_SHORT = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];

  const els = {
    siteTitle: document.getElementById("siteEgittoTitle"),
    brandSub: document.getElementById("brandSub"),
    statTotal: document.getElementById("statTotal"),
    statDepts: document.getElementById("statDepts"),
    overviewView: document.getElementById("overviewView"),
    departmentsView: document.getElementById("departmentsView"),
    hiringView: document.getElementById("hiringView"),
    hiringGrid: document.getElementById("hiringGrid"),
    hiringSummary: document.getElementById("hiringSummary"),
    hiringMonthInput: document.getElementById("hiringMonthInput"),
    hiringPrevMonth: document.getElementById("hiringPrevMonth"),
    hiringNextMonth: document.getElementById("hiringNextMonth"),
    deptGrid: document.getElementById("deptGrid"),
    detailPanel: document.getElementById("detailPanel"),
    searchInput: document.getElementById("searchInput"),
    btnOverview: document.getElementById("btnOverview"),
    btnDepartments: document.getElementById("btnDepartments"),
    btnHiring: document.getElementById("btnHiring"),
  };

  let activeDeptId = data.departments[0].id;
  let view = "overview";
  let query = "";
  const now = new Date();
  let hiringYear = now.getFullYear();
  let hiringMonth = now.getMonth(); // 0-based
  let hiringPlan = loadHiringPlan();
  let hiringInitialized = false;

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function matchesQuery(text) {
    if (!query) return true;
    return String(text).toLowerCase().includes(query);
  }

  function deptMatches(dept) {
    if (!query) return true;
    if (matchesQuery(dept.name) || matchesQuery(dept.shortName || "")) return true;
    if (matchesQuery(dept.description || "")) return true;
    return flattenRoles(dept).some(
      (r) =>
        matchesQuery(r.role) ||
        (r.people || []).some((p) => matchesQuery(p.name)) ||
        (r.phases || []).some((p) => matchesQuery(typeof p === "string" ? p : p.role))
    );
  }

  function flattenRoles(dept) {
    const out = [];
    for (const group of dept.hierarchy || []) {
      out.push(group);
      for (const child of group.children || []) out.push(child);
    }
    return out;
  }

  function renderHeader() {
    if (els.siteTitle) {
      els.siteTitle.textContent = data.siteName || data.company;
    }
    els.brandSub.textContent = data.subtitle;
    els.statTotal.textContent = String(data.total);
    els.statDepts.textContent = String(data.departments.length);
  }

  function renderOverview() {
    const depts = data.departments.filter(deptMatches);
    const summaryCells = data.departments
      .map(
        (d) => `
      <div class="summary-cell">
        <span class="n">${d.headcount}</span>
        <span class="l">${escapeHtml(d.shortName || d.name)}</span>
      </div>`
      )
      .join("");

    const branches = depts
      .map(
        (d, i) => `
      <div class="branch" style="--dept-accent:${d.accent}; animation-delay:${i * 0.05}s">
        <button class="branch-card" type="button" data-open-dept="${d.id}">
          <strong>${escapeHtml(d.shortName || d.name)}</strong>
          <span>${d.headcount} persone</span>
        </button>
      </div>`
      )
      .join("");

    els.overviewView.innerHTML = `
      <div class="summary-banner">
        ${summaryCells}
        <div class="summary-cell total">
          <span class="n">${data.total}</span>
          <span class="l">Totale</span>
        </div>
      </div>
      <div class="tree-board">
        <div class="org-root">
          <div class="root-node">
            <h2>${escapeHtml(data.company)}</h2>
            <span>${data.total} persone · ${data.departments.length} reparti</span>
          </div>
          <div class="tree-stem"></div>
          <div class="tree-branches">
            ${
              branches ||
              `<div class="empty-state">Nessun risultato per “${escapeHtml(query)}”.</div>`
            }
          </div>
        </div>
        <p class="note-foot">${escapeHtml(data.note)}</p>
      </div>
    `;
  }

  function renderDeptGrid() {
    const depts = data.departments.filter(deptMatches);
    if (!depts.length) {
      els.deptGrid.innerHTML = `<div class="empty-state">Nessun reparto trovato.</div>`;
      els.detailPanel.classList.add("hidden");
      return;
    }

    if (!depts.some((d) => d.id === activeDeptId)) {
      activeDeptId = depts[0].id;
    }

    els.deptGrid.innerHTML = depts
      .map((d, i) => {
        const pct = Math.round((d.headcount / maxHeadcount) * 100);
        const active = d.id === activeDeptId ? "active" : "";
        return `
        <button
          class="dept-card ${active}"
          type="button"
          data-dept="${d.id}"
          style="--dept-accent:${d.accent}; animation-delay:${i * 0.04}s"
        >
          <h3 class="dept-name">${escapeHtml(d.name)}</h3>
          <div class="dept-count">${d.headcount} persone</div>
          <div class="dept-bar"><span style="width:${pct}%"></span></div>
        </button>`;
      })
      .join("");

    renderDetail();
  }

  function renderRoleCard(role) {
    const people = (role.people || [])
      .map(
        (p) =>
          `<li>${escapeHtml(p.name)}${p.squadra ? ` · ${escapeHtml(p.squadra)}` : ""}</li>`
      )
      .join("");

    const phasesArr = role.phases || [];
    // Collapse same mansione into one row with × N (never expand duplicates).
    const mansioneRows = [];
    for (const p of phasesArr) {
      const name = typeof p === "string" ? p : p.role;
      const n = typeof p === "string" ? 1 : Math.max(1, Number(p.count) || 1);
      const prev = mansioneRows[mansioneRows.length - 1];
      if (prev && prev.name === name) prev.count += n;
      else mansioneRows.push({ name, count: n });
    }
    const phases = mansioneRows
      .map((row) => {
        const label = row.count > 1 ? `${row.name} × ${row.count}` : row.name;
        return `<li class="phase-chip mansione-row">${escapeHtml(label)}</li>`;
      })
      .join("");

    const lines = (role.lines || [])
      .map((l) => `<span class="line-pill">${escapeHtml(l)}</span>`)
      .join("");

    const count =
      typeof role.count === "number"
        ? `<span class="role-count">${role.count}</span>`
        : "";

    if (query) {
      const hay = [
        role.role,
        ...(role.people || []).map((p) => p.name),
        ...phasesArr.map((p) => (typeof p === "string" ? p : p.role)),
      ].join(" ");
      if (!matchesQuery(hay) && role.kind !== "line-template") {
        /* still show if parent group matched via dept */
      }
    }

    const cardClass = [
      "role-card",
      role.level === "lead" ? "lead" : "",
      mansioneRows.length ? "has-mansioni" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <article class="${cardClass}">
        <div class="role-top">
          <h4 class="role-name">${escapeHtml(role.role)}</h4>
          ${count}
        </div>
        ${role.code ? `<span class="role-code">${escapeHtml(role.code)}</span>` : ""}
        ${role.note ? `<p class="group-note">${escapeHtml(role.note)}</p>` : ""}
        ${people ? `<ul class="role-people">${people}</ul>` : ""}
        ${phases ? `<ul class="phases mansioni-col" aria-label="Mansioni">${phases}</ul>` : ""}
        ${lines ? `<div class="lines-row">${lines}</div>` : ""}
      </article>`;
  }

  function renderDetail() {
    const dept = data.departments.find((d) => d.id === activeDeptId);
    if (!dept) {
      els.detailPanel.classList.add("hidden");
      return;
    }

    els.detailPanel.classList.remove("hidden");
    els.detailPanel.dataset.dept = dept.id;
    els.detailPanel.style.setProperty("--dept-accent", dept.accent);

    const metaExtras = [];
    if (dept.meta?.retelinee) {
      metaExtras.push(`
        <div class="meta-chip">
          <span>Retelinee</span>
          <strong>${dept.meta.retelinee}</strong>
        </div>`);
    }
    if (dept.meta?.squadre) {
      metaExtras.push(`
        <div class="meta-chip">
          <span>Squadre</span>
          <strong>${dept.meta.squadre.length}</strong>
        </div>`);
    }

    const groups = (dept.hierarchy || [])
      .map((group) => {
        const children = (group.children || []).filter((c) => {
          if (!query) return true;
          const hay = [
            c.role,
            group.role,
            ...(c.people || []).map((p) => p.name),
            ...(c.phases || []).map((p) => (typeof p === "string" ? p : p.role)),
          ].join(" ");
          return matchesQuery(hay) || matchesQuery(dept.name);
        });

        if (query && !children.length && !matchesQuery(group.role) && !matchesQuery(dept.name)) {
          return "";
        }

        const cards = (children.length ? children : group.children || [])
          .map(renderRoleCard)
          .join("");

        return `
          <section class="group">
            <div class="group-head">
              <h3>${escapeHtml(group.role)}</h3>
              ${group.kind ? `<span class="badge ${group.kind}">${escapeHtml(group.kind)}</span>` : ""}
              ${typeof group.count === "number" ? `<span class="badge">${group.count}</span>` : ""}
            </div>
            ${group.note ? `<p class="group-note">${escapeHtml(group.note)}</p>` : ""}
            <div class="role-grid">${cards}</div>
          </section>`;
      })
      .join("");

    els.detailPanel.innerHTML = `
      <div class="detail-hero">
        <div>
          <h2>${escapeHtml(dept.name)}</h2>
          <p>${escapeHtml(dept.description || "")}</p>
        </div>
        <div class="detail-meta">
          <div class="meta-chip">
            <span>Organico</span>
            <strong>${dept.headcount}</strong>
          </div>
          ${metaExtras.join("")}
        </div>
      </div>
      <div class="detail-body">
        ${groups || `<div class="empty-state">Nessun ruolo corrisponde alla ricerca.</div>`}
      </div>
    `;
  }

  function loadHiringPlan() {
    try {
      const raw = localStorage.getItem(HIRING_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveHiringPlan() {
    try {
      localStorage.setItem(HIRING_STORAGE_KEY, JSON.stringify(hiringPlan));
    } catch {
      /* ignore quota / private mode */
    }
  }

  function toIsoDate(year, monthIndex, day) {
    const m = String(monthIndex + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  }

  function monthValue(year, monthIndex) {
    return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  }

  function parseNonNegInt(value) {
    if (value === "" || value == null) return 0;
    const n = Number.parseInt(String(value), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function getDayEntry(iso) {
    const entry = hiringPlan[iso];
    if (!entry || typeof entry !== "object") return { needed: 0, hired: 0 };
    return {
      needed: parseNonNegInt(entry.needed),
      hired: parseNonNegInt(entry.hired),
    };
  }

  function setDayField(iso, field, rawValue) {
    const next = parseNonNegInt(rawValue);
    const current = getDayEntry(iso);
    current[field] = next;
    if (!current.needed && !current.hired) {
      delete hiringPlan[iso];
    } else {
      hiringPlan[iso] = current;
    }
    saveHiringPlan();
    updateHiringSummary();
    const cell = els.hiringGrid?.querySelector(`[data-date="${iso}"]`);
    if (cell) {
      cell.classList.toggle("has-data", Boolean(hiringPlan[iso]));
    }
  }

  function shiftHiringMonth(delta) {
    const d = new Date(hiringYear, hiringMonth + delta, 1);
    hiringYear = d.getFullYear();
    hiringMonth = d.getMonth();
    renderHiringCalendar();
  }

  function updateHiringSummary() {
    if (!els.hiringSummary) return;
    const daysInMonth = new Date(hiringYear, hiringMonth + 1, 0).getDate();
    let needed = 0;
    let hired = 0;
    for (let day = 1; day <= daysInMonth; day += 1) {
      const entry = getDayEntry(toIsoDate(hiringYear, hiringMonth, day));
      needed += entry.needed;
      hired += entry.hired;
    }
    const gap = Math.max(0, needed - hired);
    els.hiringSummary.innerHTML = `
      <div class="hiring-summary-chip">
        <span>Da assumere</span>
        <strong>${needed}</strong>
      </div>
      <div class="hiring-summary-chip">
        <span>Assunti</span>
        <strong>${hired}</strong>
      </div>
      <div class="hiring-summary-chip gap">
        <span>Scarto</span>
        <strong>${gap}</strong>
      </div>`;
  }

  function renderHiringCalendar() {
    if (!els.hiringGrid || !els.hiringMonthInput) return;

    els.hiringMonthInput.value = monthValue(hiringYear, hiringMonth);

    const firstDow = new Date(hiringYear, hiringMonth, 1).getDay(); // 0=Sun
    const mondayOffset = (firstDow + 6) % 7; // Monday-first grid
    const daysInMonth = new Date(hiringYear, hiringMonth + 1, 0).getDate();
    const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

    const cells = [];
    for (let i = 0; i < mondayOffset; i += 1) {
      cells.push(`<div class="hiring-day empty" aria-hidden="true"></div>`);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(hiringYear, hiringMonth, day);
      const entry = getDayEntry(iso);
      const isToday = iso === todayIso;
      const hasData = Boolean(hiringPlan[iso]);
      const weekday = WEEKDAY_SHORT[new Date(hiringYear, hiringMonth, day).getDay()];
      const neededVal = entry.needed || "";
      const hiredVal = entry.hired || "";
      cells.push(`
        <div
          class="hiring-day${isToday ? " is-today" : ""}${hasData ? " has-data" : ""}"
          data-date="${iso}"
          role="gridcell"
        >
          <div class="hiring-day-num" aria-label="${day} ${weekday}">
            <span class="hiring-day-weekday">${weekday}</span>
            ${day}
          </div>
          <div class="hiring-day-fields">
            <div class="hiring-field">
              <label for="hire-need-${iso}">Da assumere</label>
              <input
                id="hire-need-${iso}"
                type="number"
                inputmode="numeric"
                min="0"
                step="1"
                data-date="${iso}"
                data-field="needed"
                value="${neededVal}"
                placeholder="0"
              />
            </div>
            <div class="hiring-field">
              <label for="hire-done-${iso}">Assunti</label>
              <input
                id="hire-done-${iso}"
                type="number"
                inputmode="numeric"
                min="0"
                step="1"
                data-date="${iso}"
                data-field="hired"
                value="${hiredVal}"
                placeholder="0"
              />
            </div>
          </div>
        </div>`);
    }

    els.hiringGrid.innerHTML = cells.join("");
    updateHiringSummary();
    hiringInitialized = true;
  }

  function initHiringCalendar() {
    if (hiringInitialized) {
      renderHiringCalendar();
      return;
    }
    renderHiringCalendar();
  }

  function setView(next) {
    view = next;
    els.btnOverview.classList.toggle("active", view === "overview");
    els.btnDepartments.classList.toggle("active", view === "departments");
    els.btnHiring.classList.toggle("active", view === "hiring");
    els.overviewView.classList.toggle("hidden", view !== "overview");
    els.departmentsView.classList.toggle("hidden", view !== "departments");
    els.hiringView.classList.toggle("hidden", view !== "hiring");
    if (view === "overview") renderOverview();
    else if (view === "departments") renderDeptGrid();
    else if (view === "hiring") initHiringCalendar();
  }

  function scrollToDetail() {
    requestAnimationFrame(() => {
      els.detailPanel.scrollIntoView({
        behavior: "smooth",
        block: window.matchMedia("(max-width: 640px)").matches
          ? "nearest"
          : "start",
      });
    });
  }

  function openDepartment(id) {
    activeDeptId = id;
    setView("departments");
    scrollToDetail();
  }

  document.addEventListener("click", (e) => {
    const deptBtn = e.target.closest("[data-dept]");
    if (deptBtn) {
      activeDeptId = deptBtn.getAttribute("data-dept");
      renderDeptGrid();
      if (window.matchMedia("(max-width: 640px)").matches) {
        scrollToDetail();
      }
      return;
    }
    const openBtn = e.target.closest("[data-open-dept]");
    if (openBtn) {
      openDepartment(openBtn.getAttribute("data-open-dept"));
    }
  });

  els.btnOverview.addEventListener("click", () => setView("overview"));
  els.btnDepartments.addEventListener("click", () => setView("departments"));
  els.btnHiring.addEventListener("click", () => setView("hiring"));

  if (els.hiringPrevMonth) {
    els.hiringPrevMonth.addEventListener("click", () => shiftHiringMonth(-1));
  }
  if (els.hiringNextMonth) {
    els.hiringNextMonth.addEventListener("click", () => shiftHiringMonth(1));
  }
  if (els.hiringMonthInput) {
    els.hiringMonthInput.addEventListener("change", () => {
      const value = els.hiringMonthInput.value;
      if (!value || !/^\d{4}-\d{2}$/.test(value)) return;
      const [y, m] = value.split("-").map(Number);
      hiringYear = y;
      hiringMonth = m - 1;
      renderHiringCalendar();
    });
  }
  if (els.hiringGrid) {
    els.hiringGrid.addEventListener("change", (e) => {
      const input = e.target.closest("input[data-date][data-field]");
      if (!input) return;
      setDayField(input.getAttribute("data-date"), input.getAttribute("data-field"), input.value);
      const n = parseNonNegInt(input.value);
      input.value = n ? String(n) : "";
    });
    els.hiringGrid.addEventListener("input", (e) => {
      const input = e.target.closest("input[data-date][data-field]");
      if (!input) return;
      setDayField(input.getAttribute("data-date"), input.getAttribute("data-field"), input.value);
    });
  }

  els.searchInput.addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    if (view === "overview") renderOverview();
    else if (view === "departments") renderDeptGrid();
  });

  renderHeader();
  setView("overview");
})();
