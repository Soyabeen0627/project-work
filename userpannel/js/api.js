// Simulate API call to get complaints
async function fetchComplaints() {
    showLoading('Loading complaints...');
    
    return new Promise((resolve) => {
        setTimeout(() => {
            hideLoading();
            resolve(complaints);
        }, 1000);
    });
}

// Simulate API call to submit complaint
async function submitComplaintAPI(complaintData) {
    showLoading('Submitting complaint...');
    
    return new Promise((resolve) => {
        setTimeout(() => {
            const newComplaint = {
                id: Math.floor(Math.random() * 1000) + 100,
                ...complaintData,
                status: 'pending',
                date: new Date().toISOString().split('T')[0]
            };
            complaints.unshift(newComplaint);
            hideLoading();
            resolve(newComplaint);
        }, 1500);
    });
}

// Simulate API call to get notifications
async function fetchNotifications() {
    showLoading('Loading notifications...');
    
    return new Promise((resolve) => {
        setTimeout(() => {
            hideLoading();
            resolve(notifications);
        }, 1000);
    });
}
