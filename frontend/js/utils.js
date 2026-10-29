/* =========================================================
   CloudMonitor Pro — Shared Utilities
========================================================= */


/* =========================================================
   DOM HELPERS
========================================================= */

function setText(elementId, value) {

    const element = document.getElementById(elementId);

    if (element) {
        element.innerText = value;
    }

}

function qs(selector, scope = document) {
    return scope.querySelector(selector);
}

function qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
}


/* =========================================================
   FORMATTERS
========================================================= */

function capitalize(value) {

    if (!value) return "";

    return value.charAt(0).toUpperCase() + value.slice(1);

}

function formatTime(timestamp) {

    if (!timestamp) return "";

    const date = new Date(timestamp);

    if (isNaN(date.getTime())) return "";

    return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
    });

}

function formatDate(timestamp) {

    if (!timestamp) return "—";

    const date = new Date(timestamp);

    if (isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });

}

function formatBytes(bytes) {

    const value = Number(bytes ?? 0);

    if (!value) return "0 B";

    const units = ["B", "KB", "MB", "GB", "TB"];

    let i = 0;
    let n = value;

    while (n >= 1024 && i < units.length - 1) {
        n /= 1024;
        i++;
    }

    return `${n.toFixed(n < 10 && i > 0 ? 2 : 0)} ${units[i]}`;

}

function formatMs(ms) {

    const value = Number(ms ?? 0);

    if (value >= 1000) {
        return `${(value / 1000).toFixed(2)} s`;
    }

    return `${value.toFixed(0)} ms`;

}

function truncateMiddle(str, max = 34) {

    if (!str || str.length <= max) return str ?? "—";

    const half = Math.floor((max - 3) / 2);

    return `${str.slice(0, half)}...${str.slice(str.length - half)}`;

}


/* =========================================================
   METRIC NORMALIZATION
   CloudWatch datapoint arrays may arrive in a few shapes
   depending on the route. Normalize once, use everywhere.
========================================================= */

function normalizeMetricData(data) {

    if (Array.isArray(data)) return data;

    if (data && Array.isArray(data.datapoints)) return data.datapoints;

    if (data && Array.isArray(data.data)) return data.data;

    return [];

}

function latestValue(points) {

    if (!points || !points.length) return 0;

    const latest = points[points.length - 1];

    return Number(
        latest.Average ??
        latest.average ??
        latest.Value ??
        latest.value ??
        0
    );

}


/* =========================================================
   EMPTY / ERROR STATE
   Drops a centered icon + message block into any resource
   page when there's nothing (or nothing reachable) to show.
========================================================= */

function renderResourceEmptyState(panel, icon, title, message) {

    if (!panel) return;

    hideResourceEmptyState(panel);

    const el = document.createElement("div");

    el.className = "cm-empty-state";
    el.innerHTML = `
        <i class="fa-solid fa-${icon}"></i>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(message)}</p>
    `;

    panel.appendChild(el);

}

function hideResourceEmptyState(panel) {

    if (!panel) return;

    panel.querySelectorAll(".cm-empty-state").forEach(el => el.remove());

}


/* =========================================================
   NAV ALERT BADGE
   Small red count badge next to "Alerts" in the sidebar,
   kept in sync whenever CM.alarms changes.
========================================================= */

function updateNavAlertBadge() {

    const badge = document.getElementById("navAlertBadge");

    if (!badge) return;

    const inAlarm = (CM.alarms ?? []).filter(a => a.state === "ALARM").length;

    if (inAlarm > 0) {
        badge.textContent = inAlarm;
        badge.style.display = "";
    } else {
        badge.style.display = "none";
    }

}


/* =========================================================
   MISC
========================================================= */

function debounce(fn, delay = 200) {

    let timer = null;

    return (...args) => {

        clearTimeout(timer);

        timer = setTimeout(() => fn(...args), delay);

    };

}

function escapeHtml(str) {

    if (str === null || str === undefined) return "";

    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

}
