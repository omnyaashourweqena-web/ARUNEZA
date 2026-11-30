document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    // ================= DEMO ACCOUNT SYSTEM =================
    const authOverlay = document.getElementById("authOverlay");
    const authForm = document.getElementById("authForm");
    const authTitle = document.getElementById("authTitle");
    const authDescription = document.getElementById("authDescription");
    const authName = document.getElementById("authName");
    const nameLabel = document.getElementById("nameLabel");
    const authEmail = document.getElementById("authEmail");
    const authPassword = document.getElementById("authPassword");
    const authSubmit = document.getElementById("authSubmit");
    const authMessage = document.getElementById("authMessage");
    const switchAuth = document.getElementById("switchAuth");
    const authSwitchText = document.getElementById("authSwitchText");
    const loginOpen = document.getElementById("loginOpen");
    const logoutBtn = document.getElementById("logoutBtn");
    const userGreeting = document.getElementById("userGreeting");
    const dashboardWelcome = document.getElementById("dashboardWelcome");
    let authMode = "login";

    function getSessionUser() {
        try { return JSON.parse(localStorage.getItem("aurenzaCurrentUser") || "null"); }
        catch (error) { return null; }
    }

    function openAuth(mode) {
        if (!authOverlay) return;
        setAuthMode(mode || "login");
        authOverlay.hidden = false;
        document.body.classList.add("auth-open");
        if (authEmail) authEmail.focus();
    }

    function closeAuth() {
        if (authOverlay) authOverlay.hidden = true;
        document.body.classList.remove("auth-open");
        if (authMessage) authMessage.textContent = "";
    }

    function setAuthMode(mode) {
        authMode = mode;
        const signingUp = mode === "signup";
        authTitle.textContent = signingUp ? "Create Your Account" : "Welcome Back";
        authDescription.textContent = signingUp ? "Join AURENZA and start your learning journey." : "Log in to open your student dashboard.";
        authName.hidden = !signingUp;
        nameLabel.hidden = !signingUp;
        authName.required = signingUp;
        authPassword.autocomplete = signingUp ? "new-password" : "current-password";
        authSubmit.textContent = signingUp ? "Create Account" : "Log In";
        authSwitchText.innerHTML = signingUp ? `Already have an account? <button type="button" id="switchAuth">Log In</button>` : `Don't have an account? <button type="button" id="switchAuth">Sign Up</button>`;
        document.getElementById("switchAuth").addEventListener("click", function () {
            setAuthMode(authMode === "login" ? "signup" : "login");
        });
        authMessage.textContent = "";
    }

    function updateAccountUI() {
        const user = getSessionUser();
        if (loginOpen) loginOpen.hidden = Boolean(user);
        if (logoutBtn) logoutBtn.hidden = !user;
        if (userGreeting) {
            userGreeting.hidden = !user;
            userGreeting.textContent = user ? "Hi, " + user.name : "";
        }
        if (dashboardWelcome) dashboardWelcome.textContent = user ? "Welcome, " + user.name + "!" : "Welcome, Student!";
    }

    if (loginOpen) loginOpen.addEventListener("click", function () { openAuth("login"); });
    if (document.getElementById("authClose")) document.getElementById("authClose").addEventListener("click", closeAuth);
    if (authOverlay) authOverlay.addEventListener("click", function (event) {
        if (event.target === authOverlay) closeAuth();
    });
    if (switchAuth) switchAuth.addEventListener("click", function () { setAuthMode("signup"); });
    if (authForm) authForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const email = authEmail.value.trim().toLowerCase();
        const password = authPassword.value;
        try {
            const accounts = JSON.parse(localStorage.getItem("aurenzaAccounts") || "{}");
            if (authMode === "signup") {
                const name = authName.value.trim();
                if (!name) { authMessage.textContent = "Please enter your name."; return; }
                if (accounts[email]) { authMessage.textContent = "This email already has an account. Please log in."; return; }
                accounts[email] = { name: name, password: password };
                localStorage.setItem("aurenzaAccounts", JSON.stringify(accounts));
                localStorage.setItem("aurenzaCurrentUser", JSON.stringify({ name: name, email: email }));
            } else {
                const account = accounts[email];
                if (!account || account.password !== password) {
                    authMessage.textContent = "Email or password is incorrect. Please try again.";
                    return;
                }
                localStorage.setItem("aurenzaCurrentUser", JSON.stringify({ name: account.name, email: email }));
            }
            authForm.reset();
            closeAuth();
            updateAccountUI();
            showSection("dashboard");
        } catch (error) {
            authMessage.textContent = "Your browser storage is unavailable. Please enable local storage.";
        }
    });
    if (logoutBtn) logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("aurenzaCurrentUser");
        updateAccountUI();
        showSection("home");
    });
    updateAccountUI();

    // ================= NAVIGATION =================
    const navMenu = document.getElementById("navMenu");
    const menuToggle = document.getElementById("menuToggle");
    const sections = Array.from(document.querySelectorAll(".page-section"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    function closeMenu() {
        if (!navMenu || !menuToggle) return;
        navMenu.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
    }

    function showSection(sectionId, updateAddress = true) {
        if (sectionId === "dashboard" && !getSessionUser()) {
            openAuth("login");
            return;
        }
        const target = document.getElementById(sectionId);

        if (!target || !target.classList.contains("page-section")) {
            return;
        }

        sections.forEach(section => {
            section.classList.toggle("active", section === target);
        });

        navLinks.forEach(link => {
            const isActive = link.getAttribute("href") === "#" + sectionId;
            link.classList.toggle("active", isActive);
            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        closeMenu();

        if (updateAddress && window.location.hash !== "#" + sectionId) {
            history.pushState({ section: sectionId }, "", "#" + sectionId);
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Handle all internal links that point to page sections.
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", function (event) {
            const sectionId = this.getAttribute("href").slice(1);
            const target = document.getElementById(sectionId);

            if (target && target.classList.contains("page-section")) {
                event.preventDefault();
                showSection(sectionId);
            }
        });
    });

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", function () {
            const isOpen = navMenu.classList.toggle("show");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // Browser back/forward navigation.
    window.addEventListener("popstate", function () {
        const sectionId = window.location.hash.slice(1) || "home";
        showSection(sectionId, false);
    });

    const firstSection = window.location.hash.slice(1);
    showSection(
        sections.some(section => section.id === firstSection) ? firstSection : "home",
        false
    );

    // ================= FIELD SEARCH =================
    const fieldSearch = document.getElementById("fieldSearch");
    const fieldsGrid = document.getElementById("fieldsGrid");

    if (fieldSearch && fieldsGrid) {
        const fieldCards = Array.from(fieldsGrid.querySelectorAll(".field-card"));
        let noResults = fieldsGrid.querySelector(".no-results");

        fieldSearch.addEventListener("input", function () {
            const query = fieldSearch.value.trim().toLocaleLowerCase();
            let visibleCount = 0;

            fieldCards.forEach(card => {
                const matches = card.textContent.toLocaleLowerCase().includes(query);
                card.hidden = !matches;
                if (matches) visibleCount++;
            });

            if (visibleCount === 0) {
                if (!noResults) {
                    noResults = document.createElement("p");
                    noResults.className = "no-results";
                    noResults.textContent = "No fields found. Try another search.";
                    noResults.setAttribute("role", "status");
                    fieldsGrid.appendChild(noResults);
                }
            } else if (noResults) {
                noResults.remove();
                noResults = null;
            }
        });
    }

    // ================= CONTACT FORM =================
    const contactForm = document.getElementById("contactForm");
    const formMessage = document.getElementById("formMessage");

    if (contactForm && formMessage) {
        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            const nameInput = document.getElementById("contactName");
            const name = nameInput ? nameInput.value.trim() : "";

            formMessage.textContent =
                "Thank you, " + name + "! Your message has been checked successfully.";
            contactForm.reset();
        });

        contactForm.addEventListener("input", function () {
            formMessage.textContent = "";
        });
    }
});
