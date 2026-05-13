let currentUser = {};
function loadProfile() {
    const user = JSON.parse(localStorage.getItem("userProfile"));
    if (!user) return;

    document.getElementById("profileName").value = user.name;
    document.getElementById("profileDept").value = user.dept;
    document.getElementById("profileEmail").value = user.email;
}

function updateProfile() {
    const user = {
        name: profileName.value,
        dept: profileDept.value,
        email: profileEmail.value
    };

    localStorage.setItem("userProfile", JSON.stringify(user));
    showToast("success", "Profile Updated", "Saved successfully");
}