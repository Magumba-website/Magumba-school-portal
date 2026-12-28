
// MAGUMBA SCHOOL PORTAL

const API_URL = "https://script.google.com/macros/s/AKfycbw10W3-P9HGHT1GmuYple9IQJoWegbNbQCv5nDEabN5j2MqkIIpk_z2IkErDil2qBxQTg/exec";

let resources = [];
let selectedClass = "All";

// Mobile navigation
const menuBtn = document.getElementById("menuBtn");
const navigation = document.getElementById("navigation");

if (menuBtn && navigation) {
  menuBtn.addEventListener("click", function () {
    const isOpen = navigation.classList.toggle("show");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navigation.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navigation.classList.remove("show");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// Class selection
const classButtons = document.querySelectorAll(".class-card");

classButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    classButtons.forEach(function (item) {
      item.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedClass = button.dataset.class || "All";
    displayResources();
  });
});

// Load materials from Google Apps Script
function loadMaterials() {
  const callbackName = "magumbaMaterialsCallback";
  const script = document.createElement("script");

  window[callbackName] = function (data) {
    if (!data || !Array.isArray(data.materials)) {
      showMessage("Materials could not be loaded correctly.");
      cleanup();
      return;
    }

    resources = data.materials;
    displayResources();

    console.log("Materials loaded:", resources.length);
    cleanup();
  };

  function cleanup() {
    delete window[callbackName];
    script.remove();
  }

  script.src = API_URL + "?callback=" + callbackName;

  script.onerror = function () {
    showMessage("Unable to load materials. Please check your internet connection.");
    cleanup();
  };

  document.head.appendChild(script);
}

// Display learning resources
function displayResources() {
  const resourceList = document.getElementById("resourceList");
  const emptyMessage = document.getElementById("emptyMessage");
  const searchInput = document.getElementById("searchInput");

  if (!resourceList || !emptyMessage || !searchInput) return;

  const searchText = searchInput.value.trim().toLowerCase();

  resourceList.innerHTML = "";

  const filteredResources = resources.filter(function (item) {
    const searchableText = [
      item.title,
      item.subject,
      item.class,
      item.type
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(searchText);

    const itemClass = String(item.class || "").toLowerCase();

    const matchesClass =
      selectedClass === "All" ||
      itemClass === selectedClass.toLowerCase();

    return matchesSearch && matchesClass;
  });

  filteredResources.forEach(function (item) {
    const card = document.createElement("div");
    card.className = "resource-card";

    const title = document.createElement("h3");
    title.textContent = item.title || "Untitled material";

    const details = document.createElement("p");
    details.textContent =
      "Class: " + (item.class || "Not specified") +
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

      if (materialUrl) {
        card.appendChild(document.createTextNode(" "));
      }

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
    emptyMessage.textContent = resources.length === 0
      ? "No learning materials available at the moment."
      : "No matching learning materials found.";
  }
}

// Validate material links
function getSafeUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(value, window.location.href);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.href;
  } catch (error) {
    return null;
  }
}

// Display messages
function showMessage(message) {
  const emptyMessage = document.getElementById("emptyMessage");

  if (emptyMessage) {
    emptyMessage.textContent = message;
    emptyMessage.style.display = "block";
  }
}

// Search
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

if (searchInput) {
  searchInput.addEventListener("input", displayResources);
}

if (searchBtn) {
  searchBtn.addEventListener("click", displayResources);
}

// Student login
const loginButton = document.getElementById("resultLogin");

if (loginButton) {
  loginButton.addEventListener("click", async function () {
    const email = prompt("Enter your student email:");
    if (!email || !email.trim()) return;

    const password = prompt("Enter your password:");
    if (!password) return;

    if (!window.firebase || !firebase.auth) {
      alert("Login service is currently unavailable. Please try again later.");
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
      alert("Login error: " + error.message);
    }
  });
}

// Start portal
displayResources();
loadMaterials();

console.log("Magumba School Portal is running!");
