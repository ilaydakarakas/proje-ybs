const defterGorselleri = {
  defter1: [
    // Varsayılan test sayfaları: ilk taranmış açık defter görüntüsü
    "defter1/defter1 sayfa1-2.webp",
    // Diğer taranmış sayfaları buraya ekle:
    "defter1/defter1 sayfa3-4.webp",
    "defter1/defter1 sayfa5-6.webp",
    "defter1/defter1 sayfa7-8.webp",
    "defter1/defter1 sayfa9-10.webp",
    "defter1/defter1 sayfa11-12.webp",
    "defter1/defter1 sayfa13-14.webp",
    "defter1/defter1 sayfa15-16.webp"
  ],
  defter2: [
    // Varsayılan test sayfaları: ikinci defterin ilk taranmış görüntüsü
    "defter2/defter2 sayfa1-2.webp",
    // Diğer taranmış sayfaları buraya ekle:
    "defter2/defter2 sayfa3-4.webp",
    "defter2/defter2 sayfa5-6.webp",
    "defter2/defter2 sayfa7-8.webp",
    "defter2/defter2 sayfa9-10.webp",
    "defter2/defter2 sayfa11-12.webp",
    "defter2/defter2 sayfa13-14.webp",
    "defter2/defter2 sayfa15-16.webp"
  ]
};

const modal = document.querySelector("#defterModal");
let sayfaAlani = document.querySelector("#flipbookContainer");
const kapanisButonu = document.querySelector(".defter-kapat");
const oncekiButon = document.querySelector(".defter-onceki");
const sonrakiButon = document.querySelector(".defter-sonraki");
let pageFlip = null;
let flipbookContainer = null;

async function rotateImage90(src) {
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalHeight;
  canvas.height = image.naturalWidth;

  const context = canvas.getContext("2d");
  context.translate(canvas.width, 0);
  context.rotate(Math.PI / 2);
  context.drawImage(image, 0, 0);

  return canvas.toDataURL("image/webp", 0.92);
}

function getDefterBoyutu() {
  if (window.innerWidth < 768) {
    const width = Math.min(window.innerWidth * 0.92, 840);
    return { width: Math.round(width), height: Math.round(width * 0.70) };
  }

  const width = Math.min(1080, window.innerWidth * 0.82);
  return { width: Math.round(width), height: Math.round(width / 1.42) };
}

function modalBoyutunuGuncelle() {
  if (!pageFlip) return;
  const boyut = getDefterBoyutu();
  pageFlip.update({ width: boyut.width, height: boyut.height, size: "fixed" });
}

async function defterAc(defterAdi) {
  const gorseller = defterGorselleri[defterAdi] || [];
  if (!gorseller.length) return;

  modal.classList.add("is-open", "active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  if (pageFlip) {
    pageFlip.destroy();
    pageFlip = null;
  }

  const stage = document.querySelector("#flipbookStage");
  stage.innerHTML = '<div id="flipbookContainer"></div>';
  flipbookContainer = document.querySelector("#flipbookContainer");
  sayfaAlani = flipbookContainer;

  requestAnimationFrame(() => requestAnimationFrame(async () => {
    if (!modal.classList.contains("is-open")) return;
    if (typeof window.St === "undefined" || typeof window.St.PageFlip !== "function") {
      console.error("StPageFlip kütüphanesi yüklenmedi.");
      return;
    }

    const boyut = getDefterBoyutu();
    const containerWidth = Math.round(Math.min(1080, window.innerWidth * 0.92));
    const containerHeight = Math.round(
      window.innerWidth < 768
        ? containerWidth * 0.70
        : Math.min(760, window.innerHeight * 0.75)
    );

    sayfaAlani.style.width = `${containerWidth}px`;
    sayfaAlani.style.height = `${containerHeight}px`;

    try {
      const rotatedGorseller = await Promise.all(gorseller.map(rotateImage90));
      sayfaAlani.innerHTML = "";

      pageFlip = new window.St.PageFlip(sayfaAlani, {
        width: boyut.width,
        height: boyut.height,
        size: "fixed",
        usePortrait: true,
        showCover: false,
        useMouseEvents: true,
        mobileScrollSupport: true,
        drawShadow: true,
        startZIndex: 10,
        flippingTime: 700,
        maxShadowOpacity: 0.35,
        startPage: 0,
      });

      pageFlip.loadFromImages(rotatedGorseller);
    } catch (error) {
      console.error("Defter açılırken hata oluştu:", error);
    }
  }));
}

function defterKapat() {
  modal.classList.remove("is-open", "active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (pageFlip) {
    pageFlip.destroy();
    pageFlip = null;
  }
}

document.querySelectorAll("[data-defter]").forEach((buton) => {
  buton.addEventListener("click", () => defterAc(buton.dataset.defter));
});

kapanisButonu.addEventListener("click", defterKapat);
modal.addEventListener("click", (event) => {
  if (event.target === modal) defterKapat();
});

oncekiButon.addEventListener("click", () => pageFlip?.flipPrev());
sonrakiButon.addEventListener("click", () => pageFlip?.flipNext());

document.addEventListener("keydown", (event) => {
  if (!modal.classList.contains("active")) return;
  if (event.key === "Escape") defterKapat();
  if (event.key === "ArrowLeft") pageFlip?.flipPrev();
  if (event.key === "ArrowRight") pageFlip?.flipNext();
});

window.addEventListener("resize", modalBoyutunuGuncelle);
