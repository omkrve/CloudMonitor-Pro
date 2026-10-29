/* =========================================================
   CloudMonitor Pro — S3 Buckets
========================================================= */

let s3Buckets = [];
let s3Loaded = false;
let s3SortKey = "bucket_name";
let s3SortDir = 1;


/* =========================================================
   INITIALIZE
========================================================= */

function initializeS3() {

    setupS3Search();
    setupS3SortHeaders();

    if (!s3Loaded) loadS3Buckets();

}


/* =========================================================
   LOAD BUCKETS
========================================================= */

async function loadS3Buckets() {

    const panel = document.getElementById("s3View");

    setS3Skeleton(true);

    const result = await fetchS3Buckets();

    setS3Skeleton(false);

    if (!result.ok) {

        showToast("Couldn't load S3 buckets — check the backend.", "error");

        renderResourceEmptyState(panel, "database", "Backend unreachable",
            "Start the Flask API on :5000 to see live S3 buckets.");

        s3Buckets = [];
        renderS3Table();

        return;

    }

    s3Buckets = Array.isArray(result.data) ? result.data : [];

    CM.s3 = s3Buckets;
    s3Loaded = true;

    if (s3Buckets.length === 0) {

        renderResourceEmptyState(panel, "database", "No S3 buckets",
            "Create a bucket in this account and it will show up here.");

    } else {

        hideResourceEmptyState(panel);

    }

    updateS3Summary();
    renderS3Table();

}

function setS3Skeleton(isLoading) {

    qsa("#s3View .resource-metric-card").forEach(card => {
        card.classList.toggle("card-loading", isLoading);
    });

}


/* =========================================================
   SUMMARY CARDS
========================================================= */

function updateS3Summary() {

    const totalObjects = s3Buckets.reduce((sum, b) => sum + Number(b.objects ?? 0), 0);
    const regions = new Set(s3Buckets.map(b => b.region ?? "unknown"));
    const avg = s3Buckets.length ? Math.round(totalObjects / s3Buckets.length) : 0;

    setText("s3TotalBuckets", s3Buckets.length);
    setText("s3TotalObjects", totalObjects.toLocaleString());
    setText("s3TotalRegions", regions.size);
    setText("s3AvgObjects", avg.toLocaleString());

}


/* =========================================================
   TABLE
========================================================= */

function setupS3SortHeaders() {

    qsa("#s3Table thead [data-sort]").forEach(th => {

        if (th.dataset.wired) return;
        th.dataset.wired = "true";

        th.addEventListener("click", () => {

            const key = th.dataset.sort;

            if (s3SortKey === key) {
                s3SortDir *= -1;
            } else {
                s3SortKey = key;
                s3SortDir = 1;
            }

            renderS3Table();

        });

    });

}

function setupS3Search() {

    const input = document.getElementById("s3SearchInput");

    if (!input || input.dataset.wired) return;

    input.dataset.wired = "true";

    input.addEventListener("input", debounce(() => renderS3Table(), 120));

}

function renderS3Table() {

    const tbody = document.getElementById("s3TableBody");

    if (!tbody) return;

    const query = (document.getElementById("s3SearchInput")?.value ?? "").trim().toLowerCase();

    let rows = s3Buckets.filter(b =>
        !query || (b.bucket_name ?? "").toLowerCase().includes(query) || (b.region ?? "").toLowerCase().includes(query)
    );

    rows = rows.slice().sort((a, b) => {

        const av = a[s3SortKey] ?? "";
        const bv = b[s3SortKey] ?? "";

        if (typeof av === "number" || typeof bv === "number") {
            return (Number(av) - Number(bv)) * s3SortDir;
        }

        return String(av).localeCompare(String(bv)) * s3SortDir;

    });

    qsa("#s3Table thead [data-sort]").forEach(th => {
        th.classList.toggle("sorted", th.dataset.sort === s3SortKey);
        th.dataset.dir = s3SortDir === 1 ? "asc" : "desc";
    });

    if (rows.length === 0) {

        tbody.innerHTML = `
            <tr class="cm-table-empty-row">
                <td colspan="5">No buckets match "${escapeHtml(query)}"</td>
            </tr>
        `;

        return;

    }

    tbody.innerHTML = rows.map(bucket => `
        <tr>
            <td>
                <div class="cm-table-primary">
                    <i class="fa-solid fa-database"></i>
                    <span>${escapeHtml(bucket.bucket_name)}</span>
                </div>
            </td>
            <td><span class="pill pill-info">${escapeHtml(bucket.region ?? "—")}</span></td>
            <td class="cm-mono">${Number(bucket.objects ?? 0).toLocaleString()}</td>
            <td class="cm-mono">${formatDate(bucket.creation_date)}</td>
            <td><span class="pill pill-success">Active</span></td>
        </tr>
    `).join("");

}
