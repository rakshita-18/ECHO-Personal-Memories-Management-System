// ========================================
// LOAD LOGGED-IN USER
// ========================================

document.addEventListener("DOMContentLoaded", function () {

    const userData = localStorage.getItem("echoUser");

    const loggedIn =
        localStorage.getItem("echoLoggedIn");


    // ========================================
    // CHECK LOGIN
    // ========================================

    if (!userData || loggedIn !== "true") {

        window.location.href = "login.html";

        return;
    }


    // ========================================
    // CONVERT USER DATA
    // ========================================

    const user = JSON.parse(userData);


    // ========================================
    // GET USER NAME
    // ========================================

    const name =
        user.name || "User";


    // ========================================
    // SIDEBAR NAME
    // ========================================

    const profileName =
        document.getElementById("profileName");

    if (profileName) {

        profileName.textContent = name;

    }


    // ========================================
    // PROFILE INITIAL
    // ========================================

    const profileInitial =
        document.getElementById("profileInitial");

    if (profileInitial) {

        profileInitial.textContent =
            name.charAt(0).toUpperCase();

    }


    // ========================================
    // DASHBOARD GREETING
    // ========================================

    const greetingName =
        document.getElementById("greetingName");

    if (greetingName) {

        greetingName.textContent =
            name + ".";

    }

});