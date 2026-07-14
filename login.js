const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const errorMessage = document.getElementById("error-message");

    errorMessage.textContent = "";

    const submitButton = loginForm.querySelector("button[type=submit]");
    submitButton.disabled = true;
    submitButton.textContent = "Signing in…";

    fetch("users.json", { cache: "no-store" })
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Unable to load user data.");
            }
            return response.json();
        })
        .then(function (users) {
            const validUser = users.find(function (user) {
                return user.username === username &&
                    user.password === password;
            });

            if (!validUser) {
                errorMessage.textContent = "Invalid username or password.";
                return;
            }

            sessionStorage.setItem("weatherDashboardUser", validUser.username);
            window.location.href = "dashboard.html";
        })
        .catch(function (error) {
            console.error(error);
            errorMessage.textContent = "Unable to sign in. Please try again.";
        })
        .finally(function () {
            submitButton.disabled = false;
            submitButton.textContent = "Sign in";
        });

});
