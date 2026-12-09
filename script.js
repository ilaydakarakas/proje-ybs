const notebooksData = {
  defter1: [
    "defter1/defter1 sayfa1-2.jpg",
    "defter1/defter1 sayfa3-4.jpg",
    "defter1/defter1 sayfa5-6.jpg",
    "defter1/defter1 sayfa7-8.jpg",
    "defter1/defter1 sayfa9-10.jpg",
    "defter1/defter1 sayfa11-12.jpg",
    "defter1/defter1 sayfa13-14.jpg",
    "defter1/defter1 sayfa15-16.jpg"
  ],
  defter2: [
    "defter2/defter2 sayfa1-2.jpg",
    "defter2/defter2 sayfa3-4.jpg",
    "defter2/defter2 sayfa5-6.jpg",
    "defter2/defter2 sayfa7-8.jpg",
    "defter2/defter2 sayfa9-10.jpg",
    "defter2/defter2 sayfa11-12.jpg",
    "defter2/defter2 sayfa13-14.jpg",
    "defter2/defter2 sayfa15-16.jpg"
  ]
};

const flipbookModal = document.getElementById("flipbookModal");
const flipbookStage = document.getElementById("flipbookStage");
let pageFlipInstance = null;

function loadNotebookImage(imagePath) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Görsel yüklenemedi: ${imagePath}`));
    image.src = imagePath;
  });
}

function fitBookToViewport(aspectRatio) {
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const maxWidth = window.innerWidth * (isMobile ? 0.92 : 0.82);
  const maxHeight = window.innerHeight * (isMobile ? 0.72 : 0.76);
  let bookWidth = maxWidth;
  let bookHeight = bookWidth / aspectRatio;

  if (bookHeight > maxHeight) {
    bookHeight = maxHeight;
    bookWidth = bookHeight * aspectRatio;
  }

  return {
    width: Math.floor(bookWidth),
    height: Math.floor(bookHeight)
  };
}

async function openNotebook(notebookId) {
  const images = notebooksData[notebookId];
  if (!images || images.length === 0) {
    throw new Error(`Defter bulunamadı: ${notebookId}`);
  }

  if (pageFlipInstance) {
    pageFlipInstance.destroy();
    pageFlipInstance = null;
  }
  flipbookStage.innerHTML = '<div id="flipbookContainer"></div>';

  const spreadImages = await Promise.all(images.map(loadNotebookImage));
  const maxWidth = Math.max(...spreadImages.map((page) => page.naturalWidth));
  const maxHeight = Math.max(...spreadImages.map((page) => page.naturalHeight));
  const aspectRatio = maxWidth / maxHeight;
  const bookSize = fitBookToViewport(aspectRatio);
  const container = document.getElementById("flipbookContainer");
  const pages = images.flatMap((imagePath) => {
    return ["page-left", "page-right"].map((pageClass) => {
      const page = document.createElement("div");
      page.className = `page ${pageClass}`;

      const image = document.createElement("img");
      image.src = imagePath;
      image.alt = "";
      page.appendChild(image);

      return page;
    });
  });
  pages.forEach((page) => container.appendChild(page));

  flipbookStage.style.width = `${bookSize.width}px`;
  flipbookStage.style.height = `${bookSize.height}px`;
  container.style.width = `${bookSize.width}px`;
  container.style.height = `${bookSize.height}px`;

  flipbookModal.classList.add("is-open");
  flipbookModal.setAttribute("aria-hidden", "false");

  if (!window.St || !window.St.PageFlip) {
    throw new Error("StPageFlip kütüphanesi yüklenemedi.");
  }

  pageFlipInstance = new window.St.PageFlip(container, {
    width: bookSize.width / 2,
    height: bookSize.height,
    size: "fixed",
    minWidth: bookSize.width / 2,
    maxWidth: bookSize.width / 2,
    minHeight: bookSize.height,
    maxHeight: bookSize.height,
    usePortrait: false,
    showCover: false,
    flippingTime: 700,
    drawShadow: true,
    maxShadowOpacity: 0.4,
    mobileScrollSupport: false
  });
  pageFlipInstance.loadFromHTML(pages);
}

function closeNotebook() {
  if (pageFlipInstance) {
    pageFlipInstance.destroy();
    pageFlipInstance = null;
  }
  flipbookModal.classList.remove("is-open");
  flipbookModal.setAttribute("aria-hidden", "true");
  flipbookStage.innerHTML = '<div id="flipbookContainer"></div>';
}

document.querySelectorAll(".notebook-preview, .notebook-explore-label").forEach((preview) => {
  preview.addEventListener("click", () => {
    openNotebook(preview.dataset.notebook).catch((error) => {
      console.error(error);
      closeNotebook();
      window.alert(error.message);
    });
  });
});

document.querySelectorAll("[data-close-flipbook]").forEach((button) => {
  button.addEventListener("click", closeNotebook);
});

document.getElementById("flipbookPrev").addEventListener("click", () => {
  if (pageFlipInstance) pageFlipInstance.flipPrev("bottom");
});

document.getElementById("flipbookNext").addEventListener("click", () => {
  if (pageFlipInstance) pageFlipInstance.flipNext("bottom");
});

const journalHistoryCard = document.querySelector(".journal-history-card");
if (journalHistoryCard) {
  const historySections = [...journalHistoryCard.querySelectorAll(".history-section")];
  const moreSections = historySections.slice(2);
  const readMoreButton = journalHistoryCard.querySelector(".journal-history-read-more");
  const readMoreLabel = journalHistoryCard.querySelector(".journal-history-read-more-label");

  moreSections.forEach((section) => {
    section.hidden = true;
  });

  readMoreButton.addEventListener("click", () => {
    const isExpanded = readMoreButton.getAttribute("aria-expanded") === "true";
    moreSections.forEach((section) => {
      section.hidden = isExpanded;
    });
    readMoreButton.setAttribute("aria-expanded", String(!isExpanded));
    readMoreLabel.textContent = isExpanded ? "Read More" : "Show Less";
  });
}

document.addEventListener("keydown", (event) => {
  if (!flipbookModal.classList.contains("is-open")) return;

  if (event.key === "Escape") {
    closeNotebook();
  } else if (event.key === "ArrowLeft" && pageFlipInstance) {
    pageFlipInstance.flipPrev("bottom");
  } else if (event.key === "ArrowRight" && pageFlipInstance) {
    pageFlipInstance.flipNext("bottom");
  }
});

const stage = document.querySelector(".stage");
const stageWrap = document.querySelector(".stage-wrap");
const designWidth = 1440;

function scaleStage() {
  if (!stage || !stageWrap) return;

  const viewportWidth = document.documentElement.clientWidth;
  const scale = viewportWidth < 860
    ? 1
    : Math.min(1, viewportWidth / designWidth);
  const stageHeight = stage.offsetHeight;

  stage.style.transform = scale === 1 ? "none" : `scale(${scale})`;
  stageWrap.style.height = viewportWidth < 860
    ? `${stageHeight}px`
    : `${stageHeight * scale}px`;
}

window.addEventListener("load", scaleStage);
window.addEventListener("resize", scaleStage);
window.addEventListener("orientationchange", scaleStage);
scaleStage();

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

    const headings = [...document.querySelectorAll(".journal-board h1, .journal-board h2, .journal-board h3")]
      .map((heading) => ({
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