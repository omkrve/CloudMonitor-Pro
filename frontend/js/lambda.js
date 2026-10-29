/* =========================================================
   CloudMonitor Pro — Lambda Monitoring
========================================================= */

let lambdaFunctions = [];
let lambdaLoaded = false;


/* =========================================================
   INITIALIZE
========================================================= */

function initializeLambda() {

    setupLambdaSelector();

    if (!lambdaLoaded) loadLambdaFunctions();

}


/* =========================================================
   LOAD FUNCTIONS
========================================================= */

async function loadLambdaFunctions() {

    const selector = document.getElementById("lambdaFunctionSelect");
    const panel = document.getElementById("lambdaView");

    if (selector) selector.innerHTML = `<option value="">Loading functions...</option>`;

    const result = await fetchLambdaFunctions();

    if (!result.ok) {

        showToast("Couldn't load Lambda functions — check the backend.", "error");

        if (selector) selector.innerHTML = `<option value="">Unable to load functions</option>`;

        renderResourceEmptyState(panel, "bolt", "Backend unreachable",
            "Start the Flask API on :5000 to see live Lambda functions.");

        return;

    }

    lambdaFunctions = Array.isArray(result.data) ? result.data : [];

    CM.lambda = lambdaFunctions;
    lambdaLoaded = true;

    populateLambdaSelector();

}


/* =========================================================
   SELECTOR
========================================================= */

function populateLambdaSelector() {

    const selector = document.getElementById("lambdaFunctionSelect");
    const panel = document.getElementById("lambdaView");

    if (!selector) return;

    const previousValue = selector.value;

    selector.innerHTML = "";

    if (lambdaFunctions.length === 0) {

        selector.innerHTML = `<option value="">No Lambda functions found</option>`;

        clearLambdaView();

        renderResourceEmptyState(panel, "bolt", "No Lambda functions",
            "Deploy a function in ap-south-1 and it will show up here.");

        return;

    }

    hideResourceEmptyState(panel);

    lambdaFunctions.forEach(fn => {

        const option = document.createElement("option");

        option.value = fn.name ?? "";
        option.textContent = `${fn.name} — ${fn.runtime ?? ""}`;

        selector.appendChild(option);

    });

    selector.value = lambdaFunctions[0].name ?? "";

    loadSelectedLambda();

}

function setupLambdaSelector() {

    const selector = document.getElementById("lambdaFunctionSelect");

    if (!selector || selector.dataset.wired) return;

    selector.dataset.wired = "true";

    selector.addEventListener("change", loadSelectedLambda);

}


/* =========================================================
   LOAD SELECTED FUNCTION
========================================================= */

async function loadSelectedLambda() {

    const selector = document.getElementById("lambdaFunctionSelect");

    if (!selector) return;

    const functionName = selector.value;

    if (!functionName) {
        clearLambdaView();
        return;
    }

    const fn = lambdaFunctions.find(item => item.name === functionName);

    if (fn) updateLambdaInfo(fn);

    await loadLambdaMetrics(functionName);

}


/* =========================================================
   FUNCTION INFO
========================================================= */

function updateLambdaInfo(fn) {

    setText("lambdaRuntime", fn.runtime ?? "—");
    setText("lambdaMemory", fn.memory ? `${fn.memory} MB` : "—");
    setText("lambdaTimeout", fn.timeout ? `${fn.timeout}s` : "—");
    setText("lambdaHandler", fn.handler ?? "—");
    setText("lambdaLastModified", fn.last_modified ? formatDate(fn.last_modified) : "—");
    setText("lambdaState", capitalize(fn.state ?? "unknown"));

    const badge = document.getElementById("lambdaStatusBadge");

    if (badge) {

        const active = (fn.state ?? "").toLowerCase() === "active";

        badge.innerText = capitalize(fn.state ?? "unknown");
        badge.className = active ? "metric-status success" : "metric-status warning";

    }

}


/* =========================================================
   METRICS
========================================================= */

async function loadLambdaMetrics(functionName) {

    const result = await fetchLambdaMetrics(functionName);

    if (!result.ok) {
        showToast("Couldn't load CloudWatch metrics for this function.", "error");
        return;
    }

    const data = result.data;

    const invocationPoints = normalizeMetricData(data.invocations);
    const errorPoints = normalizeMetricData(data.errors);
    const durationPoints = normalizeMetricData(data.duration);
    const throttlePoints = normalizeMetricData(data.throttles);
    const concurrencyPoints = normalizeMetricData(data.concurrent_executions);

    setText("lambdaInvocations", latestValue(invocationPoints).toFixed(0));
    setText("lambdaErrors", latestValue(errorPoints).toFixed(0));
    setText("lambdaDuration", formatMs(latestValue(durationPoints)));
    setText("lambdaThrottles", latestValue(throttlePoints).toFixed(0));
    setText("lambdaConcurrency", latestValue(concurrencyPoints).toFixed(0));

    renderMetricChart("lambdaInvocationsChart", [
        { label: "Invocations", points: invocationPoints, suffix: "", colorIndex: 1 },
        { label: "Errors", points: errorPoints, suffix: "", colorIndex: 3 }
    ]);

    renderMetricChart("lambdaDurationChart", [
        { label: "Duration", points: durationPoints, suffix: " ms" }
    ]);

}


/* =========================================================
   CLEAR VIEW
========================================================= */

function clearLambdaView() {

    ["lambdaInvocations", "lambdaErrors", "lambdaThrottles", "lambdaConcurrency"].forEach(id => setText(id, "0"));
    setText("lambdaDuration", "0 ms");

    ["lambdaRuntime", "lambdaMemory", "lambdaTimeout", "lambdaHandler", "lambdaLastModified", "lambdaState"]
        .forEach(id => setText(id, "—"));

    destroyChart("lambdaInvocationsChart");
    destroyChart("lambdaDurationChart");

}
