
"use strict";

/* =========================================
   AUTHENTICATION
========================================= */

const token = localStorage.getItem("token");

if (!token) {
    alert("Please login to view incoming requests.");
    window.location.href = "login.html";
}

/* =========================================
   DOM
========================================= */

const requestsContainer =
    document.getElementById("requestsContainer");

/* =========================================
   LOAD SELLER REQUESTS
========================================= */

async function loadSellerRequests() {
    try {
        const response = await fetch(
            `${API_URL}/api/buy-requests/seller-requests`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(
                data.message ||
                "Unable to load incoming requests."
            );
            return;
        }

        displayRequests(data.requests || []);

    } catch (error) {
        console.error(
            "Seller request loading error:",
            error
        );

        requestsContainer.innerHTML = `
            <div class="empty">
                <h2>Unable to load requests</h2>
                <p>Please check your connection and try again.</p>
            </div>
        `;
    }
}

/* =========================================
   DISPLAY REQUESTS
========================================= */

function displayRequests(requests) {
    requestsContainer.innerHTML = "";

    if (requests.length === 0) {
        requestsContainer.innerHTML = `
            <div class="empty">
                <h2>No incoming requests</h2>
                <p>
                    Purchase requests from students
                    will appear here.
                </p>
            </div>
        `;
        return;
    }

    requests.forEach(function (request) {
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

        const isPending = request.status === "pending";

        const canContact = [
            "accepted",
            "completed"
        ].includes(request.status);

        card.innerHTML = `
            <div class="request-top">
                <div>
                    <div class="product-name">
                        ${escapeHTML(request.productName)}
                    </div>

                    <div class="buyer-info">
                        <strong>Buyer:</strong>
                        ${escapeHTML(request.buyerName)}

                        <br>

                        <strong>Requested:</strong>
                        ${requestedDate}
                    </div>
                </div>

                <span class="status status-${escapeHTML(request.status)}">
                    ${escapeHTML(request.status)}
                </span>
            </div>

            <div class="message">
                <strong>Message:</strong>
                <br>
                ${
                    request.message
                        ? escapeHTML(request.message)
                        : "No message provided."
                }
            </div>

            ${
                isPending
                    ? `
                        <div class="actions">
                            <button
                                type="button"
                                class="accept-button"
                                data-action="accept"
                                data-id="${escapeHTML(request._id)}"
                            >
                                Accept
                            </button>

                            <button
                                type="button"
                                class="reject-button"
                                data-action="reject"
                                data-id="${escapeHTML(request._id)}"
                            >
                                Reject
                            </button>
                        </div>
                    `
                    : ""
            }

            ${
                canContact
                    ? `
                        <div class="actions">
                            <button
                                type="button"
                                class="accept-button"
                                data-action="contact"
                                data-id="${escapeHTML(request._id)}"
                            >
                                Contact Buyer
                            </button>
                        </div>
                    `
                    : ""
            }
        `;

        requestsContainer.appendChild(card);
    });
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
   ACCEPT / REJECT REQUEST
========================================= */

async function updateRequestStatus(requestId, status) {
    const action = status === "accepted" ? "accept" : "reject";

    const confirmed = confirm(
        `Are you sure you want to ${action} this request?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/api/buy-requests/${encodeURIComponent(requestId)}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(
                data.message ||
                "Unable to update request."
            );
            return;
        }

        alert(data.message);

        // Reload requests after updating.
        await loadSellerRequests();

        // Refresh badges if these functions are available.
        if (typeof window.updateIncomingRequestBadge === "function") {
            window.updateIncomingRequestBadge();
        }

        if (typeof window.updateNotificationBadge === "function") {
            window.updateNotificationBadge();
        }

    } catch (error) {
        console.error(
            "Request status update error:",
            error
        );

        alert("Unable to connect to CircuitHub server.");
    }
}

/* =========================================
   CONTACT BUYER
========================================= */

async function contactBuyer(requestId) {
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
            alert(
                data.message ||
                "Unable to load contact details."
            );
            return;
        }

        const contact = data.contact;

        if (!contact) {
            alert("Contact information is unavailable.");
            return;
        }

        alert(
            "Buyer Contact Details\n\n" +
            "Name: " + (contact.fullName || "Not available") +
            "\nCollege Email: " + (contact.email || "Not available") +
            "\nPhone: " + (contact.phone || "Not available") +
            "\nCollege ID: " + (contact.collegeId || "Not available")
        );

    } catch (error) {
        console.error("Contact buyer error:", error);

        alert(
            "Unable to connect to the server. Please try again."
        );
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

    if (action === "accept") {
        updateRequestStatus(requestId, "accepted");
    }

    if (action === "reject") {
        updateRequestStatus(requestId, "rejected");
    }

    if (action === "contact") {
        contactBuyer(requestId);
    }
});

/* =========================================
   INITIALIZE
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    await loadSellerRequests();

    if (typeof window.updateIncomingRequestBadge === "function") {
        window.updateIncomingRequestBadge();
    }

    if (typeof window.updateNotificationBadge === "function") {
        window.updateNotificationBadge();
    }
});
