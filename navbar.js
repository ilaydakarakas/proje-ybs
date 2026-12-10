const siteNavbar = document.querySelector(".site-navbar");
const siteNavToggle = document.querySelector(".site-nav-toggle");

if (siteNavbar && siteNavToggle) {
  const aboutMenuItem = siteNavbar.querySelector(".about-menu-item");
  const aboutMenuButton = siteNavbar.querySelector(".about-menu-button");
  const search = siteNavbar.querySelector(".site-search");
  const searchToggle = siteNavbar.querySelector(".site-search-toggle");
  const searchPanel = siteNavbar.querySelector(".site-search-panel");
  const searchInput = siteNavbar.querySelector("#siteSearchInput");
  const searchResults = siteNavbar.querySelector(".site-search-results");
  const saveBookmarkButton = siteNavbar.querySelector(".save-bookmark-button");
  const bookmarkStorageKey = "journaling-home-bookmarked";

  function closeSiteNavigation() {
    siteNavbar.classList.remove("is-open");
    siteNavToggle.setAttribute("aria-expanded", "false");
    siteNavToggle.setAttribute("aria-label", "Open menu");
  }

  function closeAbout() {
    aboutMenuItem.classList.remove("is-open");
    aboutMenuButton.setAttribute("aria-expanded", "false");
  }

  function closeSearch() {
    searchPanel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
  }

  function updateSearchResults() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    searchResults.replaceChildren();

    if (!query) return;

    const headings = [...document.querySelectorAll(
      ".journal-board h1, .journal-board h2, .journal-board h3, .journal-types-banner h1, .journal-type-content h2, .planner-title-frame h1, .planner-card h2, .junk-journal-page h1, .junk-section h2, .junk-section h3, .writing-ideas-page h1, .topic-picker__option"
    )].map((heading) => ({
      label: heading.textContent.replace(/[★♥]/g, "").trim(),
      element: heading
    }));
    const pageLinks = [...document.querySelectorAll(".topic-list a[href^='pages/']")]
      .map((link) => ({
        label: link.textContent.trim(),
        href: link.getAttribute("href")
      }));
    const matches = [...headings, ...pageLinks]
      .filter((item) => item.label.toLocaleLowerCase().includes(query))
      .slice(0, 8);

    matches.forEach((match) => {
      const item = document.createElement("li");
      if (match.element) {
        const result = document.createElement("button");
        result.type = "button";
        result.textContent = match.label;
        result.addEventListener("click", () => {
          match.element.scrollIntoView({ behavior: "smooth", block: "center" });
          closeSearch();
          closeSiteNavigation();
        });
        item.appendChild(result);
      } else {
        const result = document.createElement("a");
        result.href = match.href;
        result.textContent = match.label;
        item.appendChild(result);
      }
      searchResults.appendChild(item);
    });

    if (matches.length === 0) {
      const emptyMessage = document.createElement("li");
      emptyMessage.textContent = "No results found.";
      searchResults.appendChild(emptyMessage);
    }
  }

  function setBookmarkSaved(isSaved) {
    saveBookmarkButton.classList.toggle("is-saved", isSaved);
    saveBookmarkButton.setAttribute("aria-pressed", String(isSaved));
    saveBookmarkButton.setAttribute("aria-label", isSaved ? "Remove saved bookmark" : "Save");
    localStorage.setItem(bookmarkStorageKey, String(isSaved));
  }

  siteNavToggle.addEventListener("click", () => {
    const isExpanded = siteNavToggle.getAttribute("aria-expanded") === "true";
    siteNavbar.classList.toggle("is-open", !isExpanded);
    siteNavToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNavToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
  });

  aboutMenuButton.addEventListener("click", () => {
    if (!window.matchMedia("(hover: none)").matches) return;

    const isExpanded = aboutMenuButton.getAttribute("aria-expanded") === "true";
    aboutMenuItem.classList.toggle("is-open", !isExpanded);
    aboutMenuButton.setAttribute("aria-expanded", String(!isExpanded));
  });

  searchToggle.addEventListener("click", () => {
    const isExpanded = searchToggle.getAttribute("aria-expanded") === "true";
    if (isExpanded) {
      closeSearch();
      return;
    }

    closeAbout();
    searchPanel.hidden = false;
    searchToggle.setAttribute("aria-expanded", "true");
    searchInput.focus();
  });

  searchInput.addEventListener("input", updateSearchResults);

  saveBookmarkButton.addEventListener("click", () => {
    const isSaved = saveBookmarkButton.getAttribute("aria-pressed") === "true";
    setBookmarkSaved(!isSaved);
  });
  setBookmarkSaved(localStorage.getItem(bookmarkStorageKey) === "true");

  siteNavbar.querySelectorAll(".site-navigation a").forEach((link) => {
    link.addEventListener("click", () => {
      closeSiteNavigation();
      closeSearch();
    });
  });

  document.addEventListener("click", (event) => {
    if (!aboutMenuItem.contains(event.target)) closeAbout();
    if (!search.contains(event.target)) closeSearch();
    if (!siteNavbar.contains(event.target)) closeSiteNavigation();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const searchWasOpen = !searchPanel.hidden;
      closeAbout();
      closeSearch();
      if (searchWasOpen) searchToggle.focus();
      if (!siteNavbar.classList.contains("is-open")) return;
      closeSiteNavigation();
      siteNavToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (!window.matchMedia("(max-width: 640px)").matches) {
      closeSiteNavigation();
    }
  });
}
