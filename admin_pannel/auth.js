 // Handle admin login
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Validate input
    if (!email || !password) {
        showToast('error', 'Error', 'Please fill in all fields');
        return;
    }
    
    // Send to server for authentication
    fetch('http://localhost:5000/api/admin/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, role: 'admin' })
    })
    .then(response => response.json())
   .then(data => {

    if (data.token) {

        // SAVE ADMIN TOKEN
        localStorage.setItem("adminToken", data.token);

        // SAVE ADMIN INFO
        localStorage.setItem("adminInfo", JSON.stringify(data.admin));

        Swal.fire({
            icon: "success",
            title: "Login Successful!",
            text: "Redirecting to dashboard...",
            showConfirmButton: false,
            timer: 2000
        }).then(() => {
            window.location.href = "admin_dashboard.html";
        });

    } else {

        Swal.fire({
            icon: "error",
            title: "Login Failed",
            text: data.message
        });

    }
})
.catch(error => {

    console.error('Login error:', error);

    Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Unable to connect to server"
    });

});
}
// Handle admin registration
async function handleRegister(event) {

    event.preventDefault();

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }

    const formData = {
        fullName: document.getElementById("fullName").value,
        email: document.getElementById("email").value,
        department: document.getElementById("department").value,
        phone: document.getElementById("phone").value,
        password: password
    };

    console.log("Sending data:", formData);

   try {

    const response = await fetch("http://localhost:5000/api/admin/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (data.success) {

        Swal.fire({
            icon: "success",
            title: "Registration Successful!",
            text: "Redirecting to login...",
            showConfirmButton: false,
            timer: 2000
        }).then(() => {
            window.location.href = "admin_login.html";
        });

    } else {

        if (data.errors && data.errors.length > 0) {

            Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: data.errors[0].msg || data.errors[0].message
            });

        } else {

            Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: data.message || "Something went wrong"
            });

        }

    }

} catch (error) {

    console.error("Error:", error);

    Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Unable to connect to server"
    });

}
}
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
}
/* ============================================
   PASSWORD FUNCTIONS (For Login/Register)
   ============================================ */

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = event.target.querySelector('i');

    if (input && icon) {
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }
}

function checkPasswordStrength(password) {
    let strength = 0;
    let feedback = [];

    if (password.length >= 8) {
        strength += 1;
    } else {
        feedback.push('At least 8 characters');
    }

    if (/[A-Z]/.test(password)) {
        strength += 1;
    } else {
        feedback.push('One uppercase letter');
    }

    if (/[a-z]/.test(password)) {
        strength += 1;
    } else {
        feedback.push('One lowercase letter');
    }

    if (/[0-9]/.test(password)) {
        strength += 1;
    } else {
        feedback.push('One number');
    }

    if (/[^A-Za-z0-9]/.test(password)) {
        strength += 1;
    } else {
        feedback.push('One special character');
    }

    let level = 'weak';
    if (strength >= 4) {
        level = 'strong';
    } else if (strength >= 3) {
        level = 'medium';
    }

    return { level, feedback: feedback.join(', ') };
}
/* ============================================
   LOGOUT FUNCTION
   ============================================ */


function loginAdmin(adminData) {
    sessionStorage.setItem('adminLoggedIn', 'true');
    sessionStorage.setItem('currentAdmin', JSON.stringify(adminData));
    currentAdmin = adminData;
}
/* ============================================
   FORM VALIDATION FUNCTIONS
   ============================================ */

   function showFormError(formGroup, message) {
    const errorMessage = formGroup.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }
    formGroup.classList.add('error');
}

function clearFormError(formGroup) {
    const errorMessage = formGroup.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.style.display = 'none';
    }
    formGroup.classList.remove('error');
}

function setFormSuccess(formGroup) {
    formGroup.classList.add('success');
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
/* ============================================
   SESSION MANAGEMENT FUNCTIONS
   ============================================ */

function checkSession() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (!isLoggedIn) {
        // Redirect to login if not logged in
        window.location.href = 'admin_login.html';
        return false;
    }
    return true;
}

function logoutAdmin() {
    sessionStorage.removeItem('adminLoggedIn');
    sessionStorage.removeItem('currentAdmin');
    currentAdmin = null;
    window.location.href = 'admin_login.html';
}