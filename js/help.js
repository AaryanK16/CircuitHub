/*
    CIRCUITHUB HELP & SUPPORT

    Initialize Lucide icons
*/

lucide.createIcons();


/*
    HELP CARD

    Opens the user's default email application
    and prepares an email to CircuitHub support.
*/

const helpCard = document.getElementById("helpCard");

helpCard.addEventListener("click", function () {

    const email = "circuithub04@gmail.com";

    const subject = "CircuitHub Support Request";

    const body =
        "Hello CircuitHub Support Team,%0D%0A%0D%0A" +
        "I need help regarding:%0D%0A%0D%0A" +
        "Thank you.";

    window.location.href =
        "mailto:" +
        email +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        body;
});