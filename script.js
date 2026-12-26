
// MAGUMBA SCHOOL PORTAL

const API_URL = "https://script.google.com/macros/s/AKfycbw10W3-P9HGHT1GmuYple9IQJoWegbNbQCv5nDEabN5j2MqkIIpk_z2IkErDil2qBxQTg/exec";

let resources = [];
let selectedClass = "All";

// Mobile navigation
const menuBtn = document.getElementById("menuBtn");
const navigation = document.getElementById("navigation");

if (menuBtn && navigation) {
  menuBtn.addEventListener("click", function () {
    navigation.classList.toggle("show");
  });
}

document.querySelectorAll(".navigation a").forEach(function(link) {
  link.addEventListener("click", function() {
    if (navigation) navigation.classList.remove("show");
  });
});

// Class selection
const classButtons = document.querySelectorAll(".class-card");

classButtons.forEach(function(button) {
  button.addEventListener("click", function() {
    classButtons.forEach(function(item) {
      item.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedClass = button.dataset.class;
    displayResources();
  });
});

// Load materials automatically from Google Drive API
function loadMaterials() {
  const callbackName = "magumbaMaterialsCallback";
  const script = document.createElement("script");

  window[callbackName] = function(data) {
    resources = data.materials || [];
    displayResources();

    console.log("Materials loaded:", resources.length);

    delete window[callbackName];
    script.remove();
  };

  script.src = API_URL + "?callback=" + callbackName;

  script.onerror = function() {
    showMessage("Unable to load materials. Please try again.");
    delete window[callbackName];
    script.remove();
  };

  document.head.appendChild(script);
}

// Display resources
function displayResources() {
  const resourceList = document.getElementById("resourceList");
  const emptyMessage = document.getElementById("emptyMessage");
  const searchInput = document.getElementById("searchInput");

  if (!resourceList || !emptyMessage || !searchInput) return;

  const searchText = searchInput.value.trim().toLowerCase();

  resourceList.innerHTML = "";

  const filteredResources = resources.filter(function(item) {
    const searchableText = [
      item.title,
      item.subject,
      item.class,
      item.type
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(searchText);

    const matchesClass =
      selectedClass === "All" ||
      item.class.toLowerCase() === selectedClass.toLowerCase();

    return matchesSearch && matchesClass;
  });

  filteredResources.forEach(function(item) {
    const card = document.createElement("div");
    card.className = "resource-card";

    const title = document.createElement("h3");
    title.textContent = item.title || "Untitled material";

    const details = document.createElement("p");
    details.textContent =
      "Class: " + item.class +
      " | Type: " + (item.type || "Learning material");

    const view = document.createElement("a");
    view.href = item.url;
    view.target = "_blank";
    view.rel = "noopener";
    view.textContent = "View Material";

    const download = document.createElement("a");
    download.href = item.downloadUrl || item.url;
    download.target = "_blank";
    download.rel = "noopener";
    download.textContent = "Download";

    card.appendChild(title);
    card.appendChild(details);
    card.appendChild(view);
    card.appendChild(document.createTextNode(" "));
    card.appendChild(download);

    resourceList.appendChild(card);
  });

  emptyMessage.style.display =
    filteredResources.length === 0 ? "block" : "none";

  if (filteredResources.length === 0) {
    emptyMessage.textContent = resources.length === 0
      ? "Loading materials or no materials available."
      : "No matching learning materials found.";
  }
}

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
  loginButton.addEventListener("click", async function() {
    const email = prompt("Enter your student email:");
    if (!email) return;

    const password = prompt("Enter your password:");
    if (!password) return;

    const createAccount = confirm(
      "Are you a new student? Press OK to register. Press Cancel to login."
    );

    try {
      if (createAccount) {
        await firebase.auth().createUserWithEmailAndPassword(
          email.trim(), password
        );
      } else {
        await firebase.auth().signInWithEmailAndPassword(
          email.trim(), password
        );
      }

      alert("Welcome to Magumba School Portal!");
    } catch (error) {
      alert("Login error: " + error.message);
    }
  });
}

// Start
loadMaterials();
console.log("Magumba School Portal is running!");
