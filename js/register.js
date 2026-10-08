// =========================================
// CircuitHub - Registration
// =========================================

const registerForm = document.getElementById("registerForm");
const registerBtn = document.getElementById("registerBtn");
const messageBox = document.getElementById("message");


// =========================================
// Show Message
// =========================================

function showMessage(message, type) {

    messageBox.textContent = message;

    messageBox.className = "message " + type;
}


// =========================================
// Hide Message
// =========================================

function hideMessage() {

    messageBox.textContent = "";

    messageBox.className = "message";
}


// =========================================
// Toggle Password Visibility
// =========================================

function togglePassword(inputId, button) {

    const input = document.getElementById(inputId);

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "Hide";

    } else {

        input.type = "password";

        button.textContent = "Show";
    }
}


// =========================================
// Registration
// =========================================

registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    hideMessage();


    // -----------------------------------------
    // Get Form Values
    // -----------------------------------------

    const fullName =
        document.getElementById("fullName").value.trim();

    const collegeId =
        document.getElementById("collegeId").value.trim();

    const collegeEmail =
        document.getElementById("collegeEmail").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const branch =
        document.getElementById("branch").value;

    const year =
        document.getElementById("year").value;

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    const terms =
        document.getElementById("terms").checked;


    // -----------------------------------------
    // Basic Validation
    // -----------------------------------------

    if (
        !fullName ||
        !collegeId ||
        !collegeEmail ||
        !phone ||
        !branch ||
        !year ||
        !password ||
        !confirmPassword
    ) {

        showMessage(
            "Please fill in all required fields.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // Name Validation
    // -----------------------------------------

    if (fullName.length < 3) {

        showMessage(
            "Please enter your full name.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // College Email Validation
    // -----------------------------------------

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(collegeEmail)) {

        showMessage(
            "Please enter a valid college email address.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // Phone Validation
    // -----------------------------------------

    const phonePattern = /^[6-9]\d{9}$/;

    if (!phonePattern.test(phone)) {

        showMessage(
            "Please enter a valid 10-digit mobile number.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // Password Validation
    // -----------------------------------------

    if (password.length < 6) {

        showMessage(
            "Password must contain at least 6 characters.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // Confirm Password
    // -----------------------------------------

    if (password !== confirmPassword) {

        showMessage(
            "Passwords do not match.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // Terms
    // -----------------------------------------

    if (!terms) {

        showMessage(
            "Please agree to the CircuitHub terms.",
            "error"
        );

        return;
    }


    // -----------------------------------------
    // Disable Button
    // -----------------------------------------

    registerBtn.disabled = true;

    registerBtn.textContent = "Creating Account...";


    try {

        // -------------------------------------
        // Send Registration Request
        // -------------------------------------

        const response = await fetch(
            "http://localhost:5000/api/users/register",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    fullName: fullName,

                    email: collegeEmail,

                    collegeId: collegeId,

                    phone: phone,

                    branch: branch,

                    year: year,

                    password: password

                })
            }
        );


        // -------------------------------------
        // Read Backend Response
        // -------------------------------------

        const data = await response.json();


        // -------------------------------------
        // Handle Backend Error
        // -------------------------------------

        if (!response.ok) {

            showMessage(
                data.message ||
                "Registration failed. Please try again.",
                "error"
            );

            return;
        }


        // -------------------------------------
        // Registration Successful
        // -------------------------------------

        showMessage(
            "Registration successful! Your account is waiting for college verification.",
            "success"
        );


        // -------------------------------------
        // Clear Form
        // -------------------------------------

        registerForm.reset();


        // -------------------------------------
        // Redirect to Login
        // -------------------------------------

        setTimeout(() => {

            window.location.href = "login.html";

        }, 2500);


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );

        showMessage(
            "Unable to connect to CircuitHub server. Please make sure the backend is running.",
            "error"
        );


    } finally {

        // -------------------------------------
        // Re-enable Button
        // -------------------------------------

        registerBtn.disabled = false;

        registerBtn.textContent = "Create Account";
    }

});