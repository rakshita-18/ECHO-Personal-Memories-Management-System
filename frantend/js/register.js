const profileImageInput =
    document.getElementById("profileImage");

const profilePreview =
    document.getElementById("profilePreview");



profileImageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        profilePreview.style.backgroundImage =
            `url(${event.target.result})`;

        profilePreview.style.backgroundSize = "cover";
        profilePreview.style.backgroundPosition = "center";
        profilePreview.textContent = "";

        // Temporarily store image for frontend
        localStorage.setItem(
            "echoProfileImage",
            event.target.result
        );
    };

    reader.readAsDataURL(file);
});



// REGISTER USER

async function registerUser() {

    const name =
        document.getElementById("name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value.trim();

    const message =
        document.getElementById("message");


    // ========================================
    // VALIDATION
    // ========================================

    if (name === "") {

        message.textContent =
            "Please enter your name.";

        message.style.color = "#a05d50";

        return;
    }


    if (email === "") {

        message.textContent =
            "Please enter your email.";

        message.style.color = "#a05d50";

        return;
    }


    if (password.length < 6) {

        message.textContent =
            "Password must contain at least 6 characters.";

        message.style.color = "#a05d50";

        return;
    }


    // ========================================
    // SHOW LOADING
    // ========================================

    message.textContent =
        "Creating your account...";

    message.style.color = "#667d62";


    try {

        // ========================================
        // SEND DATA TO SPRING BOOT
        // ========================================

        const response = await fetch(
            "http://localhost:8080/api/auth/register",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,

                    email: email,

                    password: password

                })
            }
        );


        // ========================================
        // READ RESPONSE
        // ========================================

        const result =
            await response.text();


        // ========================================
        // ERROR RESPONSE
        // ========================================

        if (!response.ok) {

            message.textContent =
                result || "Registration failed.";

            message.style.color = "#a05d50";

            return;
        }


        // ========================================
        // CONVERT RESPONSE TO OBJECT
        // ========================================

        const user =
            JSON.parse(result);


        // ========================================
        // SAVE ONLY BASIC USER INFORMATION
        // LOCALLY FOR FRONTEND DISPLAY
        // ========================================

        localStorage.setItem(
            "echoUser",
            JSON.stringify({

                id: user.id,

                name: user.name,

                email: user.email,

                profileImage:
                    localStorage.getItem("echoProfileImage") || ""

            })
        );


        // ========================================
        // SUCCESS
        // ========================================

        message.textContent =
            "Account created successfully!";

        message.style.color = "#667d62";


        // ========================================
        // REDIRECT TO LOGIN
        // ========================================

        setTimeout(function () {

            window.location.href =
                "login.html";

        }, 1000);


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );


        message.textContent =
            "Cannot connect to ECHO server. Make sure Spring Boot is running.";

        message.style.color = "#a05d50";

    }

}