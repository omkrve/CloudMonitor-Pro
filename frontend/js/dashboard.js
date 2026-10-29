/* =========================================================
   CloudMonitor Pro — Dashboard Controller
========================================================= */


/* =========================================================
   LOAD DASHBOARD
========================================================= */

async function loadDashboard() {

    setDashboardSkeleton(true);

    const data = await fetchDashboardData();

    setDashboardSkeleton(false);

    if (!data) {

        showToast("Couldn't load the dashboard — is the Flask backend running?", "error");

        setStatusTicker("Backend unreachable", true);

        CM.backendOnline = false;
        setBackendConnectionState(false);

        return;

    }

    setBackendConnectionState(true);

    console.log("CloudMonitor Dashboard Data:", data);

    /* Warm the global cache so search works before each page is visited */
    CM.ec2 = data.ec2 ?? [];
    CM.s3 = data.s3 ?? [];
    CM.rds = data.rds ?? [];
    CM.lambda = data.lambda ?? [];
    CM.alarms = data.alerts ?? [];
    CM.backendOnline = true;

    updateNavAlertBadge();
    updateSummaryCards(data);
    updateStatus(data);
    updateCharts(data);

    setupCardNavigation();

}


/* =========================================================
   BACKEND CONNECTION INDICATOR (sidebar footer)
========================================================= */

function setBackendConnectionState(isOnline) {

    const footer = document.querySelector(".sidebar-footer");

    if (!footer) return;

    const dot = footer.querySelector(".dot-live");
    const label = footer.querySelector("span:last-child");

    if (dot) dot.style.background = isOnline ? "var(--accent)" : "var(--danger)";

    if (label) {
        label.innerText = isOnline
            ? "ap-south-1 · connected"
            : "ap-south-1 · disconnected";
    }

}


/* =========================================================
   SKELETON LOADING STATE
========================================================= */

function setDashboardSkeleton(isLoading) {

    qsa(".dashboard .card").forEach(card => {
        card.classList.toggle("card-loading", isLoading);
    });

}


/* =========================================================
   SUMMARY CARDS
========================================================= */

function updateSummaryCards(data) {

    const summary = data.summary ?? {};

    setText("runningInstances", summary.running_instances ?? 0);
    setText("bucketCount", summary.total_buckets ?? 0);
    setText("totalDatabases", summary.total_databases ?? 0);
    setText("totalFunctions", summary.total_functions ?? 0);

    const cpu = Number(data.metrics?.cpu_utilization ?? 0);
    setText("cpuUsage", `${cpu.toFixed(2)}%`);

    const healthEl = document.getElementById("healthStatus");
    const health = summary.overall_health;

    let status = "Unknown";
    let color = null;

    if (typeof health === "object" && health !== null) {
        status = health.status ?? "Unknown";
        color = health.color ?? null;
    } else if (health) {
        status = health;
    }

    if (healthEl) healthEl.innerText = status;

    applyHealthTone(status, color);

}

function applyHealthTone(status, color) {

    const card = document.getElementById("healthStatus")?.closest(".card");

    if (!card) return;

    const icon = card.querySelector(".icon");
    const badge = card.querySelector(".status");

    const toneMap = {
        Healthy: { icon: "green", badge: "success", label: "Excellent" },
        Warning: { icon: "orange", badge: "warning", label: "Degraded" },
        Critical: { icon: "red", badge: "danger", label: "Critical" }
    };

    const tone = toneMap[status] ?? { icon: "red", badge: "success", label: status };

    if (icon) {
        icon.classList.remove("blue", "green", "orange", "red");
        icon.classList.add(tone.icon);
    }

    if (badge) {
        badge.classList.remove("success", "warning", "danger");
        badge.classList.add(tone.badge);
        badge.textContent = tone.label;
    }

}


/* =========================================================
   CARD → PAGE NAVIGATION
========================================================= */

function setupCardNavigation() {

    qsa(".dashboard .card[data-view]").forEach(card => {

        if (card.dataset.wired) return;
        card.dataset.wired = "true";

        card.style.cursor = "pointer";

        card.addEventListener("click", () => {
            switchView(card.dataset.view);
        });

    });

}


/* =========================================================
   STATUS
========================================================= */

function updateStatus(data) {

    const alerts = (data.alerts ?? []).filter(a => a.state === "ALARM");

    if (alerts.length > 0) {

        setStatusTicker(
            `${alerts.length} active alert${alerts.length > 1 ? "s" : ""}`,
            true
        );

        return;

    }

    setStatusTicker("All systems operational", false);

}
