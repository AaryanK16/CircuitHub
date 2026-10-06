/*
    CIRCUITHUB
    MARKETPLACE / HOME
*/


/* =========================
   INITIALIZE ICONS
========================= */

function initializeIcons() {

    if (typeof lucide !== "undefined") {

        lucide.createIcons();

    }

}


/* =========================
   ACTIVE NAVIGATION
========================= */

function setActiveNavigation() {

    const navItems =
        document.querySelectorAll(".nav-item");

    const currentPage =
        window.location.pathname
            .split("/")
            .pop() || "marketplace.html";


    navItems.forEach(function (item) {

        const link =
            item.getAttribute("href");

        item.classList.remove("active");

        item.removeAttribute("aria-current");


        if (link === currentPage) {

            item.classList.add("active");

            item.setAttribute(
                "aria-current",
                "page"
            );

        }

    });

}


/* =========================
   SEARCH
========================= */

function setupSearch() {

    const searchForm =
        document.getElementById("searchForm");

    const searchInput =
        document.getElementById("homeSearch");


    if (!searchForm || !searchInput) {

        return;

    }


    searchForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const searchText =
                searchInput.value.trim();


            /*
                Send the search text to
                the Buy Components page.

                Example:

                buy.html?search=arduino
            */

            const url =
                new URL(
                    "buy.html",
                    window.location.href
                );


            if (searchText !== "") {

                url.searchParams.set(
                    "search",
                    searchText
                );

            }


            window.location.href =
                url.href;

        }
    );

}


/* =========================
   INITIALIZE PAGE
========================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializeIcons();

        setActiveNavigation();

        setupSearch();

    }
);