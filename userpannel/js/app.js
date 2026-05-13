document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeEventListeners();

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function(e){
            e.preventDefault();

            const email = document.getElementById("loginEmail").value.trim().toLowerCase();
            const password = document.getElementById("loginPassword").value;

            loginUserAPI(email, password);
        });
    }
});
window.addEventListener('load', function() {
    // Initialize dark mode
    initDarkMode();

    // Initialize sample data
    initializeSampleData();

    // Enable auto-save
    enableAutoSave();

    console.log('User Portal initialized successfully');
});
function initializeDashboard() {
    // Set user info
    const userNameEl = document.getElementById('userName');
    const userDeptEl = document.getElementById('userDept');
    
    if (userNameEl) userNameEl.textContent = currentUser.fullName;
    if (userDeptEl) userDeptEl.textContent = currentUser.department;
    
    // Load complaints
    loadComplaints();
    
    // Load notifications
    loadNotifications();
    
    // Update stats
    updateStats();
    
    // Update progress bars
    updateProgressBars();
    
    // Update notification count
    updateNotificationCount();
}

function initializeEventListeners() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            filterComplaints(this.dataset.filter);
        });
    });

    // Close notification dropdown when clicking outside
    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('notificationDropdown');
        const notificationBtn = document.querySelector('.header-notifications');
        
        if (dropdown && !dropdown.contains(e.target) && !notificationBtn.contains(e.target)) {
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
}
window.addEventListener('load', function () {
    initDarkMode();
    initializeSampleData();
    enableAutoSave();
    loadProfile();
});
/* ============================================
   ERROR HANDLING
   ============================================ */

window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    showToast('error', 'Error', 'An unexpected error occurred. Please try again.');
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('error', 'Error', 'An unexpected error occurred. Please try again.');
});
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

    // Escape to close modal
    if (e.key === 'Escape') {
        closeModal();
    }
});
window.addEventListener('beforeunload', function(e) {
    // Save data before leaving
    saveData();
});
 
window.toggleSidebar = function () {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');

    if (sidebar && mainContent) {
        sidebar.classList.toggle('active');
        mainContent.classList.toggle('expanded');
    }
};

// Make functions globally accessible
window.toggleSidebar = toggleSidebar;
window.showNotificationPanel = showNotificationPanel;
window.markAllAsRead = markAllAsRead;
window.viewComplaint = viewComplaint;
window.viewAllComplaints = viewAllComplaints;
window.viewAllNotifications = viewAllNotifications;
window.toggleDarkMode = toggleDarkMode;
window.exportComplaintsToCSV = exportComplaintsToCSV;
window.copyToClipboard = copyToClipboard;
window.closeToast = closeToast;
window.showToast = showToast;
window.logout = logout;
window.searchComplaints = searchComplaints;
window.filterComplaints = filterComplaints;
window.submitComplaint = submitComplaint;
window.closeModal = closeModal;