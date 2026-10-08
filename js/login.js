async function login() {
    const collegeId = document.getElementById("collegeId").value.trim();
    const collegeEmail = document.getElementById("collegeEmail").value.trim();
    const password = document.getElementById("password").value;

    if (collegeId === "" || collegeEmail === "" || password === "") {
        alert("Please enter your College ID, College Email and Password.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: collegeEmail,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        alert("Login successful! Welcome to CircuitHub.");

     if (data.user.role === "admin") {
     window.location.href = "admin.html";
     } else {
     window.location.href = "marketplace.html";
     }

    } catch (error) {
        console.error("Login error:", error);
        alert("Unable to connect to CircuitHub server.");
    }
}