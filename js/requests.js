
"use strict";

/* =========================================
   AUTHENTICATION
========================================= */

const token = localStorage.getItem("token");

if (!token) {
    alert("Please login to view your requests.");
    window.location.href = "login.html";
}

/* =========================================
   REQUEST DATA
========================================= */

let requests = [];

/* =========================================
   DOM ELEMENTS
========================================= */

const requestsContainer =
    document.getElementById("requestsContainer");

const emptyState =
    document.getElementById("emptyState");

const searchInput =
    document.getElementById("requestSearch");

const statusFilter =
    document.getElementById("statusFilter");

/* =========================================
   STATUS HELPERS
========================================= */

function getStatusLabel(status) {
    const labels = {
        pending: "Pending",
        accepted: "In Process",
        completed: "Completed",
        rejected: "Rejected",
        cancelled: "Cancelled"
    };

    return labels[status] || "Unknown";
}

function getStatusClass(status) {
    return `status-${status}`;
}

/* =========================================
   LOAD REQUESTS FROM BACKEND
========================================= */

async function loadRequests() {
    try {
        const response = await fetch(
            `${API_URL}/api/buy-requests/my-requests`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to load your requests.");
            return;
        }

        requests = data.requests || [];
        filterRequests();

    } catch (error) {
        console.error("Request loading error:", error);

        requestsContainer.innerHTML = "";
        emptyState.classList.remove("hidden");

        emptyState.querySelector("h2").textContent =
            "Unable to load requests";

        emptyState.querySelector("p").textContent =
            "Please check your connection and try again.";

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }
    }
}

/* =========================================
   DISPLAY REQUESTS
========================================= */

function displayRequests(requestList) {
    requestsContainer.innerHTML = "";

    if (requestList.length === 0) {
        emptyState.classList.remove("hidden");

        emptyState.querySelector("h2").textContent =
            "No requests found";

        emptyState.querySelector("p").textContent =
            "Your component purchase requests will appear here.";

        if (typeof lucide !== "undefined") {
            lucide.createIcons();
        }

        return;
    }

    emptyState.classList.add("hidden");

    requestList.forEach(function (request) {
        const card = document.createElement("article");
        card.className = "request-card";

        const requestedDate = request.createdAt
            ? new Date(request.createdAt).toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                }
            )
            : "Date unavailable";

        const canCancel = request.status === "pending";
        const canConfirmReceipt = request.status === "accepted";
        const canContact = ["accepted", "completed"].includes(request.status);

        card.innerHTML = `
            <div class="component-icon">
                <i data-lucide="cpu"></i>
            </div>

            <div class="request-info">
                <h2>${escapeHTML(request.productName)}</h2>

                <div class="request-meta">
                    <span>
                        Seller: ${escapeHTML(request.sellerName)}
                    </span>
                    <span>${requestedDate}</span>
                </div>

                <p class="request-description">
                    ${
                        request.message
                            ? escapeHTML(request.message)
                            : "No message provided."
                    }
                </p>

                ${
                    canConfirmReceipt
                        ? `
                            <p class="receipt-note">
                                Once you have physically received the
                                component, confirm it below.
                            </p>
                        `
                        : ""
                }
            </div>

            <span class="status-badge ${getStatusClass(request.status)}">
                ${getStatusLabel(request.status)}
            </span>

            <div class="request-actions">
                <button
                    type="button"
                    class="action-button view-button"
                    data-action="view"
                    data-id="${escapeHTML(request._id)}"
                >
                    View
                </button>

                ${
                    canCancel
                        ? `
                            <button
                                type="button"
                                class="action-button cancel-button"
                                data-action="cancel"
                                data-id="${escapeHTML(request._id)}"
                            >
                                Cancel
                            </button>
                        `
                        : ""
                }

                ${
                    canConfirmReceipt
                        ? `
                            <button
                                type="button"
                                class="action-button receive-button"
                                data-action="received"
                                data-id="${escapeHTML(request._id)}"
                            >
                                Mark as Received
                            </button>
                        `
                        : ""
                }

                ${
                    canContact
                        ? `
                            <button
                                type="button"
                                class="action-button view-button"
                                data-action="contact"
                                data-id="${escapeHTML(request._id)}"
                            >
                                Contact Seller
                            </button>
                        `
                        : ""
                }
            </div>
        `;

        requestsContainer.appendChild(card);
    });

    if (typeof lucide !== "undefined") {
        lucide.createIcons();
    }
}

/* =========================================
   BASIC HTML ESCAPING
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

/* =========================================
   FILTER REQUESTS
========================================= */

function filterRequests() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filteredRequests = requests.filter(function (request) {
        const productName = (request.productName || "").toLowerCase();
        const sellerName = (request.sellerName || "").toLowerCase();

        const matchesSearch =
            productName.includes(searchText) ||
            sellerName.includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            request.status === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    displayRequests(filteredRequests);
}

/* =========================================
   VIEW REQUEST
========================================= */

function viewRequest(requestId) {
    const request = requests.find(function (item) {
        return item._id === requestId;
    });

    if (!request) {
        return;
    }

    const requestedDate = request.createdAt
        ? new Date(request.createdAt).toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        )
        : "Date unavailable";

    alert(
        "Component: " + request.productName +
        "\nSeller: " + request.sellerName +
        "\nMessage: " + (request.message || "No message provided.") +
        "\nStatus: " + getStatusLabel(request.status) +
        "\nRequested on: " + requestedDate
    );
}

/* =========================================
   CONTACT SELLER
========================================= */

async function contactSeller(requestId) {
    const request = requests.find(function (item) {
        return item._id === requestId;
    });

    if (!request || !["accepted", "completed"].includes(request.status)) {
        alert("Contact details are available only after acceptance.");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/buy-requests/${encodeURIComponent(requestId)}/contact-details`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to load contact details.");
            return;
        }

        const contact = data.contact;

        if (!contact) {
            alert("Contact information is unavailable.");
            return;
        }

        alert(
            "Seller Contact Details\n\n" +
            "Name: " + (contact.fullName || "Not available") +
            "\nCollege Email: " + (contact.email || "Not available") +
            "\nPhone: " + (contact.phone || "Not available") +
            "\nCollege ID: " + (contact.collegeId || "Not available")
        );

    } catch (error) {
        console.error("Contact seller error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
}

/* =========================================
   CANCEL REQUEST
========================================= */

async function cancelRequest(requestId) {
    const request = requests.find(function (item) {
        return item._id === requestId;
    });

    if (!request || request.status !== "pending") {
        return;
    }

    const confirmed = confirm(
        `Cancel your purchase request for ${request.productName}?`
    );

    if (!confirmed) {
        return;
    }

    alert("Request cancellation will be available soon.");
}

/* =========================================
   CONFIRM PRODUCT RECEIPT
========================================= */

async function confirmReceipt(requestId) {
    const request = requests.find(function (item) {
        return item._id === requestId;
    });

    if (!request || request.status !== "accepted") {
        return;
    }

    const confirmed = confirm(
        `Have you physically received "${request.productName}" from the seller?\n\n` +
        "Only confirm if you have actually received the component."
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/buy-requests/${encodeURIComponent(requestId)}/confirm-received`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to confirm receipt.");
            return;
        }

        alert(
            "Receipt confirmed! The transaction is now completed."
        );

        await loadRequests();

    } catch (error) {
        console.error("Receipt confirmation error:", error);
        alert("Unable to connect to the server. Please try again.");
    }
}

/* =========================================
   BUTTON EVENTS
========================================= */

requestsContainer.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const requestId = button.dataset.id;
    const action = button.dataset.action;

    if (action === "view") {
        viewRequest(requestId);
    }

    if (action === "cancel") {
        cancelRequest(requestId);
    }

    if (action === "received") {
        confirmReceipt(requestId);
    }

    if (action === "contact") {
        contactSeller(requestId);
    }
});

/* =========================================
   SEARCH + FILTER
========================================= */

searchInput.addEventListener("input", filterRequests);
statusFilter.addEventListener("change", filterRequests);

/* =========================================
   INITIALIZE
========================================= */

loadRequests();
