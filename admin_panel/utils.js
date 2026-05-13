/* ============================================
   UTILITY FUNCTIONS
   ============================================ */
let complaints = [];
let selectedComplaint = null;
function formatDate(dateString) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatDateTime(dateString) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatStatus(status) {
    const statusMap = {
        'pending': 'Pending',
        'in_progress': 'In Progress',
        'completed': 'Completed'
    };
    return statusMap[status] || status;
}

function capitalizeFirst(string) {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function getRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) {
        return 'Just now';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
        return formatDate(dateString);
    }
}

function generateId() {
    return Math.floor(Math.random() * 10000) + 100;
}
/* ============================================
   TOAST NOTIFICATION FUNCTIONS
   ============================================ */

function showToast(type, title, message) {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.id = toastId;
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${getToastIcon(type)}"></i>
        </div>
        <div class="toast-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
        <button class="toast-close" onclick="closeToast('${toastId}')">
            <i class="fas fa-times"></i>
        </button>
    `;

    toastContainer.appendChild(toast);

    // Show toast with animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    // Auto remove after 5 seconds
    setTimeout(() => {
        closeToast(toastId);
    }, 5000);
}

function getToastIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || 'fa-info-circle';
}

function closeToast(toastId) {
    const toast = document.getElementById(toastId);
    if (toast) {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }
}
/* ============================================
   LOADING FUNCTIONS
   ============================================ */

function showLoading(message = 'Loading...') {
    const overlay = document.getElementById('loadingOverlay');
    const loadingText = overlay ? overlay.querySelector('.loading-text') : null;

    if (loadingText) {
        loadingText.textContent = message;
    }

    if (overlay) {
        overlay.classList.add('active');
    }
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}
/* ============================================
   LOCAL STORAGE FUNCTIONS
   ============================================ */

function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Error saving to localStorage:', e);
        return false;
    }
}

function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        return null;
    }
}
/* ============================================
   DARK MODE SUPPORT
   ============================================ */

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
    showToast('info', 'Dark Mode', isDarkMode ? 'Dark mode enabled' : 'Dark mode disabled');
}

function initDarkMode() {
    const darkModeEnabled = localStorage.getItem('darkMode') === 'true';
    if (darkModeEnabled) {
        document.body.classList.add('dark-mode');
    }
}
// Add dark mode styles dynamically
const darkModeStyles = document.createElement('style');
darkModeStyles.textContent = `
    body.dark-mode {
        background-color: #1a1a2e;
        color: #e0e0e0;
    }
    
    body.dark-mode .sidebar,
    body.dark-mode .dashboard-header,
    body.dark-mode .card,
    body.dark-mode .stat-card {
        background-color: #16213e;
        color: #e0e0e0;
    }
    
    body.dark-mode .sidebar-header span,
    body.dark-mode .header-left h2,
    body.dark-mode .admin-info h4,
    body.dark-mode .card-header h3,
    body.dark-mode .stat-info h3 {
        color: #e0e0e0;
    }
    
    body.dark-mode .sidebar-nav .nav-item,
    body.dark-mode .form-group label,
    body.dark-mode .notification-content h4,
    body.dark-mode .notification-content p {
        color: #b0b0b0;
    }
    
    body.dark-mode .form-group input,
    body.dark-mode .form-group select,
    body.dark-mode .form-group textarea,
    body.dark-mode .search-box input {
        background-color: #0f3460;
        border-color: #1a1a2e;
        color: #e0e0e0;
    }
    
    body.dark-mode .complaints-table th {
        background-color: #0f3460;
        color: #e0e0e0;
    }
    
    body.dark-mode .complaints-table td,
    body.dark-mode .notification-item,
    body.dark-mode .notification-dropdown-item {
        border-color: #1a1a2e;
    }
    
    body.dark-mode .sidebar-header,
    body.dark-mode .admin-profile,
    body.dark-mode .sidebar-footer,
    body.dark-mode .card-header,
    body.dark-mode .modal-header,
    body.dark-mode .modal-footer,
    body.dark-mode .notification-dropdown-header,
    body.dark-mode .notification-dropdown-footer {
        border-color: #1a1a2e;
    }
    
    body.dark-mode .nav-item:hover,
    body.dark-mode .notification-item:hover,
    body.dark-mode .notification-dropdown-item:hover {
        background-color: #0f3460;
    }
    
    body.dark-mode .dept-badge {
        background-color: rgba(74, 108, 247, 0.2);
    }
    
    body.dark-mode .stat-icon.pending {
        background-color: rgba(255, 193, 7, 0.2);
    }
    
    body.dark-mode .stat-icon.progress {
        background-color: rgba(74, 108, 247, 0.2);
    }
    
    body.dark-mode .stat-icon.completed {
        background-color: rgba(40, 167, 69, 0.2);
    }
    
    body.dark-mode .progress-bar-container {
        background-color: #0f3460;
    }
    
    body.dark-mode .password-strength {
        background-color: #0f3460;
    }
    
    body.dark-mode .loading-overlay {
        background-color: rgba(26, 26, 46, 0.9);
    }
`;
document.head.appendChild(darkModeStyles);

function removeFromLocalStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        console.error('Error removing from localStorage:', e);
        return false;
    }
}
/* ============================================
   EXPORT DATA FUNCTIONS
   ============================================ */

function exportComplaintsToCSV() {
    const headers = ['ID', 'Title', 'User', 'Department', 'Status', 'Date', 'Description'];
const rows = complaints.map(c => [
        c._id,
        c.title,
        c.user?.fullName || "User",
        c.department,
        c.status,
        c.createdAt,
        c.description
]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    downloadFile(csvContent, 'complaints.csv', 'text/csv');
}

function exportNotificationsToCSV() {
    const headers = ['ID', 'Complaint ID', 'User ID', 'Message', 'Status', 'Time', 'Read'];
    const rows = notifications.map(n => [
        n.id,
        n.complaintId,
        n.userId,
        n.message,
        n.status,
        n.time,
        n.read ? 'Yes' : 'No'
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    downloadFile(csvContent, 'notifications.csv', 'text/csv');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
/* ============================================
   PERFORMANCE FUNCTIONS
   ============================================ */

function measurePerformance(label, fn) {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    console.log(`${label}: ${end - start}ms`);
    return result;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}
/* ============================================
   COPY TO CLIPBOARD
   ============================================ */

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('success', 'Copied', 'Text copied to clipboard');
        return true;
    } catch (err) {
        console.error('Failed to copy:', err);
        showToast('error', 'Error', 'Failed to copy text');
        return false;
    }
}

/* ============================================
   SHARE FUNCTIONS
   ============================================ */

async function shareComplaint(complaintId) {
    const complaint = complaints.find(c => c._id === complaintId);
    if (!complaint) return;

    const shareData = {
        title: `Complaint #${complaint._id}`,
        text: `Complaint: ${complaint.title}\nStatus: ${formatStatus(complaint.status)}\nUser: ${complaint.user}`,
        url: window.location.href
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
            showToast('success', 'Shared', 'Complaint shared successfully');
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Share failed:', err);
            }
        }
    } else {
        // Fallback to clipboard
        copyToClipboard(shareData.text);
    }
}
/* ============================================
   DATA INITIALIZATION
   ============================================ */

function initializeSampleData() {
    // Check if data exists in localStorage
    const storedComplaints = loadFromLocalStorage('complaints');
    const storedNotifications = loadFromLocalStorage('notifications');

    if (!storedComplaints) {
        saveToLocalStorage('complaints', complaints);
    } else {
        complaints = storedComplaints;
    }

    if (!storedNotifications) {
        saveToLocalStorage('notifications', notifications);
    } else {
        notifications = storedNotifications;
    }
}

function saveData() {
    saveToLocalStorage('complaints', complaints);
    saveToLocalStorage('notifications', notifications);
}

/* ============================================
   AUTO-SAVE FUNCTIONS
   ============================================ */

function enableAutoSave() {
    // Auto-save every 30 seconds
    setInterval(() => {
        saveData();
        console.log('Auto-saved data');
    }, 30000);
}
/* ============================================
   ACCESSIBILITY FUNCTIONS
   ============================================ */

function skipToContent() {
    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
        mainContent.setAttribute('tabindex', '-1');
        mainContent.focus();
        mainContent.removeAttribute('tabindex');
    }
}
const skipLink = document.createElement('a');
skipLink.href = '#';
skipLink.className = 'skip-link';
skipLink.textContent = 'Skip to main content';
skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 0;
    background: var(--primary-color);
    color: white;
    padding: 8px 16px;
    z-index: 10000;
    transition: top 0.3s;
`;
skipLink.onclick = function(e) {
    e.preventDefault();
    skipToContent();
    this.blur();
};
document.body.insertBefore(skipLink, document.body.firstChild);

// Show skip link on focus
document.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        skipLink.style.top = '0';
    }
});

skipLink.addEventListener('blur', function() {
    skipLink.style.top = '-40px';
});
