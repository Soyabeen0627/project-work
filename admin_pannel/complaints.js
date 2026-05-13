

async function loadComplaints() {

    const token = localStorage.getItem("adminToken");

    if (!token) {
        console.error("No token found");
        window.location.href = "admin_login.html";
        return;
    }

    try {

        const response = await fetch("http://localhost:5000/api/complaints", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        console.log("Complaints API:", data);

        if (data.success) {
            complaints = data.complaints || [];
             renderComplaints();
            updateStats();
            updateProgressBars();
        }

    } catch (error) {
        console.error("Error loading complaints:", error);
    }
}
function renderComplaints() {

    const tbody = document.querySelector("#complaintsTable");
    tbody.innerHTML = "";

    const filtered = filterComplaintsByDepartment(complaints);

    filtered.forEach(complaint => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
        <td>#${complaint._id}</td>
        <td>${complaint.title}</td>
        <td>${complaint.user?.fullName || "User"}</td>
        <td>${complaint.department}</td>
        <td>
            <span class="status-badge ${complaint.status}">
                ${complaint.status}
            </span>
        </td>
        <td>
            <button class="action-btn view" onclick="viewComplaint('${complaint._id}')">View</button>
        </td>
        `;

        tbody.appendChild(tr);
    });
}
function searchComplaints() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

    const tbody = document.getElementById('complaintsTable');
    if (!tbody) return;

    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}
function viewComplaint(id) {
    const complaint = complaints.find(c => c._id === id);
    if (!complaint) return;

    selectedComplaint = complaint;
    const complaintIdInput = document.getElementById('notifyComplaintId');
    if (complaintIdInput) {
        complaintIdInput.value = complaint._id;
    }
    const modalBody = document.getElementById('modalBody');
    if (modalBody) {
       modalBody.innerHTML = `
    <div class="detail-row">
        <span class="detail-label">Complaint ID:</span>
        <span class="detail-value">#${complaint._id}</span>
    </div>

    <div class="detail-row">
        <span class="detail-label">Status:</span>
        <select id="modalStatus">
            <option value="pending" ${complaint.status === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="in_progress" ${complaint.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
            <option value="completed" ${complaint.status === 'completed' ? 'selected' : ''}>Completed</option>
        </select>
    </div>

    <div class="detail-row">
        <span class="detail-label">Description:</span>
        <span class="detail-value">${complaint.description}</span>
    </div>
        `;
    }

    openModal();
    console.log("Selected Complaint:", selectedComplaint);
}
async function updateComplaint() {

    if (!selectedComplaint) {
        console.error("No complaint selected");
        return;
    }

    const statusSelect = document.getElementById('modalStatus');

    if (!statusSelect) {
        console.error("Status dropdown not found");
        return;
    }

    const newStatus = statusSelect.value;

    try {

        await updateComplaintStatus(selectedComplaint._id, newStatus);

        closeModal();
        await loadComplaints();

        showToast(
            'success',
            'Updated',
            `Complaint updated successfully`
        );

    } catch (error) {
        console.error(error);
        showToast('error', 'Error', 'Update failed');
    }
}
function viewAllComplaints() {
    navigateToSection('complaints');
    showToast('info', 'View All', 'Showing all complaints');
}
/* ============================================
   COMPLAINT FUNCTIONS
   ============================================ */
function filterComplaintsByDepartment(complaintsList) {
    if (currentFilter === 'all') {
        return complaintsList;
    }
    return complaintsList.filter(c => c.department.toLowerCase() === currentFilter);
}

function filterComplaints(department) {
    currentFilter = department;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === department) {
            btn.classList.add('active');
        }
    });

    // Reload complaints
    renderComplaints();
}
// Simulate API call to get complaints
// async function fetchComplaints() {
//     showLoading('Loading complaints...');
    
//     return new Promise((resolve) => {
//         setTimeout(() => {
//             hideLoading();
//             resolve(complaints);
//         }, 1000);
//     });
// }
// Simulate API call to update complaint
async function updateComplaintStatus(complaintId, newStatus) {

    showLoading('Updating complaint...');

    try {

        const token = localStorage.getItem("adminToken");

        // Call backend API to update complaint in MongoDB
        const response = await fetch(`http://localhost:5000/api/complaints/${complaintId}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                status: newStatus
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to update complaint");
        }

        // Update complaint in local array
        const complaint = complaints.find(c => c._id === complaintId);

        if (complaint) {
            complaint.status = newStatus;
        }

        hideLoading();

        return complaint;

    } catch (error) {

        hideLoading();
        console.error("Update complaint error:", error);

        throw error;

    }
}
function openUpdateModal(id) {
    const complaint = complaints.find(c => c._id === id);
    if (!complaint) return;

    selectedComplaint = complaint;

    // Pre-fill notification form
    const complaintIdInput = document.getElementById('notifyComplaintId');
    const statusSelect = document.getElementById('notifyStatus');
    
    if (complaintIdInput) complaintIdInput.value = id;
    if (statusSelect) statusSelect.value = complaint.status;

    // Scroll to notification panel
    document.querySelector('.notification-panel').scrollIntoView({ behavior: 'smooth' });

    showToast('info', 'Update Complaint', `Ready to update complaint #${id}`);


//     // Update complaint status
//     const complaintIndex = complaints.findIndex(c => c._id === complaintId);
//     if (complaintIndex !== -1) {
//         complaints[complaintIndex].status = status;
//     }
 }
//  async function updateComplaintById() {

//     const complaintIdInput = document.getElementById('notifyComplaintId');
//     const statusSelect = document.getElementById('notifyStatus');

//     const complaintId = complaintIdInput.value;
//     const newStatus = statusSelect.value;

//     if (!complaintId) {
//         console.error("No complaint ID found");
//         return;
//     }

//     console.log("Updating ID:", complaintId);

//     try {

//         await updateComplaintStatus(complaintId, newStatus);

//         closeModal();
//         await loadComplaints();

//         showToast('success', 'Updated', `Complaint #${complaintId} updated`);

//     } catch (error) {
//         console.error(error);
//         showToast('error', 'Error', 'Failed to update');
//     }
// }