// =====================================
// MAGUMBA SCHOOL PORTAL
// Main website JavaScript
// =====================================

const API_URL = "https://script.google.com/macros/s/AKfycbw10W3-P9HGHT1GmuYple9IQJoWegbNbQCv5nDEabN5j2MqkIIpk_z2IkErDil2qBxQTg/exec";

let resources = [];
let selectedClass = "All";
let materialsLoaded = false;

// =====================================
// MOBILE NAVIGATION
// =====================================

const menuBtn = document.getElementById("menuBtn");
const navigation = document.getElementById("navigation");

if (menuBtn && navigation) {
    menuBtn.addEventListener("click", function () {
        const isOpen = navigation.classList.toggle("show");

        menuBtn.setAttribute("aria-expanded", String(isOpen));
        menuBtn.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });

    navigation.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            navigation.classList.remove("show");
            menuBtn.setAttribute("aria-expanded", "false");
            menuBtn.setAttribute("aria-label", "Open navigation menu");
        });
    });
}

// =====================================
// CLASS SELECTION
// =====================================

const classButtons = document.querySelectorAll(".class-card");

classButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        classButtons.forEach(function (item) {
            item.classList.remove("selected");
            item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");

        selectedClass = button.dataset.class || "All";
        displayResources();
    });

    button.setAttribute("aria-pressed", "false");
});

// =====================================
// SAFE URL VALIDATION
// =====================================

function getSafeUrl(value) {
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }

    try {
        const url = new URL(value.trim(), window.location.href);

        if (url.protocol !== "https:" && url.protocol !== "http:") {
            return null;
        }

        return url.href;
    } catch (error) {
        return null;
    }
}

// =====================================
// LOAD MATERIALS FROM GOOGLE APPS SCRIPT
// =====================================

function loadMaterials() {
    const callbackName = "magumbaMaterialsCallback";
    const script = document.createElement("script");

    let finished = false;

    function cleanup() {
        if (finished) return;

        finished = true;
        clearTimeout(loadTimeout);
        delete window[callbackName];

        if (script.parentNode) {
            script.parentNode.removeChild(script);
        }
    }

    window[callbackName] = function (data) {
        if (!data || !Array.isArray(data.materials)) {
            showMessage("Materials could not be loaded correctly.");
            cleanup();
            return;
        }

        resources = data.materials.filter(function (item) {
            return item && typeof item === "object";
        });

        materialsLoaded = true;
        displayResources();

        console.log("Materials loaded:", resources.length);
        cleanup();
    };

    script.onerror = function () {
        showMessage(
            "Unable to load materials. Please check your internet connection and try again."
        );
        cleanup();
    };

    const loadTimeout = setTimeout(function () {
        showMessage(
            "Loading materials is taking too long. Please refresh the page and try again."
        );
        cleanup();
    }, 20000);

    script.src = API_URL + "?callback=" + encodeURIComponent(callbackName);

    document.head.appendChild(script);
}

// =====================================
// DISPLAY LEARNING RESOURCES
// =====================================

function displayResources() {
    const resourceList = document.getElementById("resourceList");
    const emptyMessage = document.getElementById("emptyMessage");
    const searchInput = document.getElementById("searchInput");

    if (!resourceList || !emptyMessage || !searchInput) {
        return;
    }

    const searchText = searchInput.value.trim().toLowerCase();

    resourceList.innerHTML = "";

    const filteredResources = resources.filter(function (item) {
        const searchableText = [
            item.title,
            item.subject,
            item.class,
            item.type
        ].map(function (value) {
            return String(value || "");
        }).join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchText);

        const itemClass = String(item.class || "").trim().toLowerCase();

        const matchesClass =
            selectedClass === "All" ||
            itemClass === selectedClass.toLowerCase();

        return matchesSearch && matchesClass;
    });

    filteredResources.forEach(function (item) {
        const card = document.createElement("article");
        card.className = "resource-card";

        const title = document.createElement("h3");
        title.textContent = item.title || "Untitled material";

        const details = document.createElement("p");
        details.textContent =
            "Class: " + (item.class || "Not specified") +
            " | Subject: " + (item.subject || "Not specified") +
            " | Type: " + (item.type || "Learning material");

        card.appendChild(title);
        card.appendChild(details);

        const materialUrl = getSafeUrl(item.url);
        const downloadUrl = getSafeUrl(item.downloadUrl || item.url);

        if (materialUrl) {
            const view = document.createElement("a");
            view.href = materialUrl;
            view.target = "_blank";
            view.rel = "noopener noreferrer";
            view.textContent = "View Material";
            card.appendChild(view);
        }

        if (downloadUrl) {
            const download = document.createElement("a");
            download.href = downloadUrl;
            download.target = "_blank";
            download.rel = "noopener noreferrer";
            download.textContent = "Download";
            card.appendChild(download);
        }

        if (!materialUrl && !downloadUrl) {
            const unavailable = document.createElement("p");
            unavailable.textContent = "Material link unavailable.";
            card.appendChild(unavailable);
        }

        resourceList.appendChild(card);
    });

    emptyMessage.style.display =
        filteredResources.length === 0 ? "block" : "none";

    if (filteredResources.length === 0) {
        if (!materialsLoaded && resources.length === 0) {
            emptyMessage.textContent = "Loading learning materials...";
        } else if (resources.length === 0) {
            emptyMessage.textContent =
                "No learning materials have been uploaded yet.";
        } else {
            emptyMessage.textContent =
                "No matching learning materials found.";
        }
    }
}

// =====================================
// DISPLAY MESSAGES
// =====================================

function showMessage(message) {
    const emptyMessage = document.getElementById("emptyMessage");

    if (emptyMessage) {
        emptyMessage.textContent = message;
        emptyMessage.style.display = "block";
    }
}

// =====================================
// SEARCH
// =====================================

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

if (searchInput) {
    searchInput.addEventListener("input", displayResources);
}

if (searchBtn) {
    searchBtn.addEventListener("click", displayResources);
}

// =====================================
// STUDENT LOGIN
// =====================================

const loginButton = document.getElementById("resultLogin");

if (loginButton) {
    loginButton.addEventListener("click", async function () {
        const email = prompt("Enter your student email:");

        if (!email || !email.trim()) {
            return;
        }

        const password = prompt("Enter your password:");

        if (!password) {
            return;
        }

        if (!window.firebase || !firebase.auth) {
            alert(
                "Login service is currently unavailable. Please try again later."
            );
            return;
        }

        const createAccount = confirm(
            "Are you a new student? Press OK to register. Press Cancel to login."
        );

        try {
            if (createAccount) {
                await firebase.auth().createUserWithEmailAndPassword(
                    email.trim(),
                    password
                );
            } else {
                await firebase.auth().signInWithEmailAndPassword(
                    email.trim(),
                    password
                );
            }

            alert("Welcome to Magumba School Portal!");

        } catch (error) {
            console.error("Firebase authentication error:", error);

            alert(
                "Login error: " +
                (error.message || "Please check your details and try again.")
            );
        }
    });
}

// =====================================
// START PORTAL
// =====================================

displayResources();
loadMaterials();

console.log("Magumba School Portal is running!");



//Time

<script>
const clock = document.getElementById("clock");

function updateClock() {
    if (clock) {
        clock.textContent = new Date().toLocaleTimeString("en-TZ");
    }
}

updateClock();
setInterval(updateClock, 1000);
</script>
