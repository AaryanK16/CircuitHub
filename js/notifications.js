/*
    CIRCUITHUB NOTIFICATIONS

    Temporary frontend notification data.
    Later this can be replaced with data
    coming from the backend/database.
*/


const notifications = [

    {
        id: 1,
        type: "marketplace",
        icon: "🛒",
        title: "New Component Listed",
        message: "Arduino Uno has been listed by a student.",
        time: "5 minutes ago",
        unread: true
    },

    {
        id: 2,
        type: "request",
        icon: "📦",
        title: "Request Accepted",
        message: "Your component request has been accepted.",
        time: "1 hour ago",
        unread: true
    },

    {
        id: 3,
        type: "marketplace",
        icon: "🔧",
        title: "New Component Available",
        message: "Ultrasonic Sensor is now available in the marketplace.",
        time: "3 hours ago",
        unread: true
    },

    {
        id: 4,
        type: "donation",
        icon: "♻️",
        title: "Donation Submitted",
        message: "Your component donation has been submitted successfully.",
        time: "Yesterday",
        unread: false
    },

    {
        id: 5,
        type: "system",
        icon: "🔔",
        title: "Welcome to CircuitHub",
        message: "Your CircuitHub account is ready to use.",
        time: "2 days ago",
        unread: false
    }

];


const notificationList =
    document.getElementById("notificationList");

const emptyState =
    document.getElementById("emptyState");


/*
    DISPLAY NOTIFICATIONS
*/

function displayNotifications(list) {

    notificationList.innerHTML = "";

    if (list.length === 0) {

        emptyState.style.display = "block";

        return;
    }

    emptyState.style.display = "none";


    list.forEach(function (notification) {

        const card =
            document.createElement("div");

        card.className =
            "notification-card";

        if (notification.unread) {
            card.classList.add("unread");
        }


        card.innerHTML = `

            <div class="notification-icon">
                ${notification.icon}
            </div>

            <div class="notification-content">

                <h3>
                    ${notification.title}
                </h3>

                <p>
                    ${notification.message}
                </p>

                <span class="notification-time">
                    ${notification.time}
                </span>

            </div>

            ${
                notification.unread
                ? '<div class="unread-dot"></div>'
                : ''
            }

            <div class="notification-arrow">
                ›
            </div>

        `;


        /*
            Mark notification as read
            when user clicks it.
        */

        card.addEventListener("click", function () {

            notification.unread = false;

            displayNotifications(
                getCurrentFilteredNotifications()
            );

        });


        notificationList.appendChild(card);

    });

}


/*
    CURRENT FILTER
*/

let currentFilter = "all";


function getCurrentFilteredNotifications() {

    if (currentFilter === "all") {

        return notifications;

    }

    return notifications.filter(function (notification) {

        return notification.type === currentFilter;

    });

}


/*
    FILTER BUTTONS
*/

const filterButtons =
    document.querySelectorAll(".filter-btn");


filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {

            btn.classList.remove("active");

        });


        this.classList.add("active");


        currentFilter =
            this.dataset.filter;


        displayNotifications(
            getCurrentFilteredNotifications()
        );

    });

});


/*
    MARK ALL AS READ
*/

document
    .getElementById("markAllRead")
    .addEventListener("click", function () {

        notifications.forEach(function (notification) {

            notification.unread = false;

        });


        displayNotifications(
            getCurrentFilteredNotifications()
        );

    });


/*
    INITIAL DISPLAY
*/

displayNotifications(notifications);