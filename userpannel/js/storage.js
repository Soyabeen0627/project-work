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

        if (!data || data === "undefined") {
            return null;
        }

        return JSON.parse(data);

    } catch (e) {
        console.error('Error loading from localStorage:', e);
        return null;
    }
}

function removeFromLocalStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        console.error('Error removing from localStorage:', e);
        return false;
    }
}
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
