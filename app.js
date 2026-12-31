const ADMIN_PASS = "vneadmin2027";
const WHATSAPP_NUMBER = "923121428970"; // VNE Store WhatsApp number
const PRODUCT_PAGE_URL = "product.html";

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

function saveCart() {
  try {
    localStorage.setItem("vne_cart", JSON.stringify(cart));
  } catch (err) {
    console.warn("Cart save error", err);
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

let cart = safeLoadJSON("vne_cart", []);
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

function goToProductPage(id) {
  if (id === undefined || id === null || id === "") return;
  const url = `${PRODUCT_PAGE_URL}?id=${encodeURIComponent(id)}`;
  window.location.href = url;
}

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
  const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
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
        const productUrl = `${PRODUCT_PAGE_URL}?id=${encodeURIComponent(p.id)}`;
        return `
          <article class="card" data-id="${escapeHtml(p.id)}">
            <a class="card-img-wrap" href="${escapeHtml(productUrl)}">
              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            </a>
            <span class="card-badge">${escapeHtml(p.cat || "")}</span>
            <h3><a href="${escapeHtml(productUrl)}">${escapeHtml(p.name)}</a></h3>
            <p>${escapeHtml(p.desc || "")}</p>
            <div class="card-bottom">
              <strong>PKR ${Number(p.price || 0).toLocaleString()}</strong>
              <button type="button" class="add-btn">Add to Cart</button>
            </div>
          </article>
        `;
      })
      .join("") || '<p style="color:#64748b;padding:20px;">Is category mein abhi koi product nahi hai.</p>';
}

// 3. Product Detail Modal (PDP) - fallback helper if needed
function openProductModal(id) {
  const p = products.find(item => item && String(item.id) === String(id));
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

  const relGrid = document.getElementById("pdpRelatedGrid");
  if (relGrid) {
    const sameCat = products.filter(
      x => x && String(x.id) !== String(p.id) && String(x.cat || "").toLowerCase() === String(p.cat || "").toLowerCase()
    );
    const others = products.filter(
      x => x && String(x.id) !== String(p.id) && String(x.cat || "").toLowerCase() !== String(p.cat || "").toLowerCase()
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
      : '<p style="color:#64748b;font-size:13px;">Aur products admin panel se add karein.</p>';
  }

  pdpModal.classList.add("open");
  pdpModal.setAttribute("aria-hidden", "false");
  pdpModal.querySelector(".pdp-box")?.scrollTo({ top: 0, behavior: "smooth" });
  if (overlay) overlay.classList.add("show");
}

function closeProductModal() {
  if (!pdpModal) return;
  pdpModal.classList.remove("open");
  pdpModal.setAttribute("aria-hidden", "true");
  if (overlay && (!cartDrawer || !cartDrawer.classList.contains("open"))) {
    overlay.classList.remove("show");
  }
}

productGrid?.addEventListener("click", e => {
  const addBtn = e.target.closest(".add-btn");
  const card = e.target.closest(".card[data-id]");
  if (!card) return;
  const id = card.dataset.id;
  if (addBtn) {
    e.preventDefault();
    e.stopPropagation();
    addToCart(id, 1);
    return;
  }
  e.preventDefault();
  goToProductPage(id);
});

pdpModal?.addEventListener("click", e => {
  const addBtn = e.target.closest(".rel-add-btn");
  const card = e.target.closest(".rel-card[data-rel-id]");
  if (!card) return;
  const id = card.dataset.relId;
  if (addBtn) {
    e.stopPropagation();
    addToCart(id, 1);
    cartDrawer?.classList.add("open");
    overlay?.classList.add("show");
    return;
  }
  goToProductPage(id);
});

document.getElementById("closePdp")?.addEventListener("click", closeProductModal);
document.getElementById("pdpQtyMinus")?.addEventListener("click", () => {
  const input = document.getElementById("pdpQty");
  input.value = Math.max(1, Number(input.value || 1) - 1);
});
document.getElementById("pdpQtyPlus")?.addEventListener("click", () => {
  const input = document.getElementById("pdpQty");
  input.value = Number(input.value || 1) + 1;
});
document.getElementById("pdpAddCart")?.addEventListener("click", () => {
  if (!activePdpProduct) return;
  const qty = Math.max(1, Number(document.getElementById("pdpQty").value || 1));
  addToCart(activePdpProduct.id, qty);
  closeProductModal();
  cartDrawer?.classList.add("open");
  overlay?.classList.add("show");
});
document.getElementById("pdpBuyNow")?.addEventListener("click", () => {
  if (!activePdpProduct) return;
  const qty = Math.max(1, Number(document.getElementById("pdpQty").value || 1));
  addToCart(activePdpProduct.id, qty);
  closeProductModal();
  document.getElementById("whatsappOrderBtn")?.click();
});

// 4. Cart Logic
window.addToCart = (id, qty = 1) => {
  const item = products.find(p => p && String(p.id) === String(id));
  if (!item) return;
  const existing = cart.find(c => String(c.id) === String(id));
  if (existing) existing.qty += qty;
  else cart.push({ ...item, qty });
  saveCart();
  updateCartUI();
};

function updateCartUI() {
  if (cartCount) cartCount.textContent = cart.reduce((s, i) => s + Number(i.qty || 0), 0);
  if (cartTotal) {
    cartTotal.textContent = "PKR " + cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 0), 0).toLocaleString();
  }
  if (cartItems) {
    cartItems.innerHTML =
      cart
        .map(
          i => `
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px;">
              <div><strong>${escapeHtml(i.name)}</strong><br><small>x${escapeHtml(i.qty)} • PKR ${Number(i.price || 0).toLocaleString()}</small></div>
              <button type="button" onclick="removeFromCart('${escapeHtml(i.id)}')" style="background:none;border:none;color:#e11d2e;font-size:16px;font-weight:700;cursor:pointer;">&times;</button>
            </div>
          `
        )
        .join("") || '<p style="color:#64748b;font-size:13px;">Cart is empty.</p>';
  }
}

window.removeFromCart = id => {
  cart = cart.filter(c => String(c.id) !== String(id));
  saveCart();
  updateCartUI();
};

if (searchInput) searchInput.addEventListener("input", renderProducts);

const cartBtn = document.getElementById("cartBtn");
const closeCart = document.getElementById("closeCart");
if (cartBtn) {
  cartBtn.onclick = () => {
    cartDrawer.classList.add("open");
    overlay.classList.add("show");
  };
}
if (closeCart) {
  closeCart.onclick = () => {
    cartDrawer.classList.remove("open");
    overlay.classList.remove("show");
  };
}
if (overlay) {
  overlay.onclick = () => {
    if (cartDrawer) cartDrawer.classList.remove("open");
    closeProductModal();
    overlay.classList.remove("show");
  };
}

const waBtn = document.getElementById("whatsappOrderBtn");
if (waBtn) {
  waBtn.onclick = () => {
    if (!cart.length) return alert("Cart is empty!");
    const name = document.getElementById("customerName").value || "Customer";
    const addr = document.getElementById("customerAddress").value || "Pakistan";
    const list = cart
      .map(i => `- ${i.name} (x${i.qty}) = PKR ${(Number(i.price || 0) * Number(i.qty || 0)).toLocaleString()}`)
      .join("%0A");
    const total = cartTotal.textContent;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=Order from ${encodeURIComponent(name)}%0AAddress: ${encodeURIComponent(addr)}%0A%0A${list}%0A%0ATotal: ${encodeURIComponent(total)}`,
      "_blank"
    );
  };
}

// 5. Hero Slider + Category Jump + Auto-Slide
let slideIdx = 0;
const track = document.getElementById("slidesTrack");
const bars = document.getElementById("slideBars");
if (track && bars) {
  const slides = track.children;
  bars.innerHTML = "";
  for (let i = 0; i < slides.length; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "slide-bar";
    b.onclick = () => goSlide(i);
    bars.appendChild(b);
  }
  function goSlide(i) {
    slideIdx = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${slideIdx * 100}%)`;
    [...bars.children].forEach((b, idx) => b.classList.toggle("active", idx === slideIdx));
  }
  const prev = document.getElementById("prevSlide");
  const next = document.getElementById("nextSlide");
  if (prev) prev.onclick = () => goSlide(slideIdx - 1);
  if (next) next.onclick = () => goSlide(slideIdx + 1);
  goSlide(0);

  const sliderEl = document.getElementById("heroSlider");
  let autoTimer = setInterval(() => goSlide(slideIdx + 1), 5500);
  sliderEl?.addEventListener("mouseenter", () => clearInterval(autoTimer));
  sliderEl?.addEventListener("mouseleave", () => {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goSlide(slideIdx + 1), 5500);
  });
}

document.querySelectorAll("[data-jump-cat]").forEach(link => {
  link.addEventListener("click", () => {
    const targetCat = link.dataset.jumpCat;
    if (!targetCat) return;
    currentCat = targetCat;
    renderCategoryButtons();
    renderProducts();
  });
});

// 6. Sync & Init
function applyUrlParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q && searchInput) {
      searchInput.value = q;
    }
    const id = params.get("id");
    if (id) {
      openProductModal(id);
    }
  } catch (err) {
    console.warn("URL param parse error", err);
  }
}

function initStorefront() {
  products = safeLoadJSON("vne_products", defaultProducts);
  savedCats = safeLoadJSON("vne_categories", defaultCats);
  cart = safeLoadJSON("vne_cart", cart);
  const dynamicCats = products.map(p => p && p.cat).filter(Boolean);
  allCats.length = 0;
  allCats.push(...new Set([...savedCats, ...dynamicCats]));

  renderCategoryButtons();
  renderProducts();
  updateCartUI();
}

window.addEventListener("storage", e => {
  if (e.key === "vne_products" || e.key === "vne_categories" || e.key === "vne_cart") {
    initStorefront();
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    initStorefront();
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initStorefront();
    applyUrlParams();
  });
} else {
  initStorefront();
  applyUrlParams();
}
