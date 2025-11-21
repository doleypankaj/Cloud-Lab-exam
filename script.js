/* script.js - corrected and simplified image fallback logic */

const spots = [
  {
    id: 1,
    title: "Kaziranga National Park",
    region: "Kaziranga",
    image: "images/kaziranga.jpg",
    desc: "A UNESCO site known for the one-horned rhino.",
  },
  {
    id: 2,
    title: "Kamakhya Temple",
    region: "Guwahati",
    image: "images/kamakhya.jpg",
    desc: "Ancient temple on Nilachal Hill.",
  },
  {
    id: 3,
    title: "Majuli Island",
    region: "Majuli",
    image: "images/majuli.jpg",
    desc: "World's largest river island; cultural heart of Assam.",
  },
  {
    id: 4,
    title: "Sualkuchi — Silk Village",
    region: "Sualkuchi",
    image: "images/sualkuchi.jpg",
    desc: "Famous for traditional silk weaving (Muga, Eri, Paat).",
  },
];

const cards = document.getElementById("cards");
const search = document.getElementById("search");
const region = document.getElementById("region");
const modal = document.getElementById("modal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const closeModalBtn = document.getElementById("closeModal");
document.getElementById("year").textContent = new Date().getFullYear();

// stable placeholder generator
function picsum(seed, w = 1200, h = 800) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
}

// Create card with robust fallback chain:
// Try in order: place.image (usually local or remote), place.remoteImage (optional), picsum fallback.
function createCard(place) {
  const card = document.createElement("div");
  card.className = "card";

  const img = document.createElement("img");
  img.alt = place.title || "image";

  // build ordered list of candidate sources (remove falsy)
  const candidates = [
    place.image || null,
    place.remoteImage || null,
    picsum("final-" + place.id, 800, 600),
  ].filter(Boolean);

  // index to track which candidate we're using
  let idx = 0;
  img.src = candidates[idx];

  // on error, advance to next candidate (if any)
  img.addEventListener(
    "error",
    function handleImgError() {
      idx += 1;
      if (idx < candidates.length) {
        img.src = candidates[idx];
      } else {
        // no more candidates; remove listener
        img.removeEventListener("error", handleImgError);
      }
    },
    { once: false }
  );

  const body = document.createElement("div");
  body.className = "card-body";
  body.innerHTML = `
    <div class="card-title">${escapeHtml(place.title)}</div>
    <div class="card-text">${escapeHtml(place.desc)}</div>
    <button class="btn">Learn More</button>
  `;

  const btn = body.querySelector(".btn");
  btn.addEventListener("click", () => openModal(place));

  card.appendChild(img);
  card.appendChild(body);
  return card;
}

function render(list) {
  cards.innerHTML = "";
  if (list.length === 0) {
    cards.innerHTML = `<div style="grid-column:1/-1;padding:20px;background:#fff;border-radius:10px;text-align:center;color:#666">No results</div>`;
    return;
  }
  list.forEach((p) => cards.appendChild(createCard(p)));
}

function filter() {
  const q = (search.value || "").toLowerCase();
  const r = region.value;
  const result = spots.filter(
    (s) =>
      (s.title.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)) &&
      (r === "" || s.region === r)
  );
  render(result);
}

search && search.addEventListener("input", filter);
region && region.addEventListener("change", filter);

function openModal(place) {
  // modal uses same candidate logic: image -> remoteImage -> picsum
  const candidates = [
    place.image || null,
    place.remoteImage || null,
    picsum("modal-" + place.id, 1200, 800),
  ].filter(Boolean);

  let idx = 0;
  modalImage.src = candidates[idx] || "";
  modalImage.alt = place.title || "";

  modalImage.onerror = function () {
    idx += 1;
    if (idx < candidates.length) {
      modalImage.src = candidates[idx];
    } else {
      modalImage.onerror = null;
    }
  };

  modalTitle.textContent = place.title;
  modalDesc.textContent = place.desc;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

if (closeModalBtn) {
  closeModalBtn.onclick = () => {
    modal.classList.add("hidden");
    modalImage.src = "";
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
}
modal.onclick = (e) => {
  if (e.target === modal) {
    modal.classList.add("hidden");
    modalImage.src = "";
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    modal.classList.add("hidden");
    modalImage.src = "";
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
});

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Debug helper: lists all images and their load status to console
function debugImages() {
  const imgs = Array.from(document.querySelectorAll("img"));
  console.log("Images found:", imgs.length);
  imgs.forEach((img) => {
    console.log(
      "src:",
      img.src,
      "complete:",
      img.complete,
      "naturalWidth:",
      img.naturalWidth
    );
  });
}

// wire debug button if present
const debugBtn = document.getElementById("debugImages");
if (debugBtn) debugBtn.addEventListener("click", debugImages);

// initial render
render(spots);
