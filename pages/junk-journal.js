const lightbox = document.getElementById("junkLightbox");
const lightboxImage = document.getElementById("junkLightboxImage");
const lightboxTriggers = [...document.querySelectorAll(".junk-image-trigger")];
const lightboxClose = lightbox.querySelector("[data-lightbox-close]");
let activeImageIndex = -1;

function showLightboxImage(index) {
  activeImageIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
  const trigger = lightboxTriggers[activeImageIndex];
  const image = trigger.querySelector("img");
  lightboxImage.src = trigger.dataset.fullSrc || image.src;
  lightboxImage.alt = image.alt;
}

function openLightbox(index) {
  showLightboxImage(index);
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.removeAttribute("src");
  lightboxImage.alt = "";

  if (activeImageIndex >= 0) {
    lightboxTriggers[activeImageIndex].focus();
  }

  activeImageIndex = -1;
}

function moveLightboxImage(direction) {
  showLightboxImage(activeImageIndex + direction);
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
