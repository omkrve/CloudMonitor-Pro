/* =========================================================
   CloudMonitor Pro — Toast Notifications
========================================================= */

function ensureToastRoot() {

    let root = document.getElementById("toastRoot");

    if (!root) {

        root = document.createElement("div");
        root.id = "toastRoot";
        root.className = "toast-root";
        document.body.appendChild(root);

    }

    return root;

}

function showToast(message, type = "info", duration = 4200) {

    const root = ensureToastRoot();

    const icons = {
        info: "fa-circle-info",
        success: "fa-circle-check",
        warning: "fa-triangle-exclamation",
        error: "fa-circle-exclamation"
    };

    const toast = document.createElement("div");

    toast.className = `toast toast-${type}`;

    toast.innerHTML = `
        <i class="fa-solid ${icons[type] ?? icons.info}"></i>
        <span>${escapeHtml(message)}</span>
    `;

    root.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("toast-visible");
    });

    setTimeout(() => {

        toast.classList.remove("toast-visible");

        setTimeout(() => toast.remove(), 300);

    }, duration);

}
