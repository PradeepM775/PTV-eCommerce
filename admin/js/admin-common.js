/**
 * PRADEX Admin — unified shell (sidebar + topbar user + permissions)
 */

function adminLogout() {
    if (typeof Auth !== "undefined") Auth.adminLogout();
    // Back to main store (not admin login loop)
    try {
        location.href = "../index.html";
    } catch (e) {
        location.href = "login.html";
    }
}

function toggleAdminSidebar() {
    document.getElementById("sidebar")?.classList.toggle("open");
}

function normalizeAdminSession() {
    if (typeof Auth === "undefined" || !Auth.isAdminLoggedIn()) return null;
    const s = Auth.getAdminSession();
    if (!s) return null;
    if (!s.role) {
        s.role = "super_admin";
        s.can_delete = true;
        s.can_manage_staff = true;
        s.name = s.name || s.username || "Admin";
        s.username = s.username || "admin";
        Auth.setAdminSession(s);
    }
    return s;
}

function getAdminPageName() {
    return (location.pathname.split("/").pop() || "dashboard.html").toLowerCase();
}

function adminSidebarHTML(active) {
    const page = (active || getAdminPageName()).toLowerCase();
    const item = (href, label) => {
        const on = page === href.toLowerCase() ? " active" : "";
        return `<a href="${href}" class="${on.trim()}">${label}</a>`;
    };
    return `
    <div class="logo">
      <span class="logo-icon">P</span>
      <div class="logo-text">
        <strong>PRADEX Admin</strong>
        <span class="logo-sub">Electronics for a Smarter Tomorrow</span>
      </div>
    </div>
    <nav class="admin-nav" id="adminNav">
      ${item("dashboard.html", "Dashboard")}
      ${item("products.html", "Products")}
      ${item("add-product.html", "Add Product")}
      ${item("inventory.html", "Inventory")}
      ${item("orders.html", "Orders")}
      ${item("chat.html", "Chat Inbox")}
      ${item("purchasing.html", "Purchasing")}
      ${item("customers.html", "Customers")}
      ${item("categories.html", "Categories")}
      ${item("coupons.html", "Coupons")}
      ${item("reports.html", "Reports")}
      ${item("finance.html", "Finance")}
      ${item("staff.html", "Staff / Team")}
      ${item("settings.html", "Settings")}
      <a href="#" class="nav-logout" onclick="adminLogout();return false">Logout</a>
    </nav>
    <div class="admin-sidebar-footer">
      <strong>Build · Manage · Grow</strong>
      PRADEX Electronics
    </div>`;
}

function mountAdminSidebar() {
    const sidebar = document.getElementById("sidebar");
    if (!sidebar) return;
    sidebar.innerHTML = adminSidebarHTML(getAdminPageName());
}

function ensureAdminTopbar() {
    let topbar = document.querySelector(".admin-topbar");
    if (!topbar) return;

    // Ensure search + user block structure
    if (!topbar.querySelector(".admin-topbar-right")) {
        const right = document.createElement("div");
        right.className = "admin-topbar-right";
        right.innerHTML = `
          <div class="admin-avatar">P</div>
          <div class="admin-user-meta">
            <strong>Admin</strong>
            <span>PRADEX</span>
          </div>`;
        topbar.appendChild(right);
    }
    if (!topbar.querySelector(".admin-sidebar-toggle")) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "admin-sidebar-toggle";
        btn.setAttribute("aria-label", "Menu");
        btn.textContent = "☰";
        btn.onclick = () => document.getElementById("sidebar")?.classList.toggle("open");
        topbar.insertBefore(btn, topbar.firstChild);
    }
}

function updateAdminTopbarUser() {
    const s = normalizeAdminSession();
    if (!s) return;
    const nameEl = document.querySelector(".admin-user-meta strong");
    const roleEl = document.querySelector(".admin-user-meta span");
    if (nameEl) nameEl.textContent = s.name || s.username || "Admin";
    if (roleEl) {
        let label = s.role || "Admin";
        if (typeof StaffStore !== "undefined" && StaffStore.roleMeta) {
            label = StaffStore.roleMeta(s.role).label || label;
        }
        roleEl.textContent = label;
    }
    const av = document.querySelector(".admin-avatar");
    if (av) {
        const n = (s.name || s.username || "A").trim();
        av.textContent = n.charAt(0).toUpperCase();
    }
}

function filterAdminNavByRole() {
    const session = normalizeAdminSession();
    if (!session || typeof StaffStore === "undefined") return;

    document.querySelectorAll(".admin-nav a[href]").forEach(a => {
        const href = (a.getAttribute("href") || "").toLowerCase();
        if (!href || href === "#" || a.classList.contains("nav-logout")) return;

        if (href === "staff.html") {
            a.style.display = StaffStore.canManageStaff(session) ? "" : "none";
            return;
        }
        a.style.display = StaffStore.canAccessPage(session, href) ? "" : "none";
    });
}

function enforceStaffPageAccess() {
    const session = normalizeAdminSession();
    if (!session || typeof StaffStore === "undefined") return;
    const page = getAdminPageName();

    if (page === "staff.html" && !StaffStore.canManageStaff(session)) {
        alert("Access denied — Super Admin only");
        location.href = "dashboard.html";
        return;
    }
    if (!StaffStore.canAccessPage(session, page)) {
        alert("Access denied for your role");
        location.href = "dashboard.html";
    }
}

function requireDeletePermission(actionLabel) {
    const session = normalizeAdminSession();
    if (typeof StaffStore !== "undefined" && !StaffStore.canDelete(session)) {
        return false; // caller should use requestDeleteInstead
    }
    if (typeof StaffStore !== "undefined") {
        StaffStore.log("delete_attempt", actionLabel || "Delete action", session);
    }
    return true;
}

/** Staff without delete rights → send approval request (no page reload) */
async function requestDeleteInstead(type, targetId, targetLabel) {
    const session = normalizeAdminSession() || {};
    try {
        const res = await API.requestDelete({
            type: type,
            target_id: String(targetId),
            target_label: targetLabel || String(targetId),
            requested_by: session.username || session.name || "staff",
            requested_role: session.role || ""
        });
        if (res && res.success) {
            if (typeof Utils !== "undefined") Utils.toast(res.message || "Request sent to admin", "success");
            if (typeof StaffStore !== "undefined") {
                StaffStore.log("delete_request", type + " " + targetId, session);
            }
            // nudge notification badge without refresh
            if (typeof refreshNotificationBadge === "function") refreshNotificationBadge(true);
            return true;
        }
        if (typeof Utils !== "undefined") Utils.toast((res && res.message) || "Request failed", "error");
    } catch (e) {
        if (typeof Utils !== "undefined") Utils.toast("Network error", "error");
    }
    return false;
}

/** Direct delete if allowed, else request approval */
async function handleDeleteAction(type, targetId, targetLabel, doDeleteFn) {
    const session = normalizeAdminSession();
    if (typeof StaffStore !== "undefined" && StaffStore.canDelete(session)) {
        return await doDeleteFn();
    }
    // no permission → request
    if (!confirm("You need admin approval to delete.\n\nSend delete request to admin?")) return false;
    return await requestDeleteInstead(type, targetId, targetLabel);
}

/* ---- Live notifications (badge/toast only — never reloads page / forms) ---- */
window._ptvNotifState = window._ptvNotifState || { unread: 0, pending: 0, ids: {}, timer: null };

function isAdminFormBusy() {
    const ae = document.activeElement;
    if (!ae) return false;
    const tag = (ae.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") {
        // product entry / long forms — don't steal focus with heavy UI
        return true;
    }
    // dirty form heuristic
    const form = document.querySelector("form.admin-form, #productForm, #settingsForm, form#staffForm");
    if (form && form.dataset && form.dataset.dirty === "1") return true;
    return false;
}

function ensureNotifUI() {
    const topbar = document.querySelector(".admin-topbar");
    if (!topbar || document.getElementById("adminNotifBtn")) return;

    const wrap = document.createElement("div");
    wrap.className = "admin-notif-wrap";
    wrap.innerHTML = `
      <button type="button" class="admin-notif-btn" id="adminNotifBtn" title="Notifications" aria-label="Notifications">
        <span class="admin-notif-icon">🔔</span>
        <span class="admin-notif-badge" id="adminNotifBadge" hidden>0</span>
      </button>
      <div class="admin-notif-panel" id="adminNotifPanel" hidden>
        <div class="admin-notif-head">
          <strong>Notifications</strong>
          <button type="button" class="btn btn-outline btn-sm" id="adminNotifMarkRead">Mark read</button>
        </div>
        <div class="admin-notif-tabs" id="adminNotifTabs"></div>
        <div class="admin-notif-list" id="adminNotifList"><p class="admin-notif-empty">No notifications</p></div>
      </div>`;
    const right = topbar.querySelector(".admin-topbar-right");
    if (right) topbar.insertBefore(wrap, right);
    else topbar.appendChild(wrap);

    document.getElementById("adminNotifBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        const panel = document.getElementById("adminNotifPanel");
        panel.hidden = !panel.hidden;
        if (!panel.hidden) loadNotifPanel();
    });
    document.getElementById("adminNotifMarkRead").addEventListener("click", async () => {
        try { await API.markNotificationsRead(); } catch (e) {}
        window._ptvNotifState.unread = 0;
        updateNotifBadge();
        loadNotifPanel();
    });
    document.addEventListener("click", (e) => {
        const panel = document.getElementById("adminNotifPanel");
        const btn = document.getElementById("adminNotifBtn");
        if (!panel || panel.hidden) return;
        if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) panel.hidden = true;
    });
}

function updateNotifBadge() {
    const badge = document.getElementById("adminNotifBadge");
    if (!badge) return;
    const n = (window._ptvNotifState.unread || 0) + (window._ptvNotifState.pending || 0);
    if (n > 0) {
        badge.hidden = false;
        badge.textContent = n > 99 ? "99+" : String(n);
    } else {
        badge.hidden = true;
    }
}

async function refreshNotificationBadge(forceToast) {
    if (typeof API === "undefined" || !API.getNotificationSummary) return;
    if (typeof Auth === "undefined" || !Auth.isAdminLoggedIn()) return;
    try {
        const res = await API.getNotificationSummary();
        if (!res || !res.success || !res.data) return;
        const unread = Number(res.data.unread) || 0;
        const pending = Number(res.data.pending_deletes) || 0;
        const prevU = window._ptvNotifState.unread;
        const prevP = window._ptvNotifState.pending;
        window._ptvNotifState.unread = unread;
        window._ptvNotifState.pending = pending;
        window._ptvNotifState.latest = res.data.latest || [];
        updateNotifBadge();

        // Toast only when NEW items arrive — never reload page
        if (forceToast || unread > prevU || pending > prevP) {
            if ((unread > prevU || pending > prevP) && typeof Utils !== "undefined" && !isAdminFormBusy()) {
                const msg = pending > prevP
                    ? (pending + " delete request(s) pending")
                    : "New notification";
                Utils.toast(msg, "info");
            }
        }
    } catch (e) {}
}

async function loadNotifPanel() {
    const listEl = document.getElementById("adminNotifList");
    const tabsEl = document.getElementById("adminNotifTabs");
    if (!listEl) return;
    listEl.innerHTML = '<p class="admin-notif-empty">Loading…</p>';
    const session = normalizeAdminSession() || {};
    const isSuper = session.role === "super_admin";

    let html = "";
    if (isSuper) {
        try {
            const dres = await API.listDeleteRequests("pending");
            const reqs = (dres && dres.data) || [];
            if (tabsEl) tabsEl.innerHTML = '<span class="admin-notif-tab">Pending deletes: <strong>' + reqs.length + '</strong></span>';
            if (reqs.length) {
                html += reqs.map(r => `
                  <div class="admin-notif-item admin-notif-req">
                    <div class="admin-notif-title">Delete ${escNotif(r.type)} request</div>
                    <div class="admin-notif-msg">${escNotif(r.target_label || r.target_id)} · by ${escNotif(r.requested_by)}</div>
                    <div class="admin-notif-actions">
                      <button type="button" class="btn btn-primary btn-sm" data-approve="${escNotif(r.request_id)}">Approve</button>
                      <button type="button" class="btn btn-outline btn-sm" data-reject="${escNotif(r.request_id)}">Reject</button>
                    </div>
                  </div>`).join("");
            }
        } catch (e) {}
    }

    try {
        const nres = await API.listNotifications();
        const notes = (nres && nres.data) || [];
        if (notes.length) {
            html += notes.slice(0, 15).map(n => `
              <div class="admin-notif-item">
                <div class="admin-notif-title">${escNotif(n.title)}</div>
                <div class="admin-notif-msg">${escNotif(n.message)}</div>
                <div class="admin-notif-time">${n.at ? new Date(n.at).toLocaleString("en-IN") : ""}</div>
              </div>`).join("");
        }
    } catch (e) {}

    listEl.innerHTML = html || '<p class="admin-notif-empty">No notifications</p>';

    listEl.querySelectorAll("[data-approve]").forEach(btn => {
        btn.onclick = async () => {
            btn.disabled = true;
            const res = await API.reviewDeleteRequest({
                request_id: btn.getAttribute("data-approve"),
                decision: "approve",
                reviewed_by: (normalizeAdminSession() || {}).username || "admin"
            });
            if (typeof Utils !== "undefined") Utils.toast((res && res.message) || (res && res.success ? "Approved" : "Failed"), res && res.success ? "success" : "error");
            loadNotifPanel();
            refreshNotificationBadge(true);
        };
    });
    listEl.querySelectorAll("[data-reject]").forEach(btn => {
        btn.onclick = async () => {
            const note = prompt("Reject reason (optional)") || "";
            btn.disabled = true;
            const res = await API.reviewDeleteRequest({
                request_id: btn.getAttribute("data-reject"),
                decision: "reject",
                reviewed_by: (normalizeAdminSession() || {}).username || "admin",
                note
            });
            if (typeof Utils !== "undefined") Utils.toast((res && res.message) || "Rejected", res && res.success ? "success" : "error");
            loadNotifPanel();
            refreshNotificationBadge(true);
        };
    });
}

function escNotif(s) {
    return String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
}

function startNotificationPolling() {
    if (window._ptvNotifState.timer) return;
    ensureNotifUI();
    refreshNotificationBadge(false);
    // Poll quietly — only badge/toast, never full page refresh
    window._ptvNotifState.timer = setInterval(() => {
        if (document.hidden) return; // tab not visible
        refreshNotificationBadge(false);
    }, 12000);
}


function downloadCSV(filename, headers, rows) {
    const lines = [headers.join(",")].concat(
        rows.map(r => headers.map(h => {
            const v = r[h] == null ? "" : String(r[h]);
            return `"${v.replace(/"/g, '""')}"`;
        }).join(","))
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    a.download = filename;
    a.click();
}

function highlightAdminNav() {
    const page = getAdminPageName();
    document.querySelectorAll(".admin-nav a").forEach(a => {
        const href = (a.getAttribute("href") || "").toLowerCase();
        if (!href || href === "#") return;
        a.classList.toggle("active", href === page);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    if (!document.body.classList.contains("admin-body")) return;

    normalizeAdminSession();
    mountAdminSidebar();
    ensureAdminTopbar();
    highlightAdminNav();
    updateAdminTopbarUser();
    filterAdminNavByRole();
    enforceStaffPageAccess();

    document.querySelectorAll(".admin-nav a").forEach(a => {
        a.addEventListener("click", () => {
            if (window.innerWidth <= 900) {
                document.getElementById("sidebar")?.classList.remove("open");
            }
        });
    });

    // Mark forms dirty so polling never "feels like" a refresh of entry work
    document.querySelectorAll("form").forEach(f => {
        f.addEventListener("input", () => { f.dataset.dirty = "1"; }, { once: false });
    });

    startNotificationPolling();
});
