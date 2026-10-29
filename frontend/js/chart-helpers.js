/* =========================================================
   CloudMonitor Pro — Chart Builder
   One shared line-chart factory used by EC2, RDS, Lambda
   and the CloudWatch explorer so every metric chart in the
   product looks and behaves identically.
========================================================= */

Chart.defaults.font.family = "'IBM Plex Mono', ui-monospace, monospace";
Chart.defaults.font.size = 11;
Chart.defaults.color = "#7C8BA1";

const CM_GRID_COLOR = "rgba(255,255,255,0.06)";

const CM_PALETTE = [
    { line: "#00E5A0", fill: "rgba(0,229,160,.12)" },
    { line: "#3B9EFF", fill: "rgba(59,158,255,.08)" },
    { line: "#FFB020", fill: "rgba(255,176,32,.06)" },
    { line: "#FF4D6A", fill: "rgba(255,77,106,.08)" }
];

const cmChartRegistry = {};


/**
 * seriesList: [{ label, points, suffix, valueTransform, colorIndex }]
 * points are raw CloudWatch datapoints — normalized + time-formatted here.
 */
function renderMetricChart(canvasId, seriesList, options = {}) {

    const canvas = document.getElementById(canvasId);

    if (!canvas) return null;

    if (cmChartRegistry[canvasId]) {
        cmChartRegistry[canvasId].destroy();
        delete cmChartRegistry[canvasId];
    }

    /* Build a unified, sorted timestamp axis across all series */
    const timestampSet = new Set();

    seriesList.forEach(series => {
        normalizeMetricData(series.points).forEach(point => {
            timestampSet.add(point.Timestamp ?? point.timestamp);
        });
    });

    const timestamps = Array.from(timestampSet).sort(
        (a, b) => new Date(a) - new Date(b)
    );

    if (timestamps.length === 0) {
        return renderEmptyChart(canvas);
    }

    const labels = timestamps.map(formatTime);

    const datasets = seriesList.map((series, i) => {

        const map = {};

        normalizeMetricData(series.points).forEach(point => {

            const ts = point.Timestamp ?? point.timestamp;

            let value = Number(
                point.Average ?? point.average ?? point.Value ?? point.value ?? 0
            );

            if (series.valueTransform) value = series.valueTransform(value);

            map[ts] = value;

        });

        const tone = CM_PALETTE[series.colorIndex ?? i % CM_PALETTE.length];

        return {
            label: series.label,
            data: timestamps.map(ts => map[ts] ?? null),
            spanGaps: true,
            borderColor: tone.line,
            backgroundColor: tone.fill,
            pointBackgroundColor: tone.line,
            pointBorderColor: "#0A0E17",
            pointBorderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 5,
            borderWidth: 2,
            fill: series.fill ?? (seriesList.length === 1),
            tension: 0.4
        };

    });

    const suffix = seriesList[0]?.suffix ?? "";

    const chart = new Chart(canvas, {

        type: "line",

        data: { labels, datasets },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            interaction: { intersect: false, mode: "index" },

            plugins: {

                legend: {
                    display: seriesList.length > 1,
                    position: "top",
                    align: "end",
                    labels: { boxWidth: 8, boxHeight: 8, padding: 12, usePointStyle: true }
                },

                tooltip: {
                    backgroundColor: "#10151F",
                    borderColor: "#2C3644",
                    borderWidth: 1,
                    titleColor: "#E7ECF3",
                    bodyColor: "#E7ECF3",
                    padding: 10,
                    displayColors: seriesList.length > 1,
                    titleFont: { family: "'Inter', sans-serif", size: 11 },
                    bodyFont: { family: "'IBM Plex Mono', monospace", size: 12 },
                    callbacks: {
                        label: (context) => {
                            const v = context.raw;
                            if (v === null || v === undefined) return ` ${context.dataset.label}: —`;
                            return ` ${context.dataset.label}: ${Number(v).toFixed(2)}${suffix}`;
                        }
                    }
                }

            },

            scales: {

                x: {
                    grid: { color: CM_GRID_COLOR, drawTicks: false },
                    border: { display: false }
                },

                y: {
                    beginAtZero: true,
                    grid: { color: CM_GRID_COLOR, drawTicks: false },
                    border: { display: false },
                    ticks: {
                        callback: (value) => `${value}${suffix}`
                    }
                }

            }

        }

    });

    cmChartRegistry[canvasId] = chart;

    return chart;

}

function renderEmptyChart(canvas) {

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    return null;

}

function destroyChart(canvasId) {

    if (cmChartRegistry[canvasId]) {
        cmChartRegistry[canvasId].destroy();
        delete cmChartRegistry[canvasId];
    }

}
