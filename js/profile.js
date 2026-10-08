async function loadProfile() {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login to view your profile.");
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/profile`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to load profile.");
            return;
        }

        const user = data.user;

        // Basic profile information
        document.getElementById("profileName").textContent =
            user.fullName;

        document.getElementById("fullNameValue").textContent =
            user.fullName;

        document.getElementById("emailValue").textContent =
            user.email;

        document.getElementById("phoneValue").textContent =
            user.phone;

        document.getElementById("branchValue").textContent =
            user.branch;

        document.getElementById("studentBranch").textContent =
            user.branch;

        document.getElementById("studentYear").textContent =
            user.year;

        document.getElementById("studentId").textContent =
            user.collegeId;

        document.getElementById("studentIdValue").textContent =
            user.collegeId;


        // Account verification status
        const statusText = user.isVerified
            ? "Verified Student"
            : "Pending Verification";

        const accountStatus = document.getElementById("accountStatus");
        const statusValue = document.getElementById("statusValue");

        accountStatus.textContent =
            user.isVerified ? "✓ " + statusText : "! " + statusText;

        statusValue.textContent = statusText;

        if (!user.isVerified) {
            statusValue.classList.remove("verified-text");
        } else {
            statusValue.classList.add("verified-text");
        }

    } catch (error) {
        console.error("Profile error:", error);

        alert(
            "Unable to connect to CircuitHub server. Please make sure the backend is running."
        );
    }
}


document.addEventListener("DOMContentLoaded", loadProfile);