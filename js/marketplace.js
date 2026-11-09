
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
            "https://circuithub-backend.onrender.com/api/notifications/unread-count",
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

            // Animate only when count changes
            if (badge.dataset.count !== String(count)) {
                if (
                    window.CircuitHubAnimations &&
                    typeof CircuitHubAnimations.badge === "function"
                ) {
                    CircuitHubAnimations.badge(badge);
                }
            }

            badge.dataset.count = String(count);

        } else {
            badge.style.display = "none";
            badge.dataset.count = "0";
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
            "https://circuithub-backend.onrender.com/api/buy-requests/seller-requests/count",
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
        const pendingCount = Number(data.pendingCount) || 0;

        if (pendingCount > 0) {
            badge.textContent =
                pendingCount > 99 ? "99+" : pendingCount;

            badge.style.display = "inline-flex";

            // Animate only when count changes
            if (badge.dataset.count !== String(pendingCount)) {
                if (
                    window.CircuitHubAnimations &&
                    typeof CircuitHubAnimations.badge === "function"
                ) {
                    CircuitHubAnimations.badge(badge);
                }
            }

            badge.dataset.count = String(pendingCount);

        } else {
            badge.style.display = "none";
            badge.dataset.count = "0";
        }

    } catch (error) {
        console.error(
            "Unable to load incoming request count:",
            error
        );

        badge.style.display = "none";
    }
}

// ================================
// MAKE FUNCTIONS AVAILABLE
// ================================

window.updateNotificationBadge = updateNotificationBadge;
window.updateIncomingRequestBadge = updateIncomingRequestBadge;

// ================================
// REFRESH BOTH BADGES
// ================================

function refreshBadges() {
    updateNotificationBadge();
    updateIncomingRequestBadge();
}

// ================================
// INITIALIZE PAGE
// ================================

document.addEventListener("DOMContentLoaded", function () {

    initializeIcons();

    setActiveNavigation();

    setupSearch();

    updateProfileDisplayName();

    // Load badges immediately
    refreshBadges();

    // Refresh every 60 seconds
    setInterval(function () {

        if (document.visibilityState === "visible") {
            refreshBadges();
        }

    }, 60000);

    // Refresh immediately when user returns to the tab
    document.addEventListener("visibilitychange", function () {

        if (document.visibilityState === "visible") {
            refreshBadges();
        }

    });

});
