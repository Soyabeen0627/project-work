function initializeDashboard() {
    // Set admin info
    if (currentAdmin) {
    document.getElementById('adminName').textContent = currentAdmin.fullName;
    document.getElementById('adminDept').textContent = capitalizeFirst(currentAdmin.department);
}
    complaints = [];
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
     // 🔄 AUTO REFRESH EVERY 10 SECONDS
    setInterval(loadComplaints, 10000);
}
function updateStats() {
    const pending = complaints.filter(c => c.status === 'pending').length;
    const inProgress = complaints.filter(c => c.status === 'in_progress').length;
    const completed = complaints.filter(c => c.status === 'completed').length;
    const total = complaints.length;

    // Update count displays
    const pendingCount = document.getElementById('pendingCount');
    const progressCount = document.getElementById('progressCount');
    const completedCount = document.getElementById('completedCount');
    const totalCount = document.getElementById('totalCount');

    if (pendingCount) pendingCount.textContent = pending;
    if (progressCount) progressCount.textContent = inProgress;
    if (completedCount) completedCount.textContent = completed;
    if (totalCount) totalCount.textContent = total;

    // Animate counts
    animateCount(pendingCount, pending);
    animateCount(progressCount, inProgress);
    animateCount(completedCount, completed);
    animateCount(totalCount, total);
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

    // Update percentage text
    const pendingPercentEl = document.getElementById('pendingPercent');
    const progressPercentEl = document.getElementById('progressPercent');
    const completedPercentEl = document.getElementById('completedPercent');

    if (pendingPercentEl) pendingPercentEl.textContent = `${pendingPercent}%`;
    if (progressPercentEl) progressPercentEl.textContent = `${progressPercent}%`;
    if (completedPercentEl) completedPercentEl.textContent = `${completedPercent}%`;

    // Update progress bars
    const pendingBar = document.getElementById('pendingBar');
    const progressBar = document.getElementById('progressBar');
    const completedBar = document.getElementById('completedBar');

    if (pendingBar) pendingBar.style.width = `${pendingPercent}%`;
    if (progressBar) progressBar.style.width = `${progressPercent}%`;
    if (completedBar) completedBar.style.width = `${completedPercent}%`;
}
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('mainContent');
    
    if (sidebar && mainContent) {
        sidebar.classList.toggle('active');
        mainContent.classList.toggle('expanded');
    }
}

/* ============================================
   NAVIGATION FUNCTIONS
   ============================================ */

function navigateToSection(section) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Update header title
    const titles = {
        dashboard: 'Dashboard Overview',
        complaints: 'Complaints Management',
        notifications: 'Notifications',
        progress: 'Progress Reports',
        users: 'User Management',
        settings: 'Settings'
    };
    
    const headerTitle = document.querySelector('.header-left h2');
    if (headerTitle) {
        headerTitle.textContent = titles[section] || 'Dashboard';
    }

    // Show toast for navigation
    showToast('info', 'Navigation', `Navigated to ${titles[section] || section}`);
}
/* ============================================
   MODAL FUNCTIONS
   ============================================ */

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
    selectedComplaint = null;
}

/* ============================================
   STATS FUNCTIONS
   ============================================ */
function animateCount(element, target) {
    if (!element) return;
    
    const duration = 1000;
    const start = 0;
    const startTime = performance.now();
    const isNumber = !isNaN(parseInt(target));
    
    if (!isNumber) return;
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function
        const easeOut = 1 - Math.pow(1 - progress, 3);
        
        const current = Math.round(start + (target - start) * easeOut);
        element.textContent = current;
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}
/* ============================================
   PRINT FUNCTIONS
   ============================================ */

function printComplaints() {
    window.print();
}

function printNotifications() {
    window.print();
}
// USER MENU TOGGLE
function toggleUserMenu() {

    const menu = document.getElementById("userMenu");

    if (menu) {
        menu.classList.toggle("active");
    }

}
/* ============================================
   CHART FUNCTIONS (Placeholder)
   ============================================ */

function initCharts() {
    // Placeholder for chart initialization
    // You can integrate Chart.js or other charting libraries here
    console.log('Charts initialized');
}

function updateCharts() {
    // Placeholder for chart updates
    console.log('Charts updated');
}
window.updateStats = updateStats;
window.updateProgressBars = updateProgressBars;