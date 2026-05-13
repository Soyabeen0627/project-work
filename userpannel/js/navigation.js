function navigateToSection(sectionName, event) {

    // Hide all sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.remove('active');
    });

    // Show selected section
    const selectedSection = document.getElementById(sectionName + "Section");

    if (selectedSection) {
        selectedSection.classList.add('active');
    }

    // Update sidebar active state
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });

    if (event) {
        event.currentTarget.classList.add('active');
    }

    return false;
}

window.navigateToSection = navigateToSection;