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

        const card =
            document.createElement("article");

        card.className = "request-card";


        const requestedDate =
            request.createdAt
                ? new Date(request.createdAt)
                    .toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                    })
                : "Date unavailable";


        const isPending =
            request.status === "pending";


        card.innerHTML = `

            <div class="request-top">

                <div>

                    <div class="product-name">
                        ${request.productName}
                    </div>

                    <div class="buyer-info">

                        <strong>Buyer:</strong>
                        ${request.buyerName}

                        <br>

                        <strong>Email:</strong>
                        ${request.buyerEmail}

                        <br>

                        <strong>Requested:</strong>
                        ${requestedDate}

                    </div>

                </div>


                <span
                    class="status status-${request.status}"
                >
                    ${request.status}
                </span>

            </div>


            <div class="message">

                <strong>Message:</strong>

                <br>

                ${
                    request.message ||
                    "No message provided."
                }

            </div>


            ${
                isPending
                    ? `
                        <div class="actions">

                            <button
                                class="accept-button"
                                onclick="updateRequestStatus(
                                    '${request._id}',
                                    'accepted'
                                )"
                            >
                                Accept
                            </button>

                            <button
                                class="reject-button"
                                onclick="updateRequestStatus(
                                    '${request._id}',
                                    'rejected'
                                )"
                            >
                                Reject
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
   ACCEPT / REJECT REQUEST
========================================= */

async function updateRequestStatus(
    requestId,
    status
) {

    const action =
        status === "accepted"
            ? "accept"
            : "reject";


    const confirmed =
        confirm(
            `Are you sure you want to ${action} this request?`
        );


    if (!confirmed) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/api/buy-requests/${requestId}/status`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",

                    "Authorization":
                        `Bearer ${token}`
                },

                body: JSON.stringify({
                    status: status
                })
            }
        );


        const data =
            await response.json();


        if (!response.ok) {

            alert(
                data.message ||
                "Unable to update request."
            );

            return;
        }


        alert(data.message);


        // Reload requests after updating
        loadSellerRequests();


    } catch (error) {

        console.error(
            "Request status update error:",
            error
        );

        alert(
            "Unable to connect to CircuitHub server."
        );
    }
}
/* =========================================
   INITIALIZE
========================================= */

document.addEventListener("DOMContentLoaded", async function () {
    await loadSellerRequests();

    // Refresh incoming request badge if available
    if (typeof window.updateIncomingRequestBadge === "function") {
        window.updateIncomingRequestBadge();
    }

    // Refresh notification badge if available
    if (typeof window.updateNotificationBadge === "function") {
        window.updateNotificationBadge();
    }
});