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
        accepted: "Accepted",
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

            alert(
                data.message ||
                "Unable to load your requests."
            );

            return;
        }

        requests = data.requests || [];

        filterRequests();

    } catch (error) {

        console.error(
            "Request loading error:",
            error
        );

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


        const canCancel =
            request.status === "pending";


        card.innerHTML = `
            <div class="component-icon">
                <i data-lucide="cpu"></i>
            </div>

            <div class="request-info">

                <h2>${request.productName}</h2>

                <div class="request-meta">

                    <span>
                        Seller: ${request.sellerName}
                    </span>

                    <span>
                        ${requestedDate}
                    </span>

                </div>

                <p class="request-description">
                    ${
                        request.message
                            ? request.message
                            : "No message provided."
                    }
                </p>

            </div>

            <span class="status-badge ${getStatusClass(request.status)}">
                ${getStatusLabel(request.status)}
            </span>

            <div class="request-actions">

                <button
                    type="button"
                    class="action-button view-button"
                    data-action="view"
                    data-id="${request._id}"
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
                                data-id="${request._id}"
                            >
                                Cancel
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
   FILTER REQUESTS
========================================= */

function filterRequests() {

    const searchText =
        searchInput.value
            .trim()
            .toLowerCase();


    const selectedStatus =
        statusFilter.value;


    const filteredRequests =
        requests.filter(function (request) {

            const productName =
                (request.productName || "")
                    .toLowerCase();

            const sellerName =
                (request.sellerName || "")
                    .toLowerCase();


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

    const request =
        requests.find(function (item) {

            return item._id === requestId;

        });


    if (!request) {
        return;
    }


    const requestedDate =
        request.createdAt
            ? new Date(request.createdAt)
                .toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                })
            : "Date unavailable";


    alert(
        "Component: " +
        request.productName +

        "\nSeller: " +
        request.sellerName +

        "\nMessage: " +
        (
            request.message ||
            "No message provided."
        ) +

        "\nStatus: " +
        getStatusLabel(request.status) +

        "\nRequested on: " +
        requestedDate
    );
}


/* =========================================
   CANCEL REQUEST
========================================= */

async function cancelRequest(requestId) {

    const request =
        requests.find(function (item) {

            return item._id === requestId;

        });


    if (!request || request.status !== "pending") {
        return;
    }


    const confirmed =
        confirm(
            `Cancel your purchase request for ${request.productName}?`
        );


    if (!confirmed) {
        return;
    }


    /*
        Cancellation API will be added
        in the next backend step.

        For now we only show a message.
    */

    alert(
        "Request cancellation will be available soon."
    );
}


/* =========================================
   BUTTON EVENTS
========================================= */

requestsContainer.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                "button[data-action]"
            );


        if (!button) {
            return;
        }


        const requestId =
            button.dataset.id;


        const action =
            button.dataset.action;


        if (action === "view") {

            viewRequest(requestId);

        }


        if (action === "cancel") {

            cancelRequest(requestId);

        }

    }
);


/* =========================================
   SEARCH + FILTER
========================================= */

searchInput.addEventListener(
    "input",
    filterRequests
);


statusFilter.addEventListener(
    "change",
    filterRequests
);


/* =========================================
   INITIALIZE
========================================= */

loadRequests();