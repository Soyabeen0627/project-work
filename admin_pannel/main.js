console.log("JS Loaded");

let currentAdmin = null;
let currentFilter = 'all';


/* ============================================
   INITIALIZATION
   ============================================ */

function initializeEventListeners() {
     // Login form listener
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }

    // Register form listener
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", handleRegister);
    }
    // Navigation items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            navigateToSection(this.dataset.section);
        });
    });
}
document.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem("adminToken");
    const adminInfo = localStorage.getItem("adminInfo");

    console.log("Token:", token, "AdminInfo:", adminInfo);

    // If on dashboard page
    if (window.location.pathname.includes("admin_dashboard.html")) {

        if (!token || !adminInfo) {
            // Not logged in → redirect
            window.location.href = "admin_login.html";
            return;
        }

        try {
            currentAdmin = JSON.parse(adminInfo);
        } catch (error) {
            console.error("Invalid adminInfo:", error);
            currentAdmin = null;
        }

        initializeDashboard();
    }

    initializeEventListeners();
});
// Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            filterComplaints(this.dataset.filter);
        });
    });

    // Close notification dropdown when clicking outside
    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('notificationDropdown');
        const notificationBtn = document.querySelector('.header-notifications');
        
        if (dropdown && notificationBtn && 
    !dropdown.contains(e.target) && 
    !notificationBtn.contains(e.target)) {

    dropdown.classList.remove('active');
}
    });

    // Close modal when clicking outside
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('complaintModal');
        if (e.target === modal) {
            closeModal();
        }
    });

    // Escape key to close modal
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
/* ============================================
   KEYBOARD SHORTCUTS
   ============================================ */

document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.focus();
        }
    }

    // Ctrl/Cmd + S to save (prevent accidental save)
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        showToast('info', 'Keyboard Shortcut', 'Use the form buttons to save changes');
    }
});
const searchInput = document.getElementById("searchInput");

if (searchInput) {
    searchInput.addEventListener("input", debounce(searchComplaints, 300));
}
/* ============================================
   ERROR HANDLING
   ============================================ */

window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    if (typeof showToast === "function") {
    showToast('error', 'Error', 'An unexpected error occurred.please try again later.');
}
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    if (typeof showToast === "function") {
    showToast('error', 'Error', 'An unexpected error occurred.please try again later.');
}
});
/* ============================================
   SERVICE WORKER REGISTRATION
   ============================================ */

async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            const registration = await navigator.serviceWorker.register('sw.js');
            console.log('Service Worker registered:', registration.scope);
        } catch (error) {
            console.error('Service Worker registration failed:', error);
        }
    }
}
/* ============================================
   INITIALIZATION ON LOAD
   ============================================ */

window.addEventListener('load', function() {

    // Initialize dark mode
    if (typeof initDarkMode === "function") {
        initDarkMode();
    }

    // Enable auto-save
    if (typeof enableAutoSave === "function") {
        enableAutoSave();
    }

    // Request notification permission
    if (typeof requestNotificationPermission === "function") {
        requestNotificationPermission();
    }

    // Initialize charts
    if (typeof initCharts === "function") {
        initCharts();
    }

    console.log('Admin Portal initialized successfully');
});
/* ============================================
   BEFORE UNLOAD HANDLER
   ============================================ */

window.addEventListener('beforeunload', function(e) {
    // Save data before leaving
    saveData();

    // Show confirmation if there are unsaved changes
    // Uncomment the following lines if needed
    // const confirmationMessage = 'You may have unsaved changes. Are you sure you want to leave?';
    // e.returnValue = confirmationMessage;
    // return confirmationMessage;
});
// Make functions globally accessible
if (typeof toggleSidebar === "function") {
    window.toggleSidebar = toggleSidebar;
}
if (typeof showNotificationPanel === "function") window.showNotificationPanel = showNotificationPanel;
if (typeof markAllAsRead === "function") window.markAllAsRead = markAllAsRead;
if (typeof sendNotification === "function") window.sendNotification = sendNotification;
if (typeof viewComplaint === "function") window.viewComplaint = viewComplaint;
if (typeof openUpdateModal === "function") window.openUpdateModal = openUpdateModal;
if (typeof updateComplaint === "function") window.updateComplaint = updateComplaint;
if (typeof closeModal === "function") window.closeModal = closeModal;
if (typeof logout === "function") window.logout = logout;
if (typeof searchComplaints === "function") window.searchComplaints = searchComplaints;
if (typeof filterComplaints === "function") window.filterComplaints = filterComplaints;
if (typeof viewAllComplaints === "function") window.viewAllComplaints = viewAllComplaints;
if (typeof viewAllNotifications === "function") window.viewAllNotifications = viewAllNotifications;
if (typeof toggleDarkMode === "function") window.toggleDarkMode = toggleDarkMode;
if (typeof exportComplaintsToCSV === "function") window.exportComplaintsToCSV = exportComplaintsToCSV;
if (typeof exportNotificationsToCSV === "function") window.exportNotificationsToCSV = exportNotificationsToCSV;
if (typeof copyToClipboard === "function") window.copyToClipboard = copyToClipboard;
if (typeof shareComplaint === "function") window.shareComplaint = shareComplaint;
if (typeof closeToast === "function") window.closeToast = closeToast;
if (typeof showToast === "function") {
    window.showToast = showToast;
}
if (typeof enableAutoSave === "function") {
    window.enableAutoSave = enableAutoSave;
}
function logout() {

    showLoading('Logging out...');

    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminInfo");

    sessionStorage.removeItem('adminLoggedIn');
    sessionStorage.removeItem('currentAdmin');

    setTimeout(() => {

        hideLoading();

        showToast('success', 'Logged Out', 'You have been successfully logged out');

        window.location.href = 'admin_login.html';

    }, 1000);
}
document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", function(e) {
        e.preventDefault();

        document.querySelectorAll(".nav-item").forEach(nav => {
            nav.classList.remove("active");
        });

        this.classList.add("active");

        const section = this.getAttribute("data-section");

        document.querySelectorAll(".section").forEach(sec => {
            sec.classList.remove("active");
        });

        document.getElementById(section + "Section").classList.add("active");

        document.getElementById("pageTitle").innerText = this.innerText;
    });
});