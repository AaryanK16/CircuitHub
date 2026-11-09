
/*
    CIRCUITHUB
    MARKETPLACE / HOME
*/

// ================================
// INITIALIZE ICONS
// ================================

function initializeIcons() {
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }
}

// ================================
// ACTIVE NAVIGATION
// ================================

function setActiveNavigation() {
    const navItems = document.querySelectorAll(".nav-item");

    const currentPage =
        window.location.pathname.split("/").pop() ||
        "marketplace.html";

    navItems.forEach(function (item) {
        const link = item.getAttribute("href");

        item.classList.remove("active");
        item.removeAttribute("aria-current");

        if (link === currentPage) {
            item.classList.add("active");
            item.setAttribute("aria-current", "page");
        }
    });
}

// ================================
// SEARCH
// ================================

function setupSearch() {
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("homeSearch");

    if (!searchForm || !searchInput) {
        return;
    }

    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const searchText = searchInput.value.trim();

        const url = new URL("buy.html", window.location.href);

        if (searchText !== "") {
            url.searchParams.set("search", searchText);
        }

        window.location.href = url.href;
    });
}

// ================================
// PROFILE DISPLAY NAME
// ================================

function updateProfileDisplayName() {
    const nameElement = document.getElementById("profileDisplayName");

    if (!nameElement) {
        return;
    }

    try {
        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        const name =
            user.name ||
            user.fullName ||
            user.username ||
            user.firstName ||
            "User";

        nameElement.textContent = name;
    } catch (error) {
        console.error("Unable to load profile name:", error);
        nameElement.textContent = "User";
    }
}

// ================================
// NOTIFICATION BADGE
// Shows unread notifications
// ================================

async function updateNotificationBadge() {
    const badge = document.getElementById("notificationBadge");

    if (!badge) {
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        badge.style.display = "none";
        return;
    }

    try {
        const response = await fetch(
            "https://circuithub-backend.onrender.com/api/notifications",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            badge.style.display = "none";
            return;
        }

        const data = await response.json();
        const count = Number(data.unreadCount) || 0;

        if (count > 0) {
            badge.textContent = count > 99 ? "99+" : count;
            badge.style.display = "inline-flex";
            CircuitHubAnimations.badge(badge);
        } else {
            badge.style.display = "none";
        }
    } catch (error) {
        console.error(
            "Unable to load notification count:",
            error
        );

        badge.style.display = "none";
    }
}

// ================================
// INCOMING REQUEST BADGE
// Shows pending requests for seller
// ================================

async function updateIncomingRequestBadge() {
    const badge = document.getElementById("incomingRequestBadge");

    if (!badge) {
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        badge.style.display = "none";
        return;
    }

    try {
        const response = await fetch(
            "https://circuithub-backend.onrender.com/api/buy-requests/seller-requests",
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            badge.style.display = "none";
            return;
        }

        const data = await response.json();

        const requests = Array.isArray(data.requests)
            ? data.requests
            : [];

        const pendingCount = requests.filter(function (request) {
            return String(request.status).toLowerCase() === "pending";
        }).length;

        if (pendingCount > 0) {
            badge.textContent =
                pendingCount > 99 ? "99+" : pendingCount;

            badge.style.display = "inline-flex";
            CircuitHubAnimations.badge(badge);
        } else {
            badge.style.display = "none";
        }
    } catch (error) {
        console.error(
            "Unable to load incoming request count:",
            error
        );

        badge.style.display = "none";
    }
}

// Make badge functions available to other scripts.
window.updateNotificationBadge = updateNotificationBadge;
window.updateIncomingRequestBadge = updateIncomingRequestBadge;

// ================================
// INITIALIZE PAGE
// ================================

document.addEventListener("DOMContentLoaded", function () {
    initializeIcons();
    setActiveNavigation();
    setupSearch();
    updateProfileDisplayName();

    // Load both badges immediately.
    updateNotificationBadge();
    updateIncomingRequestBadge();

    // Refresh both counts every 30 seconds.
    setInterval(function () {
        updateNotificationBadge();
        updateIncomingRequestBadge();
    }, 30000);
});
