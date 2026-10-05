function login() {
    const collegeId = document.getElementById("collegeId").value.trim();
    const collegeEmail = document.getElementById("collegeEmail").value.trim();

    if (collegeId === "" || collegeEmail === "") {
        alert("Please enter your College ID and College Email.");
        return;
    }

    alert("Login successful! Welcome to CircuitHub.");

    window.location.href = "marketplace.html";
}