/* =========================================================
   CloudMonitor Pro — Alerts
   Lists every CloudWatch alarm from /api/alarms.
========================================================= */

let alarmsData = [];
let alarmsLoaded = false;
let alarmStateFilter = "ALL";


/* =========================================================
   INITIALIZE
========================================================= */

function initializeAlerts() {

    setupAlertsSearch();
    setupAlertsFilterPills();

    if (!alarmsLoaded) loadAlarms();

}


/* =========================================================
   LOAD ALARMS
========================================================= */

async function loadAlarms() {

    const panel = document.getElementById("alertsView");

    setAlertsSkeleton(true);

    const result = await fetchAlarms();

    setAlertsSkeleton(false);

    if (!result.ok) {

        showToast("Couldn't load alarms — check the backend.", "error");

        renderResourceEmptyState(panel, "triangle-exclamation", "Backend unreachable",
            "Start the Flask API on :5000 to see live CloudWatch alarms.");

        alarmsData = [];
        renderAlertsList();

        return;

    }

    alarmsData = Array.isArray(result.data) ? result.data : [];

    CM.alarms = alarmsData;
    alarmsLoaded = true;

    updateNavAlertBadge();

    if (alarmsData.length === 0) {

        renderResourceEmptyState(panel, "circle-check", "No alarms configured",
            "Create a CloudWatch alarm and its state will show up here.");

    } else {

        hideResourceEmptyState(panel);

    }

    updateAlertsSummary();
    renderAlertsList();

}

function setAlertsSkeleton(isLoading) {

    qsa("#alertsView .resource-metric-card").forEach(card => {
        card.classList.toggle("card-loading", isLoading);
    });

}


/* =========================================================
   SUMMARY CARDS
========================================================= */

function updateAlertsSummary() {

    const counts = { OK: 0, ALARM: 0, INSUFFICIENT_DATA: 0 };

    alarmsData.forEach(a => {
        if (counts[a.state] !== undefined) counts[a.state]++;
    });

    setText("alertsTotal", alarmsData.length);
    setText("alertsInAlarm", counts.ALARM);
    setText("alertsOK", counts.OK);
    setText("alertsInsufficient", counts.INSUFFICIENT_DATA);

}


/* =========================================================
   FILTER PILLS
========================================================= */

function setupAlertsFilterPills() {

    qsa("#alertsFilterPills [data-state]").forEach(pill => {

        if (pill.dataset.wired) return;
        pill.dataset.wired = "true";

        pill.addEventListener("click", () => {

            alarmStateFilter = pill.dataset.state;

            qsa("#alertsFilterPills [data-state]").forEach(p =>
                p.classList.toggle("filter-pill-active", p === pill)
            );

            renderAlertsList();

        });

    });

}

function setupAlertsSearch() {

    const input = document.getElementById("alertsSearchInput");

    if (!input || input.dataset.wired) return;

    input.dataset.wired = "true";

    input.addEventListener("input", debounce(() => renderAlertsList(), 120));

}


/* =========================================================
   LIST
========================================================= */

const ALARM_STATE_TONE = {
    OK: "success",
    ALARM: "danger",
    INSUFFICIENT_DATA: "warning"
};

const ALARM_STATE_ICON = {
    OK: "circle-check",
    ALARM: "triangle-exclamation",
    INSUFFICIENT_DATA: "circle-question"
};

function renderAlertsList() {

    const list = document.getElementById("alertsList");

    if (!list) return;

    const query = (document.getElementById("alertsSearchInput")?.value ?? "").trim().toLowerCase();

    let rows = alarmsData.filter(a => {

        const matchesQuery = !query ||
            (a.alarm_name ?? "").toLowerCase().includes(query) ||
            (a.reason ?? "").toLowerCase().includes(query);

        const matchesFilter = alarmStateFilter === "ALL" || a.state === alarmStateFilter;

        return matchesQuery && matchesFilter;

    });

    if (rows.length === 0) {

        list.innerHTML = `
            <div class="cm-empty-state cm-empty-state-inline">
                <i class="fa-solid fa-magnifying-glass"></i>
                <h3>No alarms match</h3>
                <p>Try a different search term or filter.</p>
            </div>
        `;

        return;

    }

    /* ALARM first, then INSUFFICIENT_DATA, then OK */
    const order = { ALARM: 0, INSUFFICIENT_DATA: 1, OK: 2 };

    rows = rows.slice().sort((a, b) => (order[a.state] ?? 3) - (order[b.state] ?? 3));

    list.innerHTML = rows.map(alarm => `
        <div class="alarm-row alarm-row-${ALARM_STATE_TONE[alarm.state] ?? "info"}">
            <div class="alarm-row-icon">
                <i class="fa-solid fa-${ALARM_STATE_ICON[alarm.state] ?? "bell"}"></i>
            </div>
            <div class="alarm-row-body">
                <strong>${escapeHtml(alarm.alarm_name ?? "Unnamed alarm")}</strong>
                <span>${escapeHtml(alarm.reason ?? "No additional detail provided.")}</span>
            </div>
            <span class="pill pill-${ALARM_STATE_TONE[alarm.state] ?? "info"}">${escapeHtml(alarm.state ?? "UNKNOWN")}</span>
        </div>
    `).join("");

}
