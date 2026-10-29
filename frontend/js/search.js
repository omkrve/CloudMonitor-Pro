/* =========================================================
   CloudMonitor Pro — Global Search
   Cmd/Ctrl+K or the topbar box searches sidebar pages AND
   live resource names pulled from the CM cache.
========================================================= */

const SEARCH_PAGES = [
    { view: "dashboard", label: "Dashboard", icon: "chart-line" },
    { view: "ec2", label: "EC2 Monitoring", icon: "server" },
    { view: "s3", label: "S3 Buckets", icon: "database" },
    { view: "rds", label: "RDS Databases", icon: "database" },
    { view: "lambda", label: "Lambda Functions", icon: "bolt" },
    { view: "cloudwatch", label: "CloudWatch", icon: "cloud" },
    { view: "alerts", label: "Alerts", icon: "triangle-exclamation" },
    { view: "settings", label: "Settings", icon: "gear" }
];

let searchDropdownEl = null;


function initGlobalSearch() {

    const box = document.querySelector(".search-box");
    const input = document.getElementById("globalSearchInput");

    if (!box || !input) return;

    searchDropdownEl = document.createElement("div");
    searchDropdownEl.className = "search-dropdown";
    box.appendChild(searchDropdownEl);

    input.addEventListener("input", debounce(() => renderSearchResults(input.value), 100));
    input.addEventListener("focus", () => renderSearchResults(input.value));

    document.addEventListener("click", (e) => {
        if (!box.contains(e.target)) closeSearchDropdown();
    });

    input.addEventListener("keydown", (e) => {

        if (e.key === "Escape") {
            input.blur();
            closeSearchDropdown();
        }

        if (e.key === "Enter") {

            const first = searchDropdownEl.querySelector(".search-result");

            if (first) first.click();

        }

    });

    /* Cmd/Ctrl+K focuses search from anywhere */
    document.addEventListener("keydown", (e) => {

        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {

            e.preventDefault();
            input.focus();
            input.select();

        }

    });

}

function closeSearchDropdown() {
    searchDropdownEl?.classList.remove("search-dropdown-open");
}


/* =========================================================
   BUILD + RENDER RESULTS
========================================================= */

function renderSearchResults(rawQuery) {

    const query = rawQuery.trim().toLowerCase();

    if (!searchDropdownEl) return;

    if (!query) {

        searchDropdownEl.innerHTML = renderSearchSection("Jump to", SEARCH_PAGES.map(p => ({
            icon: p.icon,
            title: p.label,
            subtitle: "Page",
            onClick: `switchView('${p.view}')`
        })));

        searchDropdownEl.classList.add("search-dropdown-open");

        return;

    }

    const pageMatches = SEARCH_PAGES.filter(p => p.label.toLowerCase().includes(query));

    const resourceMatches = collectResourceMatches(query);

    const sections = [];

    if (pageMatches.length) {

        sections.push(renderSearchSection("Pages", pageMatches.map(p => ({
            icon: p.icon,
            title: p.label,
            subtitle: "Page",
            onClick: `switchView('${p.view}')`
        }))));

    }

    if (resourceMatches.length) {

        sections.push(renderSearchSection("Resources", resourceMatches.slice(0, 8)));

    }

    if (!pageMatches.length && !resourceMatches.length) {

        sections.push(`<div class="search-empty">No matches for "${escapeHtml(rawQuery)}"</div>`);

    }

    searchDropdownEl.innerHTML = sections.join("");
    searchDropdownEl.classList.add("search-dropdown-open");

}

function renderSearchSection(label, items) {

    if (!items.length) return "";

    return `
        <div class="search-section">
            <span class="search-section-label">${escapeHtml(label)}</span>
            ${items.map(item => `
                <div class="search-result" onclick="${item.onClick}">
                    <i class="fa-solid fa-${item.icon}"></i>
                    <div class="search-result-text">
                        <strong>${item.title}</strong>
                        <span>${item.subtitle}</span>
                    </div>
                </div>
            `).join("")}
        </div>
    `;

}


/* =========================================================
   RESOURCE MATCHING
   Reads straight from the CM cache — no network calls.
========================================================= */

function collectResourceMatches(query) {

    const matches = [];

    (CM.ec2 ?? []).forEach(item => {

        const id = item.instance_id ?? "";
        const name = item.name && item.name !== "N/A" ? item.name : "";

        if (`${id} ${name}`.toLowerCase().includes(query)) {

            matches.push({
                icon: "server",
                title: highlightMatch(name || id, query),
                subtitle: `EC2 · ${item.state ?? "unknown"}`,
                onClick: `goToResource('ec2', '${escapeJsString(id)}')`
            });

        }

    });

    (CM.s3 ?? []).forEach(item => {

        const name = item.bucket_name ?? "";

        if (name.toLowerCase().includes(query)) {

            matches.push({
                icon: "database",
                title: highlightMatch(name, query),
                subtitle: `S3 · ${item.region ?? ""}`,
                onClick: `goToResource('s3', '${escapeJsString(name)}')`
            });

        }

    });

    (CM.rds ?? []).forEach(item => {

        const id = item.identifier ?? "";

        if (id.toLowerCase().includes(query)) {

            matches.push({
                icon: "database",
                title: highlightMatch(id, query),
                subtitle: `RDS · ${item.status ?? ""}`,
                onClick: `goToResource('rds', '${escapeJsString(id)}')`
            });

        }

    });

    (CM.lambda ?? []).forEach(item => {

        const name = item.name ?? "";

        if (name.toLowerCase().includes(query)) {

            matches.push({
                icon: "bolt",
                title: highlightMatch(name, query),
                subtitle: `Lambda · ${item.runtime ?? ""}`,
                onClick: `goToResource('lambda', '${escapeJsString(name)}')`
            });

        }

    });

    (CM.alarms ?? []).forEach(item => {

        const name = item.alarm_name ?? "";

        if (name.toLowerCase().includes(query)) {

            matches.push({
                icon: "triangle-exclamation",
                title: highlightMatch(name, query),
                subtitle: `Alarm · ${item.state ?? ""}`,
                onClick: `goToResource('alerts', '${escapeJsString(name)}')`
            });

        }

    });

    return matches;

}

function highlightMatch(text, query) {

    const safe = escapeHtml(text ?? "—");

    if (!query) return safe;

    const idx = safe.toLowerCase().indexOf(query.toLowerCase());

    if (idx === -1) return safe;

    return `${safe.slice(0, idx)}<mark>${safe.slice(idx, idx + query.length)}</mark>${safe.slice(idx + query.length)}`;

}

function escapeJsString(str) {
    return String(str ?? "").replace(/'/g, "\\'");
}


/* =========================================================
   NAVIGATE + SELECT A SPECIFIC RESOURCE
========================================================= */

function goToResource(view, resourceId) {

    document.getElementById("globalSearchInput")?.blur();
    closeSearchDropdown();

    switchView(view);

    const selectorMap = {
        ec2: "ec2InstanceSelect",
        rds: "rdsInstanceSelect",
        lambda: "lambdaFunctionSelect"
    };

    const searchInputMap = {
        s3: "s3SearchInput",
        alerts: "alertsSearchInput"
    };

    if (selectorMap[view]) {

        waitForOption(selectorMap[view], resourceId, (selector) => {
            selector.value = resourceId;
            selector.dispatchEvent(new Event("change"));
        });

    }

    if (searchInputMap[view]) {

        waitForOption(searchInputMap[view], null, (input) => {
            input.value = resourceId;
            input.dispatchEvent(new Event("input"));
        });

    }

}

/**
 * Selects and tables populate asynchronously after switchView().
 * Poll briefly for the element (and, for selects, the option)
 * to exist before acting on it.
 */
function waitForOption(elementId, optionValue, callback, attempts = 20) {

    const el = document.getElementById(elementId);

    const ready = el && (
        optionValue === null ||
        Array.from(el.options ?? []).some(o => o.value === optionValue)
    );

    if (ready) {
        callback(el);
        return;
    }

    if (attempts <= 0) return;

    setTimeout(() => waitForOption(elementId, optionValue, callback, attempts - 1), 150);

}
