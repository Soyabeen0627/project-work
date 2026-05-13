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

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    // Auto remove after 5 seconds
    setTimeout(() => {
        closeToast(toastId);
    }, 5000);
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
function openModal() {
    const modal = document.getElementById('complaintModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    const modal = document.getElementById('complaintModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}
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
    body.dark-mode .user-info h4,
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
    body.dark-mode .user-profile,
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

function updateStats() {
    const pending = complaints.filter(c => c.status === 'pending').length;
    const inProgress = complaints.filter(c => c.status === 'in_progress').length;
    const completed = complaints.filter(c => c.status === 'completed').length;

    const pendingCount = document.getElementById('pendingCount');
    const progressCount = document.getElementById('progressCount');
    const completedCount = document.getElementById('completedCount');

    if (pendingCount) pendingCount.textContent = pending;
    if (progressCount) progressCount.textContent = inProgress;
    if (completedCount) completedCount.textContent = completed;
}

function updateProgressBars() {
    const total = complaints.length;
    if (total === 0) return;

    const pending = complaints.filter(c => c.status === 'pending').length;
    const inProgress = complaints.filter(c => c.status === 'in_progress').length;
    const completed = complaints.filter(c => c.status === 'completed').length;

    const pendingPercent = Math.round((pending / total) * 100);
    const progressPercent = Math.round((inProgress / total) * 100);
    const completedPercent = Math.round((completed / total) * 100);

    const pendingPercentEl = document.getElementById('pendingPercent');
    const progressPercentEl = document.getElementById('progressPercent');
    const completedPercentEl = document.getElementById('completedPercent');

    if (pendingPercentEl) pendingPercentEl.textContent = `${pendingPercent}%`;
    if (progressPercentEl) progressPercentEl.textContent = `${progressPercent}%`;
    if (completedPercentEl) completedPercentEl.textContent = `${completedPercent}%`;

    const pendingBar = document.getElementById('pendingBar');
    const progressBar = document.getElementById('progressBar');
    const completedBar = document.getElementById('completedBar');

    if (pendingBar) pendingBar.style.width = `${pendingPercent}%`;
    if (progressBar) progressBar.style.width = `${progressPercent}%`;
    if (completedBar) completedBar.style.width = `${completedPercent}%`;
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
function updatePasswordStrengthUI(password) {
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');

    if (!strengthBar || !strengthText) return;

    const { level, feedback } = checkPasswordStrength(password);

    strengthBar.className = 'strength-bar';
    strengthBar.classList.add(level);

    if (password.length === 0) {
        strengthText.textContent = 'Password strength';
        strengthBar.style.width = '0%';
    } else {
        strengthText.textContent = `${level.charAt(0).toUpperCase() + level.slice(1)} password`;
    }
}
function skipToContent() {
    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
        mainContent.setAttribute('tabindex', '-1');
        mainContent.focus();
        mainContent.removeAttribute('tabindex');
    }
}

// Add skip link to body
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

