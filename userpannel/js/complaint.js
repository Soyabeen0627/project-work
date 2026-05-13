async function loadComplaints() {

    const tbody = document.getElementById('complaintsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:5000/api/complaints", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        console.log("COMPLAINT API RESPONSE:", data);

        // ✅ FIX HERE
        complaints = data.complaints || [];

    } catch (error) {
        console.error("Error loading complaints:", error);
        return;
    }

    complaints.forEach(complaint => {
        const tr = document.createElement('tr');
       tr.innerHTML = `
    <td>#${complaint._id.slice(-5)}</td>
    <td>${complaint.title}</td>
    <td>${complaint.department}</td>
    <td>${complaint.category || "-"}</td>
    <td>${complaint.location || "-"}</td>
    <td>${complaint.status}</td>
    <td>${new Date(complaint.createdAt).toLocaleDateString()}</td>
    <td>
        <button onclick="goToDetails('${complaint._id}')">View</button>
    </td>
`;
        tbody.appendChild(tr);
    });
}
function filterComplaints(status) {
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === status) {
            btn.classList.add('active');
        }
    });

    // Filter and reload complaints
    const filteredComplaints = status === 'all' 
        ? complaints 
        : complaints.filter(c => c.status === status);

    const tbody = document.getElementById('complaintsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    filteredComplaints.forEach(complaint => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${complaint._id}</td>
            <td>${complaint.title}</td>
            <td><span class="dept-badge">${complaint.department}</span></td>
            <td><span class="status-badge ${complaint.status}">${formatStatus(complaint.status)}</span></td>
            <td>${formatDate(complaint.createdAt)}</td>
            <td>
                <button class="action-btn view" onclick="viewComplaint(${complaint._id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function searchComplaints() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

    const tbody = document.getElementById('complaintsTableBody');
    if (!searchInput || !tbody) return; 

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

    const modalBody = document.getElementById('modalBody');
    if (modalBody) {
        modalBody.innerHTML = `
            <div class="detail-row">
                <span class="detail-label">Complaint ID:</span>
                <span class="detail-value">#${complaint._id}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Title:</span>
                <span class="detail-value">${complaint.title}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Department:</span>
                <span class="detail-value"><span class="dept-badge">${complaint.department}</span></span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Status:</span>
                <span class="detail-value"><span class="status-badge ${complaint.status}">${formatStatus(complaint.status)}</span></span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span class="detail-value">${formatDate(complaint.createdAt)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Description:</span>
                <span class="detail-value">${complaint.description}</span>
            </div>
        `;
    }

    openModal();
}

function viewAllComplaints() {
    navigateToSection('complaints');
    showToast('info', 'View All', 'Showing all complaints');
}
let complaints = [];
async function submitComplaint(event) {
    console.log("FORM SUBMITTED 🚀");
    event.preventDefault();

    const category = document.getElementById('complaintCategory').value;
    const location = document.getElementById('submitComplaintLocation').value;
    const title = document.getElementById('submitComplaintTitle').value;
    const department = document.getElementById('complaintDepartment').value;
    const description = document.getElementById('submitComplaintDescription').value;
    const priority = document.getElementById('complaintPriority').value.toLowerCase();
    console.log("FORM DATA:", {
    title,
    department,
    description,
    category,
    priority,
    location
});

    if (!title || !department || !description || !category) {
    showToast('error', 'Error', 'Please fill all required fields');
    return;
}

    showLoading("Submitting complaint...");

    try {
        const token = localStorage.getItem("token");

        console.log("TOKEN:", token); // ✅ DEBUG
        console.log({
    title,
    department,
    description,
    category,
    priority,
    location
});

        const response = await fetch("http://localhost:5000/api/complaints", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
    title,
    department,
    description,
    priority,
    category,
    location
})

        });

        const data = await response.json();

        console.log("SUBMIT RESPONSE:", data); // ✅ DEBUG

        hideLoading();

        if (data.success) {
            showToast("success", "Complaint Submitted", "Complaint created successfully");

            await loadComplaints();
            navigateToSection("complaints");

        } else {
            showToast("error", "Error", data.message);
        }

    } catch (error) {
        console.error("SUBMIT ERROR:", error);
        hideLoading();
        showToast("error", "Server Error", "Cannot connect to server");
    }
}
// function loadUserComplaints() {
//   const complaints = JSON.parse(localStorage.getItem("complaints")) || [];
//   const table = document.getElementById("complaintsList");

//   table.innerHTML = "";

//   complaints.forEach((c, index) => {
//     table.innerHTML += `
//       <tr>
//         <td>${index + 1}</td>
//         <td>${c.title}</td>
//         <td>${c.department}</td>
//         <td>${c.status}</td>
//         <td>${c.date}</td>
//         <td><button onclick="viewComplaint(${index})">View</button></td>
//       </tr>
//     `;
//   });
// }
function exportComplaintsToCSV() {
    const headers = ['ID', 'Title', 'Department', 'Status', 'Date', 'Description'];
    const rows = complaints.map(c => [
        c.id,
        c.title,
        c.department,
        c.status,
        c.date,
        c.description
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    downloadFile(csvContent, 'my_complaints.csv', 'text/csv');
}
async function loadComplaintDetails() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) return;

    try {
        const token = localStorage.getItem("token");

        const response = await fetch(`http://localhost:5000/api/complaints/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();
        const complaint = data.data;

        document.getElementById("complaintTitle").textContent = complaint.title;
        document.getElementById("complaintDescription").textContent = complaint.description;

    } catch (err) {
        console.error(err);
    }
}
function goToDetails(id) {
    const complaint = complaints.find(c => c._id === id);
    if (!complaint) return;

    // Fill data
            document.getElementById("complaintId").textContent = "#" + id.slice(-5);
            document.getElementById("complaintTitle").textContent = complaint.title;
            document.getElementById("detailComplaintDepartment").textContent = complaint.department;
            document.getElementById("complaintDate").textContent = formatDate(complaint.createdAt);
            document.getElementById("detailComplaintDescription").textContent = complaint.description;
            document.getElementById("detailComplaintCategory").textContent = complaint.category;
            document.getElementById("complaintLocation").textContent = complaint.location;


    // Navigate to section
    navigateToSection("complaintDetailsSection");
}
const filterButtons = document.querySelectorAll('.filter-btn');

if (filterButtons.length > 0) {
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterComplaints(btn.dataset.filter);
        });
    });
}
console.log("JS Loaded");

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("complaintForm");

    if (form) {
        form.addEventListener("submit", submitComplaint);
        console.log("Form connected ✅");
    } else {
        console.log("Form NOT found ❌");
    }
});