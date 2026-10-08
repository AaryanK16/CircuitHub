/* =========================
   DONATION PAGE
========================= */

let selectedDestination = "lab";


/* =========================
   SELECT DONATION DESTINATION
========================= */

function selectDestination(card, destination) {

    const cards =
        document.querySelectorAll(".destination-card");

    cards.forEach(item => {

        item.classList.remove("selected");

        const radio =
            item.querySelector(".radio");

        radio.classList.remove("selected-radio");

        radio.innerHTML = "";

    });


    card.classList.add("selected");


    const radio =
        card.querySelector(".radio");

    radio.classList.add("selected-radio");

    radio.innerHTML = "✓";


    selectedDestination = destination;
}


/* =========================
   IMAGE UPLOAD
========================= */

const imageInput =
    document.getElementById("componentImages");

const imagePreview =
    document.getElementById("imagePreview");


imageInput.addEventListener("change", function () {

    imagePreview.innerHTML = "";

    const files = Array.from(this.files);


    if (files.length > 5) {

        alert("You can upload a maximum of 5 images.");

        this.value = "";

        return;
    }


    files.forEach(file => {

        const reader = new FileReader();


        reader.onload = function (event) {

            const img =
                document.createElement("img");

            img.src = event.target.result;

            img.alt = "Component preview";

            imagePreview.appendChild(img);

        };


        reader.readAsDataURL(file);

    });

});


/* =========================
   DESCRIPTION CHARACTER COUNT
========================= */

const description =
    document.getElementById("description");

const characterCount =
    document.getElementById("characterCount");


description.addEventListener("input", function () {

    characterCount.textContent =
        this.value.length + "/200";

});


/* =========================
   CURRENT LOCATION
========================= */

function useCurrentLocation() {

    const locationInput =
        document.getElementById("pickupLocation");


    if (!navigator.geolocation) {

        alert(
            "Location services are not supported by your browser."
        );

        return;
    }


    locationInput.value =
        "Getting location...";


    navigator.geolocation.getCurrentPosition(

        function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            locationInput.value =
                latitude.toFixed(6) +
                ", " +
                longitude.toFixed(6);

        },

        function () {

            locationInput.value = "";

            alert(
                "Unable to access your location. Please enter the pickup location manually."
            );

        }

    );

}


/* =========================
   DONATE NOW
========================= */

function submitDonation() {

    const componentName =
        document.getElementById("componentName").value.trim();

    const category =
        document.getElementById("category").value;

    const condition =
        document.getElementById("condition").value;

    const quantity =
        document.getElementById("quantity").value;

    const pickupLocation =
        document.getElementById("pickupLocation").value.trim();


    /* Validation */

    if (componentName === "") {

        alert("Please enter the component name.");

        return;
    }


    if (category === "") {

        alert("Please select a component category.");

        return;
    }


    if (condition === "") {

        alert("Please select the component condition.");

        return;
    }


    if (quantity === "" || quantity < 1) {

        alert("Please enter a valid quantity.");

        return;
    }


    if (pickupLocation === "") {

        alert("Please enter the pickup location.");

        return;
    }


    /* Success message */

    let destinationName;


    if (selectedDestination === "lab") {

        destinationName =
            "JSPM Electronics Lab";

    } else {

        destinationName =
            "CircuitHub Admin";

    }


    alert(
        "Donation submitted successfully!\n\n" +
        "Component: " + componentName + "\n" +
        "Quantity: " + quantity + "\n" +
        "Donate To: " + destinationName
    );


    /*
       Later this section can be connected
       to your backend / Google Form / database.
    */
}