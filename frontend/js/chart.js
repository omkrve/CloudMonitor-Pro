/* =========================================================
   CloudMonitor Pro — Charts
   Uses real AWS CloudWatch data
========================================================= */


/* =========================================================
   CHART DEFAULTS
========================================================= */

Chart.defaults.font.family =
    "'IBM Plex Mono', ui-monospace, monospace";

Chart.defaults.font.size = 11;

Chart.defaults.color = "#7C8BA1";


const gridColor =
    "rgba(255,255,255,0.06)";


/* =========================================================
   FORMAT CLOUDWATCH TIMESTAMP
========================================================= */

function formatChartTime(timestamp) {

    const date = new Date(timestamp);

    if (isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleTimeString(
        "en-US",
        {
            hour: "numeric",
            minute: "2-digit"
        }
    );
}


/* =========================================================
   CREATE CPU CHART
========================================================= */

function createCPUChart(chartData) {

    const cpuCtx =
        document.getElementById(
            "cpuChart"
        );

    if (!cpuCtx) {
        return;
    }


    /* ---------------------------------------------
       Prepare CloudWatch data
    --------------------------------------------- */

    const labels =
        chartData.map(
            point =>
                formatChartTime(
                    point.Timestamp
                )
        );


    const values =
        chartData.map(
            point =>
                Number(
                    point.Average ?? 0
                )
        );


    /* ---------------------------------------------
       Create chart
    --------------------------------------------- */

    new Chart(cpuCtx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "CPU %",

                data: values,

                borderColor: "#00E5A0",

                backgroundColor:
                    "rgba(0,229,160,.12)",

                pointBackgroundColor:
                    "#00E5A0",

                pointBorderColor:
                    "#0A0E17",

                pointBorderWidth: 2,

                pointRadius: 3,

                pointHoverRadius: 5,

                borderWidth: 2,

                fill: true,

                tension: 0.4

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {

                intersect: false,

                mode: "index"

            },

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    backgroundColor:
                        "#10151F",

                    borderColor:
                        "#2C3644",

                    borderWidth: 1,

                    titleColor:
                        "#E7ECF3",

                    bodyColor:
                        "#00E5A0",

                    padding: 10,

                    displayColors: false,

                    titleFont: {
                        family:
                            "'Inter', sans-serif",
                        size: 11
                    },

                    bodyFont: {
                        family:
                            "'IBM Plex Mono', monospace",
                        size: 12
                    },

                    callbacks: {

                        label: function(context) {

                            return (
                                " CPU: " +
                                Number(
                                    context.raw
                                ).toFixed(2) +
                                "%"
                            );

                        }

                    }

                }

            },

            scales: {

                x: {

                    grid: {
                        color: gridColor,
                        drawTicks: false
                    },

                    border: {
                        display: false
                    }

                },

                y: {

                    grid: {
                        color: gridColor,
                        drawTicks: false
                    },

                    border: {
                        display: false
                    },

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {

                            return value + "%";

                        }

                    }

                }

            }

        }

    });

}


/* =========================================================
   CREATE NETWORK CHART
========================================================= */

function createNetworkChart(
    networkInData,
    networkOutData
) {

    const networkCtx =
        document.getElementById(
            "networkChart"
        );

    if (!networkCtx) {
        return;
    }


    /* ---------------------------------------------
       Create combined timestamp list
    --------------------------------------------- */

    const timestamps = [];


    networkInData.forEach(
        point => {

            if (
                !timestamps.includes(
                    point.Timestamp
                )
            ) {

                timestamps.push(
                    point.Timestamp
                );

            }

        }
    );


    networkOutData.forEach(
        point => {

            if (
                !timestamps.includes(
                    point.Timestamp
                )
            ) {

                timestamps.push(
                    point.Timestamp
                );

            }

        }
    );


    /* Sort timestamps */

    timestamps.sort(
        (a, b) =>
            new Date(a) - new Date(b)
    );


    /* ---------------------------------------------
       Labels
    --------------------------------------------- */

    const labels =
        timestamps.map(
            timestamp =>
                formatChartTime(
                    timestamp
                )
        );


    /* ---------------------------------------------
       Create lookup maps
    --------------------------------------------- */

    const networkInMap = {};

    const networkOutMap = {};


    networkInData.forEach(
        point => {

            networkInMap[
                point.Timestamp
            ] = Number(
                point.Average ?? 0
            );

        }
    );


    networkOutData.forEach(
        point => {

            networkOutMap[
                point.Timestamp
            ] = Number(
                point.Average ?? 0
            );

        }
    );


    /* ---------------------------------------------
       Convert Bytes → MB
    --------------------------------------------- */

    const networkInValues =
        timestamps.map(
            timestamp =>
                (
                    networkInMap[timestamp] ?? 0
                ) / (
                    1024 * 1024
                )
        );


    const networkOutValues =
        timestamps.map(
            timestamp =>
                (
                    networkOutMap[timestamp] ?? 0
                ) / (
                    1024 * 1024
                )
        );


    /* ---------------------------------------------
       Create Network Chart
    --------------------------------------------- */

    new Chart(networkCtx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [

                {

                    label: "Network In",

                    data: networkInValues,

                    borderColor: "#3B9EFF",

                    backgroundColor:
                        "rgba(59,158,255,.08)",

                    pointBackgroundColor:
                        "#3B9EFF",

                    pointBorderColor:
                        "#0A0E17",

                    pointBorderWidth: 2,

                    pointRadius: 3,

                    pointHoverRadius: 5,

                    borderWidth: 2,

                    fill: true,

                    tension: 0.4

                },

                {

                    label: "Network Out",

                    data: networkOutValues,

                    borderColor: "#FFB020",

                    backgroundColor:
                        "rgba(255,176,32,.06)",

                    pointBackgroundColor:
                        "#FFB020",

                    pointBorderColor:
                        "#0A0E17",

                    pointBorderWidth: 2,

                    pointRadius: 3,

                    pointHoverRadius: 5,

                    borderWidth: 2,

                    fill: false,

                    tension: 0.4

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            interaction: {

                intersect: false,

                mode: "index"

            },

            plugins: {

                legend: {

                    display: true,

                    position: "top",

                    align: "end",

                    labels: {

                        boxWidth: 8,

                        boxHeight: 8,

                        padding: 12,

                        usePointStyle: true

                    }

                },

                tooltip: {

                    backgroundColor:
                        "#10151F",

                    borderColor:
                        "#2C3644",

                    borderWidth: 1,

                    titleColor:
                        "#E7ECF3",

                    padding: 10,

                    displayColors: true,

                    titleFont: {

                        family:
                            "'Inter', sans-serif",

                        size: 11

                    },

                    bodyFont: {

                        family:
                            "'IBM Plex Mono', monospace",

                        size: 12

                    },

                    callbacks: {

                        label: function(context) {

                            return (
                                " " +
                                context.dataset.label +
                                ": " +
                                Number(
                                    context.raw
                                ).toFixed(2) +
                                " MB"
                            );

                        }

                    }

                }

            },

            scales: {

                x: {

                    grid: {

                        color: gridColor,

                        drawTicks: false

                    },

                    border: {

                        display: false

                    }

                },

                y: {

                    grid: {

                        color: gridColor,

                        drawTicks: false

                    },

                    border: {

                        display: false

                    },

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {

                            return value + " MB";

                        }

                    }

                }

            }

        }

    });

}


/* =========================================================
   LOAD CHARTS FROM DASHBOARD DATA
========================================================= */

function updateCharts(data) {

    if (!data) {
        return;
    }


    const charts =
        data.charts;


    if (!charts) {

        console.warn(
            "No chart data received from backend."
        );

        return;

    }


    /* ---------------------------------------------
       CPU
    --------------------------------------------- */

    const cpuData =
        charts.cpu ?? [];


    if (cpuData.length > 0) {

        createCPUChart(
            cpuData
        );

    }

    else {

        console.warn(
            "No CPU CloudWatch datapoints available."
        );

    }


    /* ---------------------------------------------
       Network
    --------------------------------------------- */

    const networkInData =
        charts.network_in ?? [];


    const networkOutData =
        charts.network_out ?? [];


    if (
        networkInData.length > 0 ||
        networkOutData.length > 0
    ) {

        createNetworkChart(
            networkInData,
            networkOutData
        );

    }

    else {

        console.warn(
            "No network CloudWatch datapoints available."
        );

    }

}