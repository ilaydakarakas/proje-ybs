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

const suppliesBoard = document.querySelector(".supplies-board");

if (suppliesBoard) {
  const supplyItems = [...suppliesBoard.querySelectorAll(".supplies-item")];
  const supplyTags = [...suppliesBoard.querySelectorAll(".supplies-tag")];
  const calibrationPanel = suppliesBoard.querySelector(".supplies-calibration-panel");
  const calibrationOutput = suppliesBoard.querySelector("[data-calibration-output]");
  const calibrationStatus = suppliesBoard.querySelector("[data-calibration-status]");
  const calibrationEnabled = window.location.search === "?calibrate";
  let activeSupply = null;
  let dragState = null;
  let suppressClick = false;

  function setActiveSupply(key) {
    activeSupply = key;
    suppliesBoard.classList.toggle("has-active-item", activeSupply !== null);

    for (const item of supplyItems) {
      const active = item.dataset.supplyItem === activeSupply;
      item.classList.toggle("is-active", active);

      if (item.dataset.supplyItem !== "tray") {
        item.setAttribute("aria-pressed", String(active));
      }
    }

    for (const tag of supplyTags) {
      tag.setAttribute("aria-pressed", String(tag.dataset.supplyTag === activeSupply));
    }
  }

  function toggleActiveSupply(key) {
    if (key === "tray") return;
    setActiveSupply(activeSupply === key ? null : key);
  }

  function itemFor(key) {
    return suppliesBoard.querySelector(`[data-supply-item="${key}"]`);
  }

  for (const tag of supplyTags) {
    const item = itemFor(tag.dataset.supplyTag);

    tag.addEventListener("pointerenter", () => item.classList.add("is-tag-hovered"));
    tag.addEventListener("pointerleave", () => item.classList.remove("is-tag-hovered"));
    tag.addEventListener("focus", () => item.classList.add("is-tag-hovered"));
    tag.addEventListener("blur", () => item.classList.remove("is-tag-hovered"));
  }

  suppliesBoard.addEventListener("click", (event) => {
    if (suppressClick) {
      suppressClick = false;
      event.preventDefault();
      return;
    }

    const tag = event.target.closest("[data-supply-tag]");
    if (tag) {
      toggleActiveSupply(tag.dataset.supplyTag);
      return;
    }

    const item = event.target.closest("[data-supply-item]");
    if (item) {
      toggleActiveSupply(item.dataset.supplyItem);
      return;
    }

    setActiveSupply(null);
  });

  document.addEventListener("click", (event) => {
    if (!suppliesBoard.contains(event.target)) setActiveSupply(null);
  });

  for (const item of supplyItems) {
    item.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleActiveSupply(item.dataset.supplyItem);
    });
  }

  function currentValue(item, property) {
    return Number.parseFloat(getComputedStyle(item).getPropertyValue(`--item-${property}`));
  }

  function updateCalibrationOutput() {
    if (!calibrationOutput) return;

    calibrationOutput.textContent = supplyItems.map((item) => {
      const selector = `.supplies-item--${item.dataset.supplyItem}`;
      const x = currentValue(item, "x").toFixed(2);
      const y = currentValue(item, "y").toFixed(2);
      const width = currentValue(item, "width").toFixed(2);

      return `${selector} {\n  --item-x: ${x}%;\n  --item-y: ${y}%;\n  --item-width: ${width}%;\n}`;
    }).join("\n\n");
  }

  function setItemPosition(item, x, y) {
    item.style.setProperty("--item-x", `${Math.min(100, Math.max(0, x)).toFixed(2)}%`);
    item.style.setProperty("--item-y", `${Math.min(100, Math.max(0, y)).toFixed(2)}%`);
  }

  function setItemWidth(item, width) {
    item.style.setProperty("--item-width", `${Math.min(100, Math.max(1, width)).toFixed(2)}%`);
  }

  if (calibrationEnabled && calibrationPanel) {
    suppliesBoard.classList.add("is-calibrating");
    calibrationPanel.hidden = false;
    const tray = itemFor("tray");
    tray.setAttribute("role", "button");
    tray.setAttribute("aria-label", "Tray position");
    tray.setAttribute("tabindex", "0");
    updateCalibrationOutput();

    suppliesBoard.addEventListener("pointerdown", (event) => {
      const item = event.target.closest(".supplies-item");
      if (!item) return;

      const bounds = suppliesBoard.getBoundingClientRect();
      dragState = {
        item,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: currentValue(item, "x"),
        y: currentValue(item, "y"),
        width: bounds.width,
        height: bounds.height,
        moved: false,
      };
      item.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    suppliesBoard.addEventListener("pointermove", (event) => {
      if (!dragState || dragState.pointerId !== event.pointerId) return;

      const deltaX = event.clientX - dragState.startX;
      const deltaY = event.clientY - dragState.startY;
      dragState.moved ||= Math.hypot(deltaX, deltaY) > 1;
      setItemPosition(
        dragState.item,
        dragState.x + deltaX / dragState.width * 100,
        dragState.y + deltaY / dragState.height * 100,
      );
      updateCalibrationOutput();
    });

    function finishDrag(event) {
      if (!dragState || dragState.pointerId !== event.pointerId) return;
      if (dragState.moved) {
        suppressClick = true;
        setTimeout(() => {
          suppressClick = false;
        }, 0);
      }
      dragState = null;
    }

    suppliesBoard.addEventListener("pointerup", finishDrag);
    suppliesBoard.addEventListener("pointercancel", finishDrag);

    document.addEventListener("keydown", (event) => {
      const item = event.target.closest?.(".supplies-item");
      if (!item) return;

      const values = {
        x: currentValue(item, "x"),
        y: currentValue(item, "y"),
      };

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        const bounds = suppliesBoard.getBoundingClientRect();
        const pixels = event.shiftKey ? 10 : 1;
        const deltaX = event.key === "ArrowLeft" ? -pixels : event.key === "ArrowRight" ? pixels : 0;
        const deltaY = event.key === "ArrowUp" ? -pixels : event.key === "ArrowDown" ? pixels : 0;
        setItemPosition(item, values.x + deltaX / bounds.width * 100, values.y + deltaY / bounds.height * 100);
        event.preventDefault();
        updateCalibrationOutput();
      } else if (event.key === "+" || event.key === "=" || event.key === "-") {
        const step = event.shiftKey ? 2 : 1;
        const direction = event.key === "-" ? -1 : 1;
        setItemWidth(item, currentValue(item, "width") + direction * step);
        event.preventDefault();
        updateCalibrationOutput();
      }
    });

    calibrationPanel.querySelector("[data-copy-calibration]").addEventListener("click", async () => {
      try {
        if (!navigator.clipboard?.writeText) {
          throw new Error("Clipboard access is unavailable in this browser context.");
        }

        await navigator.clipboard.writeText(calibrationOutput.textContent);
        calibrationStatus.textContent = "Values copied.";
      } catch (error) {
        calibrationStatus.textContent = `Copy failed: ${error.message}`;
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setActiveSupply(null);
  });
}
