const loginForm = document.getElementById("loginForm");

const message = document.getElementById("message");

const passwordInput =
    document.getElementById("password");

const togglePassword =
    document.getElementById("togglePassword");


// ========================================
// SHOW / HIDE PASSWORD
// ========================================

togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        togglePassword.textContent = "Hide";

    } else {

        passwordInput.type = "password";

        togglePassword.textContent = "Show";

    }

});


// ========================================
// LOGIN
// ========================================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    const email =
        document.getElementById("email")
        .value
        .trim();

    const password =
        document.getElementById("password")
        .value
        .trim();


    // ========================================
    // VALIDATION
    // ========================================

    if (email === "") {

        showMessage(
            "Please enter your email.",
            "error"
        );

        return;
    }


    if (password === "") {

        showMessage(
            "Please enter your password.",
            "error"
        );

        return;
    }


    // ========================================
    // SHOW LOADING
    // ========================================

    showMessage(
        "Signing you in...",
        "success"
    );


    try {

        // ========================================
        // SEND LOGIN REQUEST TO SPRING BOOT
        // ========================================

        const response = await fetch(
            "http://localhost:8080/api/auth/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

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
        // LOGIN FAILED
        // ========================================

        if (!response.ok) {

            showMessage(
                result || "Incorrect email or password.",
                "error"
            );

            return;
        }


        // ========================================
        // CONVERT RESPONSE TO USER OBJECT
        // ========================================

        const user =
            JSON.parse(result);


        // ========================================
        // SAVE LOGGED-IN USER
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


        localStorage.setItem(
            "echoLoggedIn",
            "true"
        );


        // ========================================
        // REMEMBER ME
        // ========================================

        const rememberMe =
            document.getElementById("rememberMe").checked;

        localStorage.setItem(
            "echoRememberMe",
            rememberMe
        );


        // ========================================
        // SUCCESS
        // ========================================

        showMessage(
            `Welcome back, ${user.name}!`,
            "success"
        );


        // ========================================
        // REDIRECT
        // ========================================

        setTimeout(function () {

            window.location.href =
                "home.html";

        }, 700);


    } catch (error) {

        console.error(
            "Login error:",
            error
        );


        showMessage(
            "Cannot connect to ECHO server. Make sure Spring Boot is running.",
            "error"
        );

    }

});


// ========================================
// MESSAGE
// ========================================

function showMessage(text, type) {

    message.textContent = text;

    if (type === "error") {

        message.style.color = "#a45d51";

    } else {

        message.style.color = "#667d62";

    }

}