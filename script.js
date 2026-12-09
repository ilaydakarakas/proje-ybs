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

document.querySelectorAll(".notebook-preview").forEach((preview) => {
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
  function closeSiteNavigation() {
    siteNavbar.classList.remove("is-open");
    siteNavToggle.setAttribute("aria-expanded", "false");
    siteNavToggle.setAttribute("aria-label", "Open menu");
  }

  siteNavToggle.addEventListener("click", () => {
    const isExpanded = siteNavToggle.getAttribute("aria-expanded") === "true";
    siteNavbar.classList.toggle("is-open", !isExpanded);
    siteNavToggle.setAttribute("aria-expanded", String(!isExpanded));
    siteNavToggle.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
  });

  siteNavbar.querySelectorAll(".site-navigation a").forEach((link) => {
    link.addEventListener("click", closeSiteNavigation);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNavbar.classList.contains("is-open")) {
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