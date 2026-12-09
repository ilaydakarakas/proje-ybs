const plannerBrands = [
  {
    name: "Youna",
    tape: "tape-youna.png",
    font: "Aprila",
    bullets: [
      "Available in 6 colors: yellow, pink, blue, navy, brown, burgundy",
      "Paper: 110 gsm ivory",
      "Available in A5 and pocket size",
      "Comes with stickers and a notepad"
    ],
    folder: "youna",
    tapeRotation: "-4deg",
    photos: [
      {
        file: "youna5.jpg",
        width: 967,
        height: 1072,
        alt: "Youna 2027 planner red cover and available colors"
      },
      {
        file: "youna4.jpg",
        width: 628,
        height: 1252,
        alt: "Youna planner weekly and monthly page layouts"
      },
      {
        file: "youna1.jpg",
        width: 850,
        height: 1276,
        alt: "Youna planner covers in several colors"
      },
      {
        file: "youna2.jpg",
        width: 882,
        height: 1221,
        alt: "Youna planner weekly layout"
      },
      {
        file: "youna3.jpg",
        width: 895,
        height: 1253,
        alt: "Youna planner monthly overview and daily pages"
      }
    ]
  },
  {
    name: "Core",
    tape: "tape-core.png",
    font: "Aprila",
    bullets: [
      "The main color is black",
      "Comes with 8 paper cover sleeves",
      "Paper: 110 gsm ivory",
      "Available in A5 and B6",
      "Comes with a clear cover and a ruler bookmark"
    ],
    folder: "core",
    tapeRotation: "3deg",
    photos: [
      {
        file: "core2.png",
        width: 796,
        height: 1082,
        alt: "Core Agenda 2027 covers in several colors"
      },
      {
        file: "core1.jpg",
        width: 1080,
        height: 711,
        alt: "Core planner A5 and B6 size guide"
      }
    ]
  },
  {
    name: "Prev",
    tape: "tape-prev.png",
    font: "Aprila",
    bullets: [
      "Available in 8 colors, each with its own name and story",
      "Paper: 120 gsm ivory",
      "Available in A5 and A6",
      "Comes with stickers"
    ],
    folder: "prev",
    tapeRotation: "5deg",
    photos: [
      {
        file: "prev3.jpg",
        width: 1075,
        height: 1229,
        alt: "Prev planner collection in multiple cover colors"
      },
      {
        file: "prev1.jpg",
        width: 1080,
        height: 1417,
        alt: "Prev planner monthly overview"
      },
      {
        file: "prev2.jpg",
        width: 1080,
        height: 1406,
        alt: "Prev planner weekly layouts in horizontal and vertical formats"
      }
    ]
  },
  {
    name: "Flow",
    tape: "tape-flow.png",
    font: "Aprila",
    bullets: [
      "Available in 4 colors: red, blue, green, plum",
      "Paper: 110 gsm ivory",
      "Available in A5 only",
      "Comes with stickers and a shaped ruler"
    ],
    folder: "flow",
    tapeRotation: "-2deg",
    photos: [
      {
        file: "flow1.jpg",
        width: 278,
        height: 400,
        alt: "Green Flow 2027 planner cover"
      },
      {
        file: "flow2.webp",
        width: 400,
        height: 289,
        alt: "Flow 2027 planner monthly pages"
      },
      {
        file: "flow3.webp",
        width: 400,
        height: 289,
        alt: "Flow 2027 planner weekly page layout"
      }
    ]
  },
  {
    name: "Biraru",
    tape: "tape-biraru.png",
    font: "Aprila",
    bullets: [
      "Available in 7 colors: burgundy, brown, off-white, pale blue, dusty pink, light green, yellow",
      "Paper: 135 gsm ivory",
      "Available in A5, A6, and mini planner sizes",
      "Comes with stickers"
    ],
    folder: "biraru",
    tapeRotation: "4deg",
    photos: [
      {
        file: "biraru1.jpg",
        displayFile: "biraru1-transparent.png",
        width: 1080,
        height: 1197,
        alt: "Blue Biraru Regular 2027 planner cover"
      },
      {
        file: "biraru3.jpg",
        displayFile: "biraru3-transparent.png",
        width: 1080,
        height: 1271,
        alt: "Biraru planner monthly and weekly page layouts"
      },
      {
        file: "biraru2.jpg",
        displayFile: "biraru2-transparent.png",
        width: 1080,
        height: 1112,
        alt: "Purple Biraru Mini 2027 planner cover"
      },
      {
        file: "biraru4.jpg",
        displayFile: "biraru4-transparent.png",
        width: 1080,
        height: 1311,
        alt: "Biraru planner alternative monthly and weekly layouts"
      }
    ]
  }
];

const plannerLinks = {
  youna: "https://younapaper.com/",
  core: "",
  prev: "https://tr.prev.shop/",
  flow: "",
  biraru: "https://biraru.com/",
  paperora: "https://www.paperora.com/",
  mattNotebook: "https://www.mattnotebook.com/",
  victoriasJournals: "https://victoriasjournals.ca/"
};

function createPlannerLink(label, linkKey) {
  const validUrl = plannerLinks[linkKey]?.trim();
  if (!validUrl || validUrl === "#") {
    return null;
  }

  const link = document.createElement("a");
  link.href = validUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  return link;
}

document.querySelectorAll("[data-planner-link]").forEach((placeholder) => {
  const link = createPlannerLink(placeholder.textContent, placeholder.dataset.plannerLink);
  if (link) placeholder.replaceWith(link);
});

const plannerCards = document.getElementById("plannerCards");
const plannerImageFolder = "../planner%20/";

function createPhoto(photo, className) {
  const figure = document.createElement("figure");
  figure.className = `${className} planner-image`;

  const imageFrame = document.createElement("button");
  imageFrame.type = "button";
  imageFrame.className = "planner-image-frame planner-lightbox-trigger";

  const image = document.createElement("img");
  image.alt = photo.alt;
  image.width = photo.width;
  image.height = photo.height;
  image.src = `${plannerImageFolder}${photo.displayFile || photo.file}`;
  image.dataset.fullSrc = `${plannerImageFolder}${photo.file}`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    figure.classList.add("is-missing");
    imageFrame.disabled = true;
  }, { once: true });

  const fallback = document.createElement("span");
  fallback.className = "planner-image-fallback";
  fallback.textContent = "Görsel yüklenemedi";

  imageFrame.append(image, fallback);
  figure.appendChild(imageFrame);
  return figure;
}

function createBrandCard(brand) {
  const article = document.createElement("article");
  article.className = "planner-card planner-brand-card planner-reveal";
  article.style.setProperty("--tape-rotation", brand.tapeRotation);
  article.setAttribute("aria-labelledby", `brand-${brand.folder}`);

  const tape = document.createElement("img");
  tape.className = "planner-tape";
  tape.src = `../assets/planner/${brand.tape}`;
  tape.alt = "";
  tape.setAttribute("aria-hidden", "true");
  tape.loading = "lazy";
  tape.addEventListener("error", () => tape.remove(), { once: true });

  const heading = document.createElement("h2");
  heading.id = `brand-${brand.folder}`;
  heading.style.fontFamily = `"Planner ${brand.font}", "${brand.font}", Georgia, serif`;
  heading.append(createPlannerLink(brand.name, brand.folder) || document.createTextNode(brand.name));

  const layout = document.createElement("div");
  layout.className = "planner-card-layout";
  if (brand.folder === "flow") {
    layout.classList.add("planner-card-layout-flow");
  }

  const photoGrid = document.createElement("div");
  photoGrid.className = "planner-photo-grid";
  photoGrid.setAttribute("aria-label", `${brand.name} planner photos`);
  if (brand.folder === "prev") {
    photoGrid.classList.add("planner-photo-grid-prev");
  }

  if (brand.folder === "flow") {
    photoGrid.classList.add("planner-photo-grid-flow");
    const [cover, ...pagePhotos] = brand.photos;
    photoGrid.appendChild(createPhoto(cover, "planner-photo"));

    const pageStack = document.createElement("div");
    pageStack.className = "planner-flow-page-stack";
    pagePhotos.forEach((photo) => {
      pageStack.appendChild(createPhoto(photo, "planner-photo"));
    });
    photoGrid.appendChild(pageStack);
  } else {
    brand.photos.forEach((photo) => {
      photoGrid.appendChild(createPhoto(photo, "planner-photo"));
    });
  }

  const details = document.createElement("ul");
  details.className = "planner-details";
  brand.bullets.forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    details.appendChild(item);
  });

  layout.append(photoGrid, details);
  article.append(tape, heading, layout);
  return article;
}

plannerBrands.forEach((brand) => {
  plannerCards.appendChild(createBrandCard(brand));
});

const lightbox = document.getElementById("plannerLightbox");
const lightboxImage = document.getElementById("plannerLightboxImage");
const lightboxClose = document.getElementById("plannerLightboxClose");
const lightboxTriggers = [...document.querySelectorAll(".planner-lightbox-trigger")];
let activeLightboxIndex = -1;

function updateLightboxImage(index) {
  activeLightboxIndex = index;
  const thumbnail = lightboxTriggers[index].querySelector("img");
  lightboxImage.src = thumbnail.dataset.fullSrc;
  lightboxImage.alt = thumbnail.alt;
}

function openLightbox(index) {
  updateLightboxImage(index);
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.removeAttribute("src");
  lightboxImage.alt = "";
  if (activeLightboxIndex >= 0) {
    lightboxTriggers[activeLightboxIndex].focus();
  }
  activeLightboxIndex = -1;
}

function moveLightboxImage(direction) {
  const nextIndex = (activeLightboxIndex + direction + lightboxTriggers.length) % lightboxTriggers.length;
  updateLightboxImage(nextIndex);
}

lightboxTriggers.forEach((trigger, index) => {
  trigger.addEventListener("click", () => openLightbox(index));
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.querySelector("[data-lightbox-backdrop]").addEventListener("click", closeLightbox);
lightbox.querySelector("[data-lightbox-previous]").addEventListener("click", () => moveLightboxImage(-1));
lightbox.querySelector("[data-lightbox-next]").addEventListener("click", () => moveLightboxImage(1));

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;

  if (event.key === "Escape") {
    closeLightbox();
  } else if (event.key === "ArrowLeft") {
    moveLightboxImage(-1);
  } else if (event.key === "ArrowRight") {
    moveLightboxImage(1);
  }
});

const revealCards = document.querySelectorAll(".planner-reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  revealCards.forEach((card) => revealObserver.observe(card));
} else {
  revealCards.forEach((card) => card.classList.add("is-visible"));
}
