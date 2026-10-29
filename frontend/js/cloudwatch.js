/* =========================================================
   CloudMonitor Pro — CloudWatch Explorer
   Pick a resource type + instance, see all its metrics.
   Also surfaces a live alarm-state summary.
========================================================= */

let cwInitialized = false;

const CW_RESOURCE_TYPES = {

    ec2: {
        label: "EC2 Instance",
        icon: "server",
        list: () => CM.ec2,
        loadList: async () => {
            const r = await fetchEC2Instances();
            return r.ok ? (Array.isArray(r.data) ? r.data : r.data.instances ?? []) : [];
        },
        idOf: item => item.instance_id,
        labelOf: item => `${item.instance_id} — ${item.instance_type ?? ""}`,
        metrics: async id => {
            const r = await fetchEC2Metrics(id);
            if (!r.ok) return null;
            return [
                { key: "cpu", label: "CPU Utilization", suffix: "%", points: r.data.cpu },
                { key: "network_in", label: "Network In", suffix: " KB", points: r.data.network_in, valueTransform: v => v / 1024 },
                { key: "network_out", label: "Network Out", suffix: " KB", points: r.data.network_out, valueTransform: v => v / 1024 },
                { key: "disk_read", label: "Disk Read Ops", suffix: "", points: r.data.disk_read },
                { key: "disk_write", label: "Disk Write Ops", suffix: "", points: r.data.disk_write }
            ];
        }
    },

    rds: {
        label: "RDS Database",
        icon: "database",
        list: () => CM.rds,
        loadList: async () => {
            const r = await fetchRDSDatabases();
            return r.ok ? r.data : [];
        },
        idOf: item => item.identifier,
        labelOf: item => `${item.identifier} — ${item.engine ?? ""}`,
        metrics: async id => {
            const r = await fetchRDSMetrics(id);
            if (!r.ok) return null;
            return [
                { key: "cpu", label: "CPU Utilization", suffix: "%", points: r.data.cpu_utilization },
                { key: "connections", label: "Database Connections", suffix: "", points: r.data.database_connections },
                { key: "storage", label: "Free Storage", suffix: " B", points: r.data.free_storage },
                { key: "read", label: "Read IOPS", suffix: "", points: r.data.read_iops },
                { key: "write", label: "Write IOPS", suffix: "", points: r.data.write_iops }
            ];
        }
    },

    lambda: {
        label: "Lambda Function",
        icon: "bolt",
        list: () => CM.lambda,
        loadList: async () => {
            const r = await fetchLambdaFunctions();
            return r.ok ? r.data : [];
        },
        idOf: item => item.name,
        labelOf: item => `${item.name} — ${item.runtime ?? ""}`,
        metrics: async id => {
            const r = await fetchLambdaMetrics(id);
            if (!r.ok) return null;
            return [
                { key: "invocations", label: "Invocations", suffix: "", points: r.data.invocations },
                { key: "errors", label: "Errors", suffix: "", points: r.data.errors },
                { key: "duration", label: "Duration", suffix: " ms", points: r.data.duration },
                { key: "throttles", label: "Throttles", suffix: "", points: r.data.throttles },
                { key: "concurrency", label: "Concurrent Executions", suffix: "", points: r.data.concurrent_executions }
            ];
        }
    }

};


/* =========================================================
   INITIALIZE
========================================================= */

function initCloudWatchExplorer() {

    setupCWTypeSelector();
    setupCWResourceSelector();

    loadCWAlarmSummary();

    if (!cwInitialized) {
        cwInitialized = true;
        switchCWResourceType("ec2");
    }

}

function setupCWTypeSelector() {

    const selector = document.getElementById("cwResourceType");

    if (!selector || selector.dataset.wired) return;

    selector.dataset.wired = "true";

    selector.addEventListener("change", () => switchCWResourceType(selector.value));

}

function setupCWResourceSelector() {

    const selector = document.getElementById("cwResourceSelect");

    if (!selector || selector.dataset.wired) return;

    selector.dataset.wired = "true";

    selector.addEventListener("change", () => loadCWMetrics(selector.value));

}


/* =========================================================
   SWITCH RESOURCE TYPE
========================================================= */

async function switchCWResourceType(typeKey) {

    const type = CW_RESOURCE_TYPES[typeKey];

    if (!type) return;

    const resourceSelector = document.getElementById("cwResourceSelect");
    const grid = document.getElementById("cwMetricsGrid");

    if (resourceSelector) resourceSelector.innerHTML = `<option value="">Loading...</option>`;
    if (grid) grid.innerHTML = "";

    let items = type.list();

    if (!items || items.length === 0) {
        items = await type.loadList();
    }

    if (!resourceSelector) return;

    if (!items || items.length === 0) {

        resourceSelector.innerHTML = `<option value="">No ${type.label.toLowerCase()}s found</option>`;

        renderResourceEmptyState(
            document.getElementById("cloudwatchView"),
            type.icon,
            `No ${type.label} resources`,
            "Once one exists in ap-south-1, its metrics will appear here."
        );

        return;

    }

    hideResourceEmptyState(document.getElementById("cloudwatchView"));

    resourceSelector.innerHTML = items
        .map(item => `<option value="${escapeHtml(type.idOf(item))}">${escapeHtml(type.labelOf(item))}</option>`)
        .join("");

    resourceSelector.value = type.idOf(items[0]);

    loadCWMetrics(resourceSelector.value);

}


/* =========================================================
   LOAD METRICS FOR SELECTED RESOURCE
========================================================= */

async function loadCWMetrics(resourceId) {

    const typeKey = document.getElementById("cwResourceType")?.value ?? "ec2";
    const type = CW_RESOURCE_TYPES[typeKey];
    const grid = document.getElementById("cwMetricsGrid");

    if (!resourceId || !type || !grid) return;

    grid.innerHTML = `<div class="cm-chart-loading">Loading metrics…</div>`;

    const metrics = await type.metrics(resourceId);

    if (!metrics) {
        grid.innerHTML = "";
        showToast("Couldn't load metrics for this resource.", "error");
        return;
    }

    grid.innerHTML = metrics.map(m => `
        <div class="resource-chart-card cw-metric-card">
            <div class="chart-header">
                <div>
                    <h3>${escapeHtml(m.label)}</h3>
                    <span class="chart-meta">CloudWatch &middot; Last 30 minutes</span>
                </div>
            </div>
            <div class="resource-chart-container cw-chart-container">
                <canvas id="cw-${m.key}"></canvas>
            </div>
        </div>
    `).join("");

    metrics.forEach(m => {

        renderMetricChart(`cw-${m.key}`, [
            { label: m.label, points: m.points, suffix: m.suffix, valueTransform: m.valueTransform }
        ]);

    });

}


/* =========================================================
   ALARM SUMMARY STRIP
========================================================= */

async function loadCWAlarmSummary() {

    const result = await fetchAlarms();

    const stripEl = document.getElementById("cwAlarmSummary");

    if (!stripEl) return;

    if (!result.ok) {

        stripEl.innerHTML = `<span class="pill pill-warning">Alarm data unavailable</span>`;

        return;

    }

    const alarms = Array.isArray(result.data) ? result.data : [];

    CM.alarms = alarms;
    updateNavAlertBadge();

    const counts = { OK: 0, ALARM: 0, INSUFFICIENT_DATA: 0 };

    alarms.forEach(a => {
        if (counts[a.state] !== undefined) counts[a.state]++;
    });

    stripEl.innerHTML = `
        <span class="pill pill-success"><i class="fa-solid fa-circle-check"></i> ${counts.OK} OK</span>
        <span class="pill pill-danger"><i class="fa-solid fa-triangle-exclamation"></i> ${counts.ALARM} in alarm</span>
        <span class="pill pill-warning"><i class="fa-solid fa-circle-question"></i> ${counts.INSUFFICIENT_DATA} insufficient data</span>
    `;

}
