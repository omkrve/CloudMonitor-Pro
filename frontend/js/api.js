

const API_BASE = "http://127.0.0.1:5000";


async function apiRequest(path, { timeout = 12000 } = {}) {

    const controller = new AbortController();

    const timer = setTimeout(
        () => controller.abort(),
        timeout
    );

    try {

        const response = await fetch(
            `${API_BASE}${path}`,
            { signal: controller.signal }
        );

        clearTimeout(timer);

        if (!response.ok) {

            return {
                ok: false,
                data: null,
                status: response.status,
                error: `Server responded ${response.status}`
            };

        }

        const data = await response.json();

        return {
            ok: true,
            data,
            status: response.status,
            error: null
        };

    }

    catch (error) {

        clearTimeout(timer);

        const message =
            error.name === "AbortError"
                ? "Request timed out — is the backend running on :5000?"
                : "Can't reach the backend — is it running on :5000?";

        console.error(`API Error [${path}]:`, error);

        return {
            ok: false,
            data: null,
            status: 0,
            error: message
        };

    }

}


/* =========================================================
   DASHBOARD
========================================================= */

async function fetchDashboardData() {

    const result = await apiRequest("/api/dashboard");

    return result.ok ? result.data : null;

}


/* =========================================================
   EC2
========================================================= */

function fetchEC2Instances() {
    return apiRequest("/api/ec2");
}

function fetchEC2Metrics(instanceId) {
    return apiRequest(`/api/ec2/metrics/${encodeURIComponent(instanceId)}`);
}


/* =========================================================
   S3
========================================================= */

function fetchS3Buckets() {
    return apiRequest("/api/s3");
}


/* =========================================================
   RDS
========================================================= */

function fetchRDSDatabases() {
    return apiRequest("/api/rds");
}

function fetchRDSMetrics(dbIdentifier) {
    return apiRequest(`/api/rds/${encodeURIComponent(dbIdentifier)}/metrics`);
}


/* =========================================================
   LAMBDA
========================================================= */

function fetchLambdaFunctions() {
    return apiRequest("/api/lambda");
}

function fetchLambdaMetrics(functionName) {
    return apiRequest(`/api/lambda/${encodeURIComponent(functionName)}/metrics`);
}


/* =========================================================
   CLOUDWATCH ALARMS
========================================================= */

function fetchAlarms() {
    return apiRequest("/api/alarms");
}


/* =========================================================
   HEALTH
========================================================= */

function fetchBackendHealth() {
    return apiRequest("/health");
}


/* =========================================================
   GLOBAL RESOURCE CACHE
   Populated as each page loads. Powers the topbar search.
========================================================= */

const CM = {

    ec2: [],
    s3: [],
    rds: [],
    lambda: [],
    alarms: [],

    backendOnline: null

};

window.CM = CM;
