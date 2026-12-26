// Magumba School Learning Portal - class and material search
// Materials are loaded from materials.json. Keep this file beside index.html.

(function () {
  "use strict";

  // Mobile navigation (keeps the existing website menu working).
  const menuBtn = document.getElementById("menuBtn");
  const navigation = document.getElementById("navigation");
  if (menuBtn && navigation) {
    menuBtn.addEventListener("click", function () {
      navigation.classList.toggle("show");
    });
    document.querySelectorAll(".navigation a").forEach(function (link) {
      link.addEventListener("click", function () {
        navigation.classList.remove("show");
      });
    });
  }

  const classButtons = Array.from(document.querySelectorAll(".class-card"));
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const resourceList = document.getElementById("resourceList");
  const emptyMessage = document.getElementById("emptyMessage");

  let selectedClass = "";
  let resources = [];

  function normalise(value) {
    return String(value || "").toLocaleLowerCase().trim();
  }

  function getDriveFileId(url) {
    const value = String(url || "");
    const patterns = [
      /\/file\/d\/([a-zA-Z0-9_-]+)/,
      /[?&]id=([a-zA-Z0-9_-]+)/
    ];
    for (const pattern of patterns) {
      const match = value.match(pattern);
      if (match) return match[1];
    }
    return "";
  }

  function makeDriveLinks(url) {
    const id = getDriveFileId(url);
    if (!id) return { view: url, download: url };
    return {
      view: "https://drive.google.com/file/d/" + id + "/view",
      download: "https://drive.google.com/uc?export=download&id=" + id
    };
  }

  function showMessage(message) {
    if (!emptyMessage) return;
    emptyMessage.textContent = message;
    emptyMessage.style.display = "block";
  }

  function addText(parent, tag, value, className) {
    const element = document.createElement(tag);
    element.textContent = value || "";
    if (className) element.className = className;
    parent.appendChild(element);
    return element;
  }

  function createResourceCard(item) {
    const card = document.createElement("article");
    card.className = "resource-card";

    const heading = addText(card, "h3", item.title || item.subject || "Learning material");
    heading.className = "resource-title";

    const details = addText(
      card,
      "p",
      [item.subject, item.class, item.type, item.syllabus].filter(Boolean).join(" • "),
      "resource-details"
    );

    const topicText = Array.isArray(item.topics) ? item.topics.join(", ") : (item.topics || "");
    if (topicText) addText(card, "p", "Related topics: " + topicText, "resource-topics");

    const links = makeDriveLinks(item.url);
    const actions = document.createElement("div");
    actions.className = "resource-actions";

    const view = document.createElement("a");
    view.href = links.view;
    view.target = "_blank";
    view.rel = "noopener noreferrer";
    view.textContent = "View material";
    view.className = "resource-view";
    actions.appendChild(view);

    const download = document.createElement("a");
    download.href = links.download;
    download.target = "_blank";
    download.rel = "noopener noreferrer";
    download.textContent = "Download";
    download.className = "resource-download";
    actions.appendChild(download);

    card.appendChild(actions);
    return card;
  }

  function displayResources() {
    if (!resourceList) return;
    resourceList.replaceChildren();

    if (!selectedClass) {
      showMessage("Please select your class first, then search for a subject or topic.");
      return;
    }

    const query = normalise(searchInput ? searchInput.value : "");
    const matching = resources.filter(function (item) {
      if (normalise(item.class) !== normalise(selectedClass)) return false;
      const searchable = [
        item.title, item.subject, item.topic, item.type, item.syllabus,
        ...(Array.isArray(item.topics) ? item.topics : [item.topics || ""])
      ].join(" ");
      return !query || normalise(searchable).includes(query);
    });

    if (matching.length === 0) {
      showMessage(query
        ? "No materials found for \"" + query + "\" in " + selectedClass + ". Try another subject or topic."
        : "No materials have been added for " + selectedClass + " yet.");
      return;
    }

    if (emptyMessage) emptyMessage.style.display = "none";
    matching.forEach(function (item) {
      resourceList.appendChild(createResourceCard(item));
    });
  }

  classButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      classButtons.forEach(function (other) {
        other.classList.remove("selected");
        other.setAttribute("aria-pressed", "false");
      });
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
      selectedClass = button.dataset.class || button.textContent.trim();
      if (searchInput) searchInput.value = "";
      displayResources();
      const materialsSection = document.getElementById("materials");
      if (materialsSection) materialsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  if (searchBtn) {
    searchBtn.addEventListener("click", displayResources);
  }
  if (searchInput) {
    searchInput.addEventListener("input", displayResources);
    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") displayResources();
    });
  }

  // Load the public materials catalogue hosted alongside the website.
  fetch("materials.json")
    .then(function (response) {
      if (!response.ok) throw new Error("Could not load materials.json (" + response.status + ")");
      return response.json();
    })
    .then(function (data) {
      resources = Array.isArray(data) ? data : [];
      if (selectedClass) displayResources();
      else showMessage("Select Form 1–6 above to browse available learning materials.");
    })
    .catch(function (error) {
      console.error(error);
      showMessage("The materials catalogue could not be loaded. Please check that materials.json is uploaded beside index.html.");
    });

  // Existing Firebase student login behaviour.
  const loginButton = document.getElementById("resultLogin");
  if (loginButton) {
    loginButton.addEventListener("click", async function () {
      const email = prompt("Enter your student email:");
      if (!email) return;
      const password = prompt("Enter your password:");
      if (!password) return;
      const createAccount = confirm(
        "Are you a new student? Press OK to register. Press Cancel to login."
      );
      try {
        if (!window.firebase || !firebase.auth) {
          throw new Error("Student login service is not available right now.");
        }
        if (createAccount) {
          await firebase.auth().createUserWithEmailAndPassword(email.trim(), password);
        } else {
          await firebase.auth().signInWithEmailAndPassword(email.trim(), password);
        }
        alert("Welcome to Magumba School Portal!");
      } catch (error) {
        alert("Login error: " + error.message);
      }
    });
  }

  console.log("Magumba School material search is ready.");
})();
