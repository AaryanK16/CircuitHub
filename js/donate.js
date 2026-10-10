
"use strict";

/* =========================================
   CIRCUITHUB DONATE — COMING SOON
========================================= */

// ================================
// INITIALIZE LUCIDE ICONS
// ================================

function initializeDonateIcons() {
    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }
}

// ================================
// DISPLAY LOGGED-IN USER NAME
// ================================

function updateDonateProfileName() {
    const nameElement = document.getElementById("profileDisplayName");

    if (!nameElement) {
        return;
    }

    try {
        const user = JSON.parse(
            localStorage.getItem("user") || "{}"
        );

        const displayName =
            user.name ||
            user.fullName ||
            user.username ||
            user.firstName ||
            "User";

        nameElement.textContent = displayName;
    } catch (error) {
        console.error("Unable to load profile name:", error);
        nameElement.textContent = "User";
    }
}

// ================================
// CURRENT YEAR
// ================================

function updateDonateFooterYear() {
    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

// ================================
// INITIALIZE PAGE
// ================================

document.addEventListener("DOMContentLoaded", function () {
    initializeDonateIcons();
    updateDonateProfileName();
    updateDonateFooterYear();
});
