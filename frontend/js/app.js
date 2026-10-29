/* =========================================================
   CloudMonitor Pro — Application Controller
   Data-driven view router. Every sidebar item declares
   data-view="<name>" and every <section> declares
   data-view-panel="<name>" — this file just wires them up.
========================================================= */


/* =========================================================
   VIEW REGISTRY
   title / subtitle shown in the topbar, and an onEnter hook
   that (re)loads that page's data. onEnter only runs the
   *first* time a view is opened unless refresh=true.
========================================================= */

const VIEWS = {

    dashboard: {
        title: "Dashboard",
        subtitle: "Cloud resource monitoring & alerting",
        onEnter: () => loadDashboard()
    },

    ec2: {
        title: "EC2 Monitoring",
        subtitle: "Monitor EC2 instances, CPU, network and disk activity",
        onEnter: () => initializeEC2()
    },

    s3: {
        title: "S3 Buckets",
        subtitle: "Storage inventory across every bucket in this account",
        onEnter: () => initializeS3()
    },

    rds: {
        title: "RDS Databases",
        subtitle: "Database instances, connections and storage headroom",
        onEnter: () => initializeRDS()
    },

    lambda: {
        title: "Lambda Functions",
        subtitle: "Invocations, errors and duration for every function",
        onEnter: () => initializeLambda()
    },

    cloudwatch: {
        title: "CloudWatch",
        subtitle: "Explore live metrics for any monitored resource",
        onEnter: () => initCloudWatchExplorer()
    },

    alerts: {
        title: "Alerts",
        subtitle: "CloudWatch alarms across every monitored resource",
        onEnter: () => initializeAlerts()
    },

    settings: {
        title: "Settings",
        subtitle: "Account, region and notification preferences",
        onEnter: () => showToast("Settings is on the roadmap — nothing to configure yet.", "info")
    }

};

let currentView = null;
const enteredViews = new Set();

/* Refresh functions always re-fetch, unlike onEnter which is lazy-once */
const REFRESH_FNS = {
    dashboard: () => loadDashboard(),
    ec2: () => loadEC2Instances(),
    s3: () => loadS3Buckets(),
    rds: () => loadRDSDatabases(),
    lambda: () => loadLambdaFunctions(),
    cloudwatch: () => loadCWAlarmSummary(),
    alerts: () => loadAlarms()
};


/* =========================================================
   DOM READY
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    startTelemetryClock();
    startStatusTicker();

    setupNavigation();
    initGlobalSearch();

    switchView("dashboard", { force: true });

    startAutoRefresh();

});


/* =========================================================
   AUTO REFRESH
   Keeps the currently open page's live data current without
   a manual reload. Light-touch — only refreshes what's visible.
========================================================= */

function startAutoRefresh() {

    setInterval(() => {

        REFRESH_FNS[currentView]?.();

    }, 30000);

}


/* =========================================================
   NAVIGATION
========================================================= */

function setupNavigation() {

    const navItems = qsa(".sidebar nav li[data-view]");

    if (!navItems.length) {
        console.warn("Navigation items not found.");
        return;
    }

    navItems.forEach(item => {

        item.addEventListener("click", () => {

            switchView(item.dataset.view);

        });

    });

}

/**
 * Switch the visible section, update the active nav item,
 * update the topbar copy, and lazily load that page's data.
 */
function switchView(viewName, { force = false, refresh = false } = {}) {

    const view = VIEWS[viewName];

    if (!view) return;

    if (viewName === currentView && !force) return;


    /* ---- panels ---- */

    qsa("[data-view-panel]").forEach(panel => {

        const match = panel.dataset.viewPanel === viewName;

        panel.style.display = match ? "" : "none";

        if (match) {
            panel.classList.remove("view-fade");
            void panel.offsetWidth; // restart animation
            panel.classList.add("view-fade");
        }

    });


    /* ---- nav active state ---- */

    qsa(".sidebar nav li[data-view]").forEach(item => {

        item.classList.toggle("active", item.dataset.view === viewName);

    });


    /* ---- topbar ---- */

    updatePageTitle(view.title, view.subtitle);

    currentView = viewName;


    /* ---- lazy load ---- */

    if (!enteredViews.has(viewName) || refresh) {

        enteredViews.add(viewName);

        view.onEnter?.();

    }

}


/* =========================================================
   UPDATE TOPBAR TITLE
========================================================= */

function updatePageTitle(title, subtitle) {

    const titleElement = qs(".topbar h1");
    const subtitleElement = qs(".topbar-sub p");

    if (titleElement) titleElement.innerText = title;
    if (subtitleElement) subtitleElement.innerText = subtitle;

}


/* =========================================================
   TELEMETRY CLOCK
========================================================= */

function startTelemetryClock() {

    const clockEl = document.getElementById("telemetryClock");

    if (!clockEl) return;

    function tick() {

        const time = new Date().toLocaleTimeString("en-US", { hour12: false });

        clockEl.innerHTML = `${time}<span>Local time</span>`;

    }

    tick();
    setInterval(tick, 1000);

}


/* =========================================================
   STATUS TICKER
========================================================= */

function startStatusTicker() {

    const tickerEl = document.getElementById("tickerText");

    if (!tickerEl) return;

    const idleMessages = [
        "All systems operational",
        "Cloud resources monitored",
        "CloudWatch telemetry active",
        "Monitoring ap-south-1",
        "No active incidents"
    ];

    let i = 0;

    setInterval(() => {

        /* Don't fight with an active-alert message */
        if (tickerEl.dataset.locked === "true") return;

        i = (i + 1) % idleMessages.length;

        tickerEl.style.opacity = 0;

        setTimeout(() => {
            tickerEl.innerText = idleMessages[i];
            tickerEl.style.opacity = 1;
        }, 200);

    }, 4000);

}

function setStatusTicker(message, locked = false) {

    const tickerEl = document.getElementById("tickerText");

    if (!tickerEl) return;

    tickerEl.dataset.locked = locked ? "true" : "false";

    tickerEl.style.opacity = 0;

    setTimeout(() => {
        tickerEl.innerText = message;
        tickerEl.style.opacity = 1;
    }, 200);

}
