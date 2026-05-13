/* ============================================
   NOTIFICATION FUNCTIONS
   ============================================ */
let notifications = [];

function loadNotifications() {
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;

    notificationsList.innerHTML = '';

    notifications.slice(0, 5).forEach(notification => {
        const complaint = complaints.find(c => c._id === notification.complaintId);
        const div = document.createElement('div');
        div.className = 'notification-item';
        div.innerHTML = `
            <div class="notification-icon ${notification.status === 'completed' ? 'success' : 'info'}">
                <i class="fas ${notification.status === 'completed' ? 'fa-check' : 'fa-info'}"></i>
            </div>
            <div class="notification-content">
                <h4>Complaint #${notification.complaintId}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${getRelativeTime(notification.time)}</span>
            </div>
        `;
        notificationsList.appendChild(div);
    });

    if (notifications.length === 0) {
        notificationsList.innerHTML = `
            <div class="empty-state" style="padding: 40px 20px;">
                <i class="fas fa-bell-slash" style="font-size: 48px; color: var(--gray-400); margin-bottom: 15px;"></i>
                <p style="color: var(--gray-600);">No notifications yet</p>
            </div>
        `;
    }
}

function showNotificationPanel() {
    const dropdown = document.getElementById('notificationDropdown');
    const dropdownBody = document.getElementById('notificationDropdownBody');
    
    if (!dropdown || !dropdownBody) return;

    dropdownBody.innerHTML = '';

    notifications.forEach(notification => {
        const div = document.createElement('div');
        div.className = `notification-dropdown-item ${notification.read ? '' : 'unread'}`;
        div.onclick = () => markAsRead(notification._id);
        div.innerHTML = `
            <div class="notification-dot"></div>
            <div class="notification-content">
                <h4>Complaint #${notification.complaintId}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${getRelativeTime(notification.time)}</span>
            </div>
        `;
        dropdownBody.appendChild(div);
    });

    dropdown.classList.toggle('active');
}

function markAsRead(id) {
    const notification = notifications.find(n => n._id === id);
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

function updateNotificationCount() {
    const countElement = document.getElementById('notificationCount');
    if (countElement) {
        const unreadCount = notifications.filter(n => !n.read).length;
        countElement.textContent = unreadCount;
        countElement.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
}

function sendNotification(event) {
    event.preventDefault();

    const complaintId = document.getElementById('notifyComplaintId').value;
    const userId = document.getElementById('notifyUser').value;
    const status = document.getElementById('notifyStatus').value;
    const message = document.getElementById('notifyMessage').value;

    // Create new notification
    const newNotification = {
        id: notifications.length + 1,
        complaintId: complaintId,
        userId: parseInt(userId),
        message: message,
        status: status,
        time: new Date().toISOString(),
        read: false
    };

    notifications.unshift(newNotification);
}
// Simulate API call to send notification
async function sendNotificationAPI(notificationData) {
    showLoading('Sending notification...');
    
    return new Promise((resolve) => {
        setTimeout(() => {
            const newNotification = {
                id: notifications.length + 1,
                ...notificationData,
                time: new Date().toISOString(),
                read: false
            };
            notifications.unshift(newNotification);
            hideLoading();
            resolve(newNotification);
        }, 1000);
    });
}
/* ============================================
   NOTIFICATION PERMISSION
   ============================================ */

async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
}

function showBrowserNotification(title, options) {
    if (Notification.permission === 'granted') {
        const notification = new Notification(title, options);
        notification.onclick = function() {
            window.focus();
            notification.close();
        };
        return notification;
    }
    return null;
}
function viewAllNotifications() {
    navigateToSection('notifications');
    showToast('info', 'View All', 'Showing all notifications');
}