const ADMIN_PASS = "vneadmin2027";
const WHATSAPP_NUMBER = "923000000000"; // Apna WhatsApp number daalein

const defaultCats = ["Networking", "Laptops & PCs", "GPUs & PCs", "CCTV", "POS & Software", "Accessories"];
const defaultProducts = [];

function safeLoadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (err) {
    console.warn("Storage read error for", key, err);
    return fallback;
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeImgSrc(src) {
  if (!src || typeof src !== "string") return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("./")
  );
}

let products = safeLoadJSON("vne_products", defaultProducts);
let savedCats = safeLoadJSON("vne_categories", defaultCats);

// Products mein jitni categories use hui hain unhein bhi auto-collect karo
const productCats = products.map(p => p && p.cat).filter(Boolean);
const allCats = [...new Set([...savedCats, ...productCats])];

let cart = [];
let currentCat = "All";
let activePdpProduct = null;

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const pdpModal = document.getElementById("productModal");

// 1. Auto-render Categories in EXPLORE PRODUCTS
function renderCategoryButtons() {
  const catBox = document.getElementById("categoryButtons");
  if (!catBox) return;

  catBox.innerHTML = [
    `<button type="button" class="exp-item ${currentCat === "All" ? "active" : ""}" data-cat="All">
       <span class="exp-icon">ALL</span><span>All Items</span>
     </button>`,
    ...allCats.map(c => {
      const safeCat = escapeHtml(c);
      const icon = escapeHtml(String(c).replace(/[^a-zA-Z0-9]/g, "").slice(0, 3).toUpperCase() || "CAT");
      const isActive = currentCat.toLowerCase() === String(c).toLowerCase() ? "active" : "";
      return `<button type="button" class="exp-item ${isActive}" data-cat="${safeCat}">
                <span class="exp-icon">${icon}</span><span>${safeCat}</span>
              </button>`;
    })
  ].join("");

  catBox.querySelectorAll(".exp-item").forEach(btn => {
    btn.addEventListener("click", () => {
      catBox.querySelectorAll(".exp-item").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCat = btn.dataset.cat;
      renderProducts();
    });
  });
}

// 2. Render Products
function renderProducts() {
  const q = searchInput ? searchInput.value.toLowerCase() : "";
  const fallbackImg = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80";

  const filtered = products.filter(p => {
    if (!p) return false;
    const matchCat = currentCat === "All" || (p.cat && String(p.cat).toLowerCase() === currentCat.toLowerCase());
    const matchQ =
      String(p.name || "").toLowerCase().includes(q) ||
      String(p.desc || "").toLowerCase().includes(q) ||
      String(p.cat || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!productGrid) return;
  productGrid.innerHTML =
    filtered
      .map(p => {
        const imgSrc = isSafeImgSrc(p.img) ? p.img.trim() : fallbackImg;
        return `
          <article class="card" data-id="${escapeHtml(p.id)}">
            <div class="card-img-wrap">
              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            </div>
            <span class="card-badge">${escapeHtml(p.cat || "")}</span>
            <h3>${escapeHtml(p.name)}</h3>
            <p>${escapeHtml(p.desc || "")}</p>
            <div class="card-bottom">
              <strong>PKR ${Number(p.price || 0).toLocaleString()}</strong>
              <button type="button" class="add-btn">Add to Cart</button>
            </div>
          </article>
        `;
      })
      .join("") || '<p style="color:#94a3b8;padding:20px;">Is category mein abhi koi product nahi hai.</p>';
}

// 3. Product Detail Modal (PDP)
function openProductModal(id) {
  const p = products.find(item => item && Number(item.id) === Number(id));
  if (!p || !pdpModal) return;
  activePdpProduct = p;

  document.getElementById("pdpBreadcrumb").textContent = `Home / ${p.cat || "Store"} / ${p.name}`;
  document.getElementById("pdpTitle").textContent = p.name || "";
  document.getElementById("pdpShortDesc").textContent = p.desc || "Verified VNE Store hardware item.";
  document.getElementById("pdpPrice").textContent = `PKR ${Number(p.price || 0).toLocaleString()}`;
  document.getElementById("pdpQty").value = 1;

  const oldPriceEl = document.getElementById("pdpOldPrice");
  const badgeEl = document.getElementById("pdpBadge");
  if (p.oldPrice && Number(p.oldPrice) > Number(p.price)) {
    const pct = Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
    oldPriceEl.textContent = `PKR ${Number(p.oldPrice).toLocaleString()}`;
    oldPriceEl.style.display = "inline";
    badgeEl.textContent = `-${pct}%`;
    badgeEl.style.display = "inline-block";
  } else {
    oldPriceEl.style.display = "none";
    badgeEl.style.display = "none";
  }

  const fallbackImg = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80";
  const rawGallery = Array.isArray(p.images) && p.images.length ? p.images : [p.img || fallbackImg];
  const gallery = rawGallery.map(src => (isSafeImgSrc(src) ? src.trim() : fallbackImg));

  const mainImg = document.getElementById("pdpMainImg");
  const thumbsEl = document.getElementById("pdpThumbs");
  mainImg.src = gallery[0];
  mainImg.alt = p.name || "";

  thumbsEl.innerHTML = gallery
    .map(
      (src, i) => `
        <button type="button" class="pdp-thumb ${i === 0 ? "active" : ""}" data-src="${escapeHtml(src)}">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(p.name)} view ${i + 1}" />
        </button>
      `
    )
    .join("");

  thumbsEl.querySelectorAll(".pdp-thumb").forEach(btn => {
    btn.addEventListener("click", () => {
      thumbsEl.querySelectorAll(".pdp-thumb").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      mainImg.src = btn.dataset.src;
    });
  });

  const rawFeatures =
    Array.isArray(p.features) && p.features.length
      ? p.features
      : String(p.desc || "")
          .split(/\n|•|,/)
          .map(s => s.trim())
          .filter(Boolean);

  document.getElementById("pdpFeatures").innerHTML = (
    rawFeatures.length
      ? rawFeatures
      : [p.cat || "General Hardware", "Karachi & Nationwide Dispatch", "WhatsApp Order Support in PKR"]
  )
    .map(line => `<li>${escapeHtml(line)}</li>`)
    .join("");

  // Additional Information
  const addInfoEl = document.getElementById("pdpAdditionalInfo");
  if (addInfoEl) {
    const infoRows = [
      { label: "Category", value: p.cat || "General" },
      { label: "Availability", value: p.stock || "In Stock" },
      { label: "SKU", value: p.sku || `VNE-${p.id}` },
      { label: "Delivery", value: "Karachi & Pakistan (PKR)" }
    ];
    addInfoEl.innerHTML = infoRows
      .map(
        r => `<div class="pdp-info-row"><span>${escapeHtml(r.label)}</span><strong>${escapeHtml(r.value)}</strong></div>`
      )
      .join("");
  }

  // Related Products
  const relGrid = document.getElementById("pdpRelatedGrid");
  if (relGrid) {
    const sameCat = products.filter(
      x => x && x.id !== p.id && String(x.cat || "").toLowerCase() === String(p.cat || "").toLowerCase()
    );
    const others = products.filter(
      x => x && x.id !== p.id && String(x.cat || "").toLowerCase() !== String(p.cat || "").toLowerCase()
    );
    const related = [...sameCat, ...others].slice(0, 4);

    relGrid.innerHTML = related.length
      ? related
          .map(r => {
            const relImg = isSafeImgSrc(r.img) ? r.img.trim() : fallbackImg;
            return `
              <article class="rel-card" data-rel-id="${escapeHtml(r.id)}">
                <img src="${escapeHtml(relImg)}" alt="${escapeHtml(r.name)}" loading="lazy" />
                <small>${escapeHtml(r.cat || "Hardware")}</small>
                <h4>${escapeHtml(r.name)}</h4>
                <strong>PKR ${Number(r.price || 0).toLocaleString()}</strong>
                <button type="button" class="rel-add-btn">Add to Cart</button>
              </article>
            `;
          })
          .join("")
