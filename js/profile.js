/* =========================
   CIRCUITHUB PROFILE
========================= */


/* =========================
   PROFILE DATA
========================= */

let profileData = {

    fullName: "Ojasvi Thakare",

    email: "ojasvi.thakare@jspm.edu.in",

    phone: "+91 98765 43210",

    dob: "",

    branch: "Computer Engineering",

    studentId: "JC/2024/CS/118"

};


/*
   Account status is intentionally NOT
   included in editable profile data.

   It will later be controlled by the
   CircuitHub administrator.
*/


/* =========================
   EDIT FIELD
========================= */

function editField(field) {

    let currentValue = profileData[field];


    let label;


    switch (field) {

        case "fullName":
            label = "Enter your full name:";
            break;

        case "email":
            label = "Enter your college email:";
            break;

        case "phone":
            label = "Enter your phone number:";
            break;

        case "dob":
            label = "Enter your date of birth (DD/MM/YYYY):";
            break;

        case "branch":
            label = "Enter your branch:";
            break;

        case "studentId":
            label = "Enter your student ID:";
            break;

        default:
            return;
    }


    const newValue =
        prompt(label, currentValue);


    if (newValue === null) {
        return;
    }


    const trimmedValue =
        newValue.trim();


    if (trimmedValue === "") {

        alert("This field cannot be empty.");

        return;
    }


    profileData[field] =
        trimmedValue;


    updateProfileDisplay();
}


/* =========================
   UPDATE DISPLAY
========================= */

function updateProfileDisplay() {

    document.getElementById("profileName")
        .textContent = profileData.fullName;


    document.getElementById("fullNameValue")
        .textContent = profileData.fullName;


    document.getElementById("emailValue")
        .textContent = profileData.email;


    document.getElementById("phoneValue")
        .textContent = profileData.phone;


    document.getElementById("dobValue")
        .textContent =
        profileData.dob || "—";


    document.getElementById("branchValue")
        .textContent = profileData.branch;


    document.getElementById("studentIdValue")
        .textContent = profileData.studentId;


    document.getElementById("studentId")
        .textContent = profileData.studentId;


    document.getElementById("studentBranch")
        .textContent = profileData.branch;
}


/* =========================
   PROFILE PHOTO
========================= */

const profileImageInput =
    document.getElementById("profileImageInput");


profileImageInput.addEventListener(
    "change",
    function () {

        const file = this.files[0];


        if (!file) {
            return;
        }


        const reader =
            new FileReader();


        reader.onload =
            function (event) {

                document.getElementById(
                    "profileImage"
                ).src =
                    event.target.result;

            };


        reader.readAsDataURL(file);

    }
);


/* =========================
   SAVE CHANGES
========================= */

function saveChanges() {

    /*
       Save editable information
       locally for now.

       Later this can be replaced
       with a real backend/database.
    */

    localStorage.setItem(
        "circuitHubProfile",
        JSON.stringify(profileData)
    );


    alert(
        "Profile changes saved successfully!"
    );
}


/* =========================
   LOAD SAVED PROFILE
========================= */

function loadSavedProfile() {

    const savedProfile =
        localStorage.getItem(
            "circuitHubProfile"
        );


    if (!savedProfile) {
        return;
    }


    try {

        profileData =
            JSON.parse(savedProfile);


        updateProfileDisplay();

    }
    

    catch (error) {

        console.log(
            "Unable to load saved profile."
        );

    }
}


/* =========================
   INITIALIZE
========================= */

loadSavedProfile();
updateProfileDisplay();