async function loadNotifications() {
    const container = document.getElementById("notificationsList");
    if (!container) return;

    try {
        const token = localStorage.getItem("token");
        console.log("TOKEN:", token); // ✅ HERE

        const res = await fetch("http://localhost:5000/api/notifications", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        console.log("STATUS:", res.status); // ✅ ADD THIS

        if (res.status === 401) {
            container.innerHTML = "<p>Please login again</p>";
            return;
        }

        const data = await res.json();
        console.log("DATA:", data); // ✅ ADD THIS

        const notifications = data.data || [];

        container.innerHTML = "";

        if (notifications.length === 0) {
            container.innerHTML = "<p>No notifications</p>";
            return;
        }

        notifications.forEach(n => {
            container.innerHTML += `
                <div class="notification-item">
                    <p>${n.message}</p>
                    <small>${new Date(n.date).toLocaleString()}</small>
                </div>
            `;
        });

    } catch (err) {
        console.error("ERROR:", err);
        container.innerHTML = "<p>Error loading notifications</p>";
    }
}
function markAsRead(id) {
    const notification = notifications.find(n => n.id === id);
    if (notification) {
        notification.read = true;
        updateNotificationCount();
        showNotificationPanel();
    }
}

function markAllAsRead() {
    notifications.forEach(n => n.read = true);
    updateNotificationCount();
    showNotificationPanel();
    showToast('success', 'Notifications', 'All notifications marked as read');
}
async function updateNotificationCount() {
    try {
        const res = await fetch("http://localhost:5000/api/notifications", {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        });

        if (res.status === 401) return;

        const data = await res.json();
        const notifications = data.data || [];

        const count = notifications.length;

        document.getElementById("notificationCount").textContent = count;

    } catch (err) {
        console.error(err);
    }
}
async function showNotificationPanel() {
    const dropdown = document.getElementById('notificationDropdown');
    const dropdownBody = document.getElementById('notificationDropdownBody');

    if (!dropdown || !dropdownBody) return;

    try {
        const res = await fetch("http://localhost:5000/api/notifications", {
            headers: {
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        });

        if (res.status === 401) return;

        const data = await res.json();
        const notifications = data.data || [];

        dropdownBody.innerHTML = '';

        notifications.forEach(n => {
            const div = document.createElement('div');
            div.className = 'notification-dropdown-item';
            div.innerHTML = `
                <div class="notification-dot"></div>
                <div class="notification-content">
                    <h4>Notification</h4>
                    <p>${n.message}</p>
                    <span>${new Date(n.date).toLocaleString()}</span>
                </div>
            `;
            dropdownBody.appendChild(div);
        });

        dropdown.classList.toggle('active');

    } catch (err) {
        console.error(err);
    }
}
function viewAllNotifications() {
    navigateToSection('notifications');
    showToast('info', 'View All', 'Showing all notifications');
}

document.addEventListener("DOMContentLoaded", () => {
    loadNotifications();
    updateNotificationCount();
});
// let notifications = JSON.parse(localStorage.getItem("notifications")) || [];

// notifications.push({
//     message: "Your complaint has been submitted successfully",
//     date: new Date()
// });

// localStorage.setItem("notifications", JSON.stringify(notifications));
