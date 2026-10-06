/*
    CIRCUITHUB
    REQUESTS PAGE

    Frontend prototype:
    Purchase requests are generated from Buy listings.

    Backend/database can replace the sample data later.
*/


"use strict";


/* =========================================
   SAMPLE REQUEST DATA
========================================= */

const requests = [
    {
        id: 1,
        component: "Arduino Uno",
        seller: "Student Seller",
        price: 450,
        quantity: 1,
        requestedOn: "6 Oct 2026",
        description: "Requested for mini project.",
        status: "pending"
    },

    {
        id: 2,
        component: "Ultrasonic Sensor",
        seller: "Student Seller",
        price: 120,
        quantity: 2,
        requestedOn: "5 Oct 2026",
        description: "Required for obstacle detection project.",
        status: "accepted"
    },

    {
        id: 3,
        component: "Jumper Wires",
        seller: "Student Seller",
        price: 80,
        quantity: 1,
        requestedOn: "3 Oct 2026",
        description: "Required for circuit connections.",
        status: "rejected"
    }
];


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
   DISPLAY REQUESTS
========================================= */

function displayRequests(requestList) {

    requestsContainer.innerHTML = "";

    if (requestList.length === 0) {

        emptyState.classList.remove("hidden");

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


        const canCancel =
            request.status === "pending";


        card.innerHTML = `
            <div class="component-icon">
                <i data-lucide="cpu"></i>
            </div>

            <div class="request-info">

                <h2>${request.component}</h2>

                <div class="request-meta">

                    <span>
                        Seller: ${request.seller}
                    </span>

                    <span>
                        Price: ₹${request.price}
                    </span>

                    <span>
                        Quantity: ${request.quantity}
                    </span>

                    <span>
                        ${request.requestedOn}
                    </span>

                </div>

                <p class="request-description">
                    ${request.description}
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
                    data-id="${request.id}"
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
                                data-id="${request.id}"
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

            const matchesSearch =
                request.component
                    .toLowerCase()
                    .includes(searchText) ||

                request.seller
                    .toLowerCase()
                    .includes(searchText);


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
            return item.id === requestId;
        });


    if (!request) {
        return;
    }


    alert(
        "Component: " + request.component +
        "\nSeller: " + request.seller +
        "\nPrice: ₹" + request.price +
        "\nQuantity: " + request.quantity +
        "\nStatus: " + getStatusLabel(request.status)
    );
}


/* =========================================
   CANCEL REQUEST
========================================= */

function cancelRequest(requestId) {

    const request =
        requests.find(function (item) {
            return item.id === requestId;
        });


    if (!request || request.status !== "pending") {
        return;
    }


    const confirmed =
        confirm(
            `Cancel your purchase request for ${request.component}?`
        );


    if (!confirmed) {
        return;
    }


    request.status = "cancelled";

    filterRequests();


    alert("Purchase request cancelled.");
}


/* =========================================
   BUTTON EVENTS
========================================= */

requestsContainer.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest("button[data-action]");


        if (!button) {
            return;
        }


        const requestId =
            Number(button.dataset.id);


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

document.addEventListener(
    "DOMContentLoaded",
    function () {

        displayRequests(requests);

    }
);