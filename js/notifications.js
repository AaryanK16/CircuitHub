
document.addEventListener("DOMContentLoaded", () => {
    const API_URL = "https://circuithub-backend.onrender.com"; // Ensure this matches your backend URL

    const notificationList = document.getElementById("notificationList");
    const emptyState = document.getElementById("emptyState");
    const markAllReadButton = document.getElementById("markAllRead");
    const filterButtons = document.querySelectorAll(".filter-btn");

    const token = localStorage.getItem("token");

    let notifications = [];
    let activeFilter = "all";

    // CHECK LOGIN
    if (!token) {
        alert("Please login to view notifications.");
        window.location.replace("login.html");
        return;
    }

    // LOAD NOTIFICATIONS
    async function loadNotifications() {
        try {
            const response = await fetch(API_URL + "/api/notifications", {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            if (response.status === 401 || response.status === 403) {
                alert("Your session may have expired. Please login again.");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.replace("login.html");
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load notifications.");
            }

            notifications = Array.isArray(data.notifications)
                ? data.notifications
                : [];

            renderNotifications();

        } catch (error) {
            console.error("Notification loading error:", error);

            notificationList.replaceChildren();

            const errorMessage = document.createElement("p");
            errorMessage.className = "notification-error";
            errorMessage.textContent =
                "Unable to load notifications. Please check your connection and try again.";

            notificationList.appendChild(errorMessage);
            emptyState.style.display = "none";
        }
    }

    // RENDER NOTIFICATIONS
    function renderNotifications() {
        notificationList.replaceChildren();

        const filteredNotifications = notifications.filter(notification => {
            if (activeFilter === "all") {
                return true;
            }

            if (activeFilter === "request") {
                return [
                    "buy_request",
                    "request_accepted",
                    "request_rejected",
                    "request_completed"
                ].includes(notification.type);
            }

            // Other filters remain available for future notification types.
            return notification.type === activeFilter;
        });

        emptyState.style.display =
            filteredNotifications.length === 0 ? "block" : "none";

        if (filteredNotifications.length === 0) {
            const heading = emptyState.querySelector("h2");
            const paragraph = emptyState.querySelector("p");

            heading.textContent = "No notifications";
            paragraph.textContent = activeFilter === "all"
                ? "You're all caught up!"
                : "No notifications in this category yet.";

            return;
        }

        filteredNotifications.forEach(notification => {
            const card = document.createElement("article");
            card.className = "notification-card";

            if (!notification.isRead) {
                card.classList.add("unread");
            }

            const content = document.createElement("div");
            content.className = "notification-content";

            const title = document.createElement("h3");
            title.textContent = notification.title || "Notification";

            const message = document.createElement("p");
            message.textContent = notification.message || "";

            const date = document.createElement("small");
            date.className = "notification-date";

            const createdDate = new Date(notification.createdAt);

            date.textContent = Number.isNaN(createdDate.getTime())
                ? ""
                : createdDate.toLocaleString();

            content.append(title, message, date);

            const actions = document.createElement("div");
            actions.className = "notification-actions";

            if (!notification.isRead) {
                const readButton = document.createElement("button");
                readButton.type = "button";
                readButton.textContent = "Mark as read";

                readButton.addEventListener("click", () => {
                    markAsRead(notification._id);
                });

                actions.appendChild(readButton);
            } else {
                const readLabel = document.createElement("span");
                readLabel.textContent = "Read";
                readLabel.className = "read-label";
                actions.appendChild(readLabel);
            }

            card.append(content, actions);
            notificationList.appendChild(card);
        });
    }

    // MARK ONE NOTIFICATION AS READ
    async function markAsRead(notificationId) {
        try {
            const response = await fetch(
                API_URL + "/api/notifications/" +
                encodeURIComponent(notificationId) + "/read",
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update notification.");
            }

            notifications = notifications.map(notification =>
                notification._id === notificationId
                    ? { ...notification, isRead: true }
                    : notification
            );

            renderNotifications();

        } catch (error) {
            console.error("Mark as read error:", error);
            alert("Could not mark this notification as read.");
        }
    }

    // MARK ALL NOTIFICATIONS AS READ
    markAllReadButton.addEventListener("click", async () => {
        try {
            const response = await fetch(
                API_URL + "/api/notifications/mark-all-read",
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update notifications.");
            }

            notifications = notifications.map(notification => ({
                ...notification,
                isRead: true
            }));

            renderNotifications();

        } catch (error) {
            console.error("Mark all as read error:", error);
            alert("Could not mark all notifications as read.");
        }
    });

    // FILTER BUTTONS
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(item => item.classList.remove("active"));

            button.classList.add("active");
            activeFilter = button.dataset.filter;

            renderNotifications();
        });
    });

    loadNotifications();
});
