async function loginUserAPI(email, password) {

    Swal.fire({
        title: "Logging in...",
        text: "Checking credentials",
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    try {

        const response = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();
        console.log("LOGIN RESPONSE:", data);
        if (data.success) {

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            Swal.fire({
                icon: "success",
                title: "Login Successful",
                text: "Redirecting to dashboard...",
                timer: 2000,
                showConfirmButton: false
            }).then(() => {
                window.location.href = "dashboard.html";
            });

        } else {

            Swal.fire({
                icon: "error",
                title: "Login Failed",
                text: data.message || "Invalid email or password"
            });

        }

    } catch (error) {

        Swal.fire({
            icon: "error",
            title: "Server Error",
            text: "Unable to connect to server"
        });

    }
}
async function registerUserAPI(fullName, email, password, phone) {

    showLoading("Creating your account...");

    try {

        const response = await fetch("http://localhost:5000/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName,
                email,
                password,
                phone
            })
        });

        const data = await response.json();

        hideLoading();

        console.log("SERVER RESPONSE:", data); // 👈 ADD THIS

        if (data.success) {

            showToast("success", "Account Created", "Registration successful");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1500);

        } else {

            showToast("error", "Registration Failed", data.message || "Try again");

        }

    } catch (error) {

        hideLoading();

        console.error("REGISTER ERROR:", error); // 👈 ADD THIS

        showToast("error", "Server Error", "Cannot connect to backend");

    }
}
function logout() {
    showLoading('Logging out...');

    // Clear session storage
    sessionStorage.removeItem('userLoggedIn');
    sessionStorage.removeItem('currentUser');

    // Simulate logout delay
    setTimeout(() => {
        hideLoading();
        showToast('success', 'Logged Out', 'You have been successfully logged out');
        
        // Redirect to login page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }, 1000);
}
function checkSession() {
    const isLoggedIn = sessionStorage.getItem('userLoggedIn');
    if (!isLoggedIn) {
        // Redirect to login if not logged in
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function loginUser(userData) {
    sessionStorage.setItem('userLoggedIn', 'true');
    sessionStorage.setItem('currentUser', JSON.stringify(userData));
    currentUser = userData;
}

function logoutUser() {
    sessionStorage.removeItem('userLoggedIn');
    sessionStorage.removeItem('currentUser');
    currentUser = null;
    window.location.href = 'index.html';
}
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(e){

        e.preventDefault();

        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("email").value.trim().toLowerCase();
        const phone = document.getElementById("phone").value;
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if(password !== confirmPassword){
            showToast("error","Password Error","Passwords do not match");
            return;
        }

        registerUserAPI(fullName, email, password, phone);

    });

}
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