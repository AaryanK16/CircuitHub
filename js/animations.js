
/* =========================================
   CIRCUITHUB — ADVANCED ANIMATION SYSTEM
========================================= */

window.CircuitHubAnimations = {

    // Replay an animation
    play(element, className) {
        if (!element) return;

        element.classList.remove(className);
        void element.offsetWidth;
        element.classList.add(className);
    },

    // Toast animation
    toast(element) {
        this.play(element, "ch-toast-enter");
    },

    // Modal animation
    modal(element) {
        this.play(element, "ch-modal-enter");
    },

    // Badge animation
    badge(element) {
        this.play(element, "ch-badge-pop");
    },

    // Ripple effect
    ripple(event) {
        const element = event.target.closest(
            "button, .action-link"
        );

        if (!element) return;

        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);

        const ripple = document.createElement("span");

        ripple.className = "ch-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left =
            `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top =
            `${event.clientY - rect.top - size / 2}px`;

        if (getComputedStyle(element).position === "static") {
            element.style.position = "relative";
        }

        element.style.overflow = "hidden";
        element.appendChild(ripple);

        ripple.addEventListener("animationend", () => {
            ripple.remove();
        });
    },

    // Scroll reveal
    initializeScrollReveal() {
        const elements = document.querySelectorAll(".ch-reveal");

        if (!("IntersectionObserver" in window)) {
            elements.forEach(element => {
                element.classList.add("ch-visible");
            });
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("ch-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12
        });

        elements.forEach(element => observer.observe(element));
    },

    // Initialize all animations
    initialize() {
        document.addEventListener("click", event => {
            this.ripple(event);
        });

        this.initializeScrollReveal();
    }
};

document.addEventListener("DOMContentLoaded", () => {
    window.CircuitHubAnimations.initialize();
});
