(() => {
  const data = window.ORG_DATA;
  const maxHeadcount = Math.max(...data.departments.map((d) => d.headcount));

  const els = {
    siteTitle: document.getElementById("siteEgitoTitle"),
    brandSub: document.getElementById("brandSub"),
    statTotal: document.getElementById("statTotal"),
    statDepts: document.getElementById("statDepts"),
    overviewView: document.getElementById("overviewView"),
    departmentsView: document.getElementById("departmentsView"),
    deptGrid: document.getElementById("deptGrid"),
    detailPanel: document.getElementById("detailPanel"),
    searchInput: document.getElementById("searchInput"),
    btnOverview: document.getElementById("btnOverview"),
    btnDepartments: document.getElementById("btnDepartments"),
  };

  let activeDeptId = data.departments[0].id;
  let view = "overview";
  let query = "";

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
    const phases = phasesArr
      .map((p) => {
        const label = typeof p === "string" ? p : `${p.role}${p.count > 1 ? ` ×${p.count}` : ""}`;
        return `<span class="phase-chip">${escapeHtml(label)}</span>`;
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

    return `
      <article class="role-card ${role.level === "lead" ? "lead" : ""}">
        <div class="role-top">
          <h4 class="role-name">${escapeHtml(role.role)}</h4>
          ${count}
        </div>
        ${role.code ? `<span class="role-code">${escapeHtml(role.code)}</span>` : ""}
        ${people ? `<ul class="role-people">${people}</ul>` : ""}
        ${phases ? `<div class="phases">${phases}</div>` : ""}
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

  function setView(next) {
    view = next;
    els.btnOverview.classList.toggle("active", view === "overview");
    els.btnDepartments.classList.toggle("active", view === "departments");
    els.overviewView.classList.toggle("hidden", view !== "overview");
    els.departmentsView.classList.toggle("hidden", view !== "departments");
    if (view === "overview") renderOverview();
    else renderDeptGrid();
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

  els.searchInput.addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    if (view === "overview") renderOverview();
    else renderDeptGrid();
  });

  renderHeader();
  setView("overview");
})();
