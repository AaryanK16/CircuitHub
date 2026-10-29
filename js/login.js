/* =========================================================
   CircuitHub login
   Contract unchanged: POST `${API_URL}/api/auth/login` with
   { email, password }; stores "token" and "user" in
   localStorage; admin -> admin.html, others -> marketplace.html.
   API_URL comes from js/config.js.
   ========================================================= */

const LOGIN_TIMEOUT_MS = 60000;   // Render free instances can take a while to wake up
const SLOW_HINT_MS = 4000;
const REDIRECT_DELAY_MS = 400;

let loginInFlight = false;

function showMessage(type, text) {
    const box = document.getElementById("formMessage");
    if (!box) return;
    if (!text) {
        box.hidden = true;
        box.textContent = "";
        box.className = "message";
        return;
    }
    box.className = "message " + type;
    box.textContent = text;
    box.hidden = false;
}

function setInvalid(input, invalid) {
    input.setAttribute("aria-invalid", invalid ? "true" : "false");
    const box = input.closest(".input-box");
    if (box) box.classList.toggle("invalid", invalid);
}

function setLoading(isLoading) {
    const btn = document.getElementById("loginBtn");
    btn.disabled = isLoading;
    btn.classList.toggle("loading", isLoading);
    btn.setAttribute("aria-busy", isLoading ? "true" : "false");
    ["collegeId", "collegeEmail", "password"].forEach(function (id) {
        document.getElementById(id).readOnly = isLoading;
    });
}

async function login(event) {
    if (event) event.preventDefault();
    if (loginInFlight) return;

    const idInput = document.getElementById("collegeId");
    const emailInput = document.getElementById("collegeEmail");
    const passInput = document.getElementById("password");

    const collegeId = idInput.value.trim();
    const collegeEmail = emailInput.value.trim();
    const password = passInput.value;

    // ----- Validation -----
    setInvalid(idInput, !collegeId);
    setInvalid(emailInput, !collegeEmail);
    setInvalid(passInput, !password);

    const firstEmpty = !collegeId ? idInput : !collegeEmail ? emailInput : !password ? passInput : null;
    if (firstEmpty) {
        showMessage("error", "Enter your college ID, college email and password.");
        firstEmpty.focus();
        return;
    }
    if (!emailInput.checkValidity()) {
        setInvalid(emailInput, true);
        showMessage("error", "Enter a valid college email address, like you@college.edu.");
        emailInput.focus();
        return;
    }

    // ----- Request -----
    loginInFlight = true;
    showMessage();
    setLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(function () { controller.abort(); }, LOGIN_TIMEOUT_MS);
    const slowHint = setTimeout(function () {
        showMessage("info", "The server is waking up. This can take a few seconds.");
    }, SLOW_HINT_MS);

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: collegeEmail,
                password: password
            }),
            signal: controller.signal
        });

        let data = null;
        try { data = await response.json(); } catch (e) { data = null; }

        if (!response.ok) {
            const serverMsg = data && typeof data.message === "string" ? data.message.trim() : "";
            let msg;
            if (response.status >= 500) {
                msg = "Something went wrong on our side. Try again in a moment.";
            } else if (serverMsg && serverMsg.length <= 160) {
                msg = serverMsg;
            } else {
                msg = "Login failed. Check your details and try again.";
            }
            showMessage("error", msg);
            setLoading(false);
            return;
        }

        if (!data || !data.token || !data.user) {
            showMessage("error", "Unexpected response from the server. Try again.");
            setLoading(false);
            return;
        }

        try {
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
        } catch (e) {
            showMessage("error", "Your browser blocked saving the login. Turn off private mode and try again.");
            setLoading(false);
            return;
        }

        // Backend has confirmed authentication, so success feedback is now accurate.
        showMessage("success", "Logged in. Redirecting…");
        const target = data.user.role === "admin" ? "admin.html" : "marketplace.html";
        setTimeout(function () { window.location.href = target; }, REDIRECT_DELAY_MS);
        // Button stays disabled while redirecting.

    } catch (error) {
        console.error("Login error:", error);
        if (error && error.name === "AbortError") {
            showMessage("error", "The server took too long to respond. Try again.");
        } else {
            showMessage("error", "Unable to connect to CircuitHub. Check your internet connection and try again.");
        }
        setLoading(false);
    } finally {
        clearTimeout(timeout);
        clearTimeout(slowHint);
        // Allow retries after any non-success outcome (success keeps the button disabled).
        if (!document.getElementById("loginBtn").classList.contains("loading")) {
            loginInFlight = false;
        }
    }
}

// ----- Wiring (single handler; Enter key submits via the form) -----
(function init() {
    const form = document.getElementById("loginForm");
    const toggle = document.getElementById("togglePassword");
    const pass = document.getElementById("password");

    form.addEventListener("submit", login);

    toggle.addEventListener("click", function () {
        const show = pass.type === "password";
        pass.type = show ? "text" : "password";
        toggle.setAttribute("aria-pressed", show ? "true" : "false");
        toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
        toggle.firstElementChild.className = show ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
        pass.focus();
    });

    // Clear error styling as the user corrects a field
    ["collegeId", "collegeEmail", "password"].forEach(function (id) {
        const el = document.getElementById(id);
        el.addEventListener("input", function () {
            if (el.getAttribute("aria-invalid") === "true") setInvalid(el, false);
        });
    });
})();