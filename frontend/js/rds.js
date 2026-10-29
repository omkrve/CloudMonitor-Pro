/* =========================================================
   CloudMonitor Pro — RDS Monitoring
========================================================= */

let rdsDatabases = [];
let rdsLoaded = false;


/* =========================================================
   INITIALIZE
========================================================= */

function initializeRDS() {

    setupRDSSelector();

    if (!rdsLoaded) loadRDSDatabases();

}


/* =========================================================
   LOAD DATABASES
========================================================= */

async function loadRDSDatabases() {

    const selector = document.getElementById("rdsInstanceSelect");
    const panel = document.getElementById("rdsView");

    if (selector) selector.innerHTML = `<option value="">Loading databases...</option>`;

    const result = await fetchRDSDatabases();

    if (!result.ok) {

        showToast("Couldn't load RDS databases — check the backend.", "error");

        if (selector) selector.innerHTML = `<option value="">Unable to load databases</option>`;

        renderResourceEmptyState(panel, "database", "Backend unreachable",
            "Start the Flask API on :5000 to see live RDS databases.");

        return;

    }

    rdsDatabases = Array.isArray(result.data) ? result.data : [];

    CM.rds = rdsDatabases;
    rdsLoaded = true;

    populateRDSSelector();

}


/* =========================================================
   SELECTOR
========================================================= */

function populateRDSSelector() {

    const selector = document.getElementById("rdsInstanceSelect");
    const panel = document.getElementById("rdsView");

    if (!selector) return;

    const previousValue = selector.value;

    selector.innerHTML = "";

    if (rdsDatabases.length === 0) {

        selector.innerHTML = `<option value="">No RDS databases found</option>`;

        clearRDSView();

        renderResourceEmptyState(panel, "database", "No RDS databases",
            "Launch a database instance in ap-south-1 and it will show up here.");

        return;

    }

    hideResourceEmptyState(panel);

    rdsDatabases.forEach(db => {

        const option = document.createElement("option");

        option.value = db.identifier ?? "";
        option.textContent = `${db.identifier} — ${db.engine ?? ""} — ${db.status ?? ""}`;

        selector.appendChild(option);

    });

    const stillExists = rdsDatabases.some(db => db.identifier === previousValue);

    selector.value = stillExists ? previousValue : (rdsDatabases[0].identifier ?? "");

    loadSelectedRDS();

}

function setupRDSSelector() {

    const selector = document.getElementById("rdsInstanceSelect");

    if (!selector || selector.dataset.wired) return;

    selector.dataset.wired = "true";

    selector.addEventListener("change", loadSelectedRDS);

}


/* =========================================================
   LOAD SELECTED DATABASE
========================================================= */

async function loadSelectedRDS() {

    const selector = document.getElementById("rdsInstanceSelect");

    if (!selector) return;

    const identifier = selector.value;

    if (!identifier) {
        clearRDSView();
        return;
    }

    const db = rdsDatabases.find(item => item.identifier === identifier);

    if (db) updateRDSInfo(db);

    await loadRDSMetrics(identifier);

}


/* =========================================================
   INSTANCE INFO
========================================================= */

function updateRDSInfo(db) {

    setText("rdsEngine", `${db.engine ?? "—"} ${db.engine_version ?? ""}`.trim());
    setText("rdsInstanceClass", db.instance_class ?? "—");
    setText("rdsEndpoint", db.endpoint ? `${db.endpoint}:${db.port ?? ""}` : "—");
    setText("rdsAvailabilityZone", db.availability_zone ?? "—");
    setText("rdsStorage", db.storage ? `${db.storage} GB` : "—");
    setText("rdsMultiAZ", db.multi_az ? "Yes" : "No");
    setText("rdsStatus", capitalize(db.status ?? "unknown"));

    const badge = document.getElementById("rdsStatusBadge");

    if (badge) {

        const available = (db.status ?? "").toLowerCase() === "available";

        badge.innerText = capitalize(db.status ?? "unknown");
        badge.className = available ? "metric-status success" : "metric-status warning";

    }

}


/* =========================================================
   METRICS
========================================================= */

async function loadRDSMetrics(identifier) {

    const result = await fetchRDSMetrics(identifier);

    if (!result.ok) {
        showToast("Couldn't load CloudWatch metrics for this database.", "error");
        return;
    }

    const data = result.data;

    const cpuPoints = normalizeMetricData(data.cpu_utilization);
    const connPoints = normalizeMetricData(data.database_connections);
    const storagePoints = normalizeMetricData(data.free_storage);
    const readPoints = normalizeMetricData(data.read_iops);
    const writePoints = normalizeMetricData(data.write_iops);

    setText("rdsCPU", `${latestValue(cpuPoints).toFixed(2)}%`);
    setText("rdsConnections", latestValue(connPoints).toFixed(0));
    setText("rdsFreeStorage", formatBytes(latestValue(storagePoints)));
    setText("rdsReadIOPS", latestValue(readPoints).toFixed(2));
    setText("rdsWriteIOPS", latestValue(writePoints).toFixed(2));

    renderMetricChart("rdsCPUChart", [
        { label: "CPU %", points: cpuPoints, suffix: "%" }
    ]);

    renderMetricChart("rdsConnectionsChart", [
        { label: "Connections", points: connPoints, suffix: "" }
    ]);

    renderMetricChart("rdsIOPSChart", [
        { label: "Read IOPS", points: readPoints, suffix: "", colorIndex: 1 },
        { label: "Write IOPS", points: writePoints, suffix: "", colorIndex: 2 }
    ]);

}


/* =========================================================
   CLEAR VIEW
========================================================= */

function clearRDSView() {

    ["rdsCPU", "rdsConnections", "rdsReadIOPS", "rdsWriteIOPS"].forEach(id => setText(id, "0"));
    setText("rdsFreeStorage", "0 B");

    ["rdsEngine", "rdsInstanceClass", "rdsEndpoint", "rdsAvailabilityZone", "rdsStorage", "rdsMultiAZ", "rdsStatus"]
        .forEach(id => setText(id, "—"));

    destroyChart("rdsCPUChart");
    destroyChart("rdsConnectionsChart");
    destroyChart("rdsIOPSChart");

}
