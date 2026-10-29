/* =========================================================
   CloudMonitor Pro — EC2 Monitoring
========================================================= */

let ec2Instances = [];
let ec2Loaded = false;


/* =========================================================
   LOAD EC2 INSTANCES
========================================================= */

async function loadEC2Instances() {

    const selector = document.getElementById("ec2InstanceSelect");
    const panel = document.getElementById("ec2View");

    if (selector) selector.innerHTML = `<option value="">Loading instances...</option>`;

    const result = await fetchEC2Instances();

    if (!result.ok) {

        showToast("Couldn't load EC2 instances — check the backend.", "error");

        if (selector) selector.innerHTML = `<option value="">Unable to load instances</option>`;

        renderResourceEmptyState(panel, "server", "Backend unreachable",
            "Start the Flask API on :5000 to see live EC2 instances.");

        return;

    }

    const data = result.data;

    ec2Instances = Array.isArray(data)
        ? data
        : Array.isArray(data.instances) ? data.instances : [];

    CM.ec2 = ec2Instances;
    ec2Loaded = true;

    populateEC2Selector();

}


/* =========================================================
   POPULATE INSTANCE SELECTOR
========================================================= */

function populateEC2Selector() {

    const selector = document.getElementById("ec2InstanceSelect");

    if (!selector) return;

    const previousValue = selector.value;

    selector.innerHTML = "";

    if (ec2Instances.length === 0) {

        selector.innerHTML = `<option value="">No EC2 instances found</option>`;

        clearEC2View();

        renderResourceEmptyState(
            document.getElementById("ec2View"),
            "server",
            "No EC2 instances",
            "Launch an instance in ap-south-1 and it will show up here."
        );

        return;

    }

    hideResourceEmptyState(document.getElementById("ec2View"));

    ec2Instances.forEach(instance => {

        const option = document.createElement("option");

        const id = instance.instance_id ?? instance.id ?? instance.InstanceId ?? "";
        const state = instance.state ?? instance.State ?? "unknown";
        const type = instance.instance_type ?? instance.type ?? instance.InstanceType ?? "";
        const name = instance.name && instance.name !== "N/A" ? `${instance.name} — ` : "";

        option.value = id;
        option.textContent = `${name}${id} — ${type} — ${state}`;

        selector.appendChild(option);

    });

    const stillExists = ec2Instances.some(item =>
        (item.instance_id ?? item.id) === previousValue
    );

    selector.value = stillExists
        ? previousValue
        : (ec2Instances[0].instance_id ?? ec2Instances[0].id ?? "");

    loadSelectedEC2();

}

function setupEC2Selector() {

    const selector = document.getElementById("ec2InstanceSelect");

    if (!selector || selector.dataset.wired) return;

    selector.dataset.wired = "true";

    selector.addEventListener("change", loadSelectedEC2);

}


/* =========================================================
   LOAD SELECTED EC2
========================================================= */

async function loadSelectedEC2() {

    const selector = document.getElementById("ec2InstanceSelect");

    if (!selector) return;

    const instanceId = selector.value;

    if (!instanceId) {
        clearEC2View();
        return;
    }

    const instance = ec2Instances.find(item => {
        const id = item.instance_id ?? item.id ?? item.InstanceId;
        return id === instanceId;
    });

    if (instance) updateEC2InstanceInfo(instance);

    await loadEC2Metrics(instanceId);

}


/* =========================================================
   UPDATE INSTANCE INFORMATION
========================================================= */

function updateEC2InstanceInfo(instance) {

    const id = instance.instance_id ?? instance.id ?? "—";
    const state = instance.state ?? "unknown";
    const type = instance.instance_type ?? "—";
    const az = instance.availability_zone ?? "—";

    setText("ec2InstanceId", id);
    setText("ec2InstanceState", state);
    setText("ec2InstanceType", type);
    setText("ec2AvailabilityZone", az);
    setText("ec2InstanceStatus", capitalize(state));

    const badge = document.getElementById("ec2StatusBadge");

    if (badge) {

        const running = state.toLowerCase() === "running";

        badge.innerText = capitalize(state);
        badge.className = running ? "metric-status success" : "metric-status warning";

    }

}


/* =========================================================
   LOAD EC2 METRICS
========================================================= */

async function loadEC2Metrics(instanceId) {

    const result = await fetchEC2Metrics(instanceId);

    if (!result.ok) {
        showToast("Couldn't load CloudWatch metrics for this instance.", "error");
        return;
    }

    const data = result.data;

    const cpuPoints = normalizeMetricData(data.cpu);
    const networkInPoints = normalizeMetricData(data.network_in);
    const networkOutPoints = normalizeMetricData(data.network_out);
    const diskReadPoints = normalizeMetricData(data.disk_read);
    const diskWritePoints = normalizeMetricData(data.disk_write);

    setText("ec2CPU", `${latestValue(cpuPoints).toFixed(2)}%`);
    setText("ec2NetworkIn", `${(latestValue(networkInPoints) / 1024).toFixed(2)} KB`);
    setText("ec2NetworkOut", `${(latestValue(networkOutPoints) / 1024).toFixed(2)} KB`);
    setText("ec2DiskRead", latestValue(diskReadPoints).toFixed(2));
    setText("ec2DiskWrite", latestValue(diskWritePoints).toFixed(2));

    renderMetricChart("ec2CPUChart", [
        { label: "CPU %", points: cpuPoints, suffix: "%" }
    ]);

    renderMetricChart("ec2NetworkChart", [
        { label: "Network In", points: networkInPoints, suffix: " KB", valueTransform: v => v / 1024 },
        { label: "Network Out", points: networkOutPoints, suffix: " KB", valueTransform: v => v / 1024 }
    ]);

}


/* =========================================================
   CLEAR EC2 VIEW
========================================================= */

function clearEC2View() {

    ["ec2CPU", "ec2NetworkIn", "ec2NetworkOut", "ec2DiskRead", "ec2DiskWrite"].forEach(id =>
        setText(id, id === "ec2CPU" ? "0%" : "0")
    );

    ["ec2InstanceStatus", "ec2InstanceId", "ec2InstanceState", "ec2InstanceType", "ec2AvailabilityZone"]
        .forEach(id => setText(id, "—"));

    destroyChart("ec2CPUChart");
    destroyChart("ec2NetworkChart");

}


/* =========================================================
   INITIALIZE
========================================================= */

function initializeEC2() {

    setupEC2Selector();

    if (!ec2Loaded) loadEC2Instances();

}
