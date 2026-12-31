const WHATSAPP_NUMBER = "923000000000"; // Apna WhatsApp number daalein
const fallbackImg = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80";

const demoRelated = [
  { id: "demo-1", name: "24-Port Gigabit PoE Switch", cat: "Networking", price: 18500, oldPrice: 22000, img: fallbackImg },
  { id: "demo-2", name: "Tiandy 8MP IP Turret Camera", cat: "CCTV", price: 11200, oldPrice: 13500, img: fallbackImg },
  { id: "demo-3", name: "Thermal POS Receipt Printer", cat: "POS & Software", price: 14800, oldPrice: 16500, img: fallbackImg },
  { id: "demo-4", name: "RTX 4060 8GB GDDR6", cat: "GPUs & PCs", price: 96000, oldPrice: 108000, img: fallbackImg }
];

function safeLoadProducts() {
  try {
    const raw = localStorage.getItem("vne_products");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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
  const t = src.trim();
  return (
    t.startsWith("https://") ||
    t.startsWith("http://") ||
    t.startsWith("data:image/") ||
    t.startsWith("/") ||
    t.startsWith("./")
  );
}

function lockMainImageSize(imgEl) {
  if (!imgEl) return;
  imgEl.style.width = "100%";
  imgEl.style.height = "100%";
  imgEl.style.maxWidth = "340px";
  imgEl.style.maxHeight = "320px";
  imgEl.style.objectFit = "contain";
  imgEl.style.display = "block";
}

const products = safeLoadProducts();
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const p = products.find(item => item && String(item.id) === String(productId)) || products[0];

if (!p) {
  document.getElementById("pdpTitle").textContent = "Product not found";
} else {
  const sku = p.sku || `VNE-${p.id}`;
  const stock = p.stock || "In Stock";

  document.title = `${p.name} | VNE Store`;
  document.getElementById("pdpBreadcrumb").textContent = `Home / ${p.cat || "Store"} / ${p.name}`;
  document.getElementById("pdpTitle").textContent = p.name || "";
  document.getElementById("pdpShortDesc").textContent = p.desc || "Verified VNE Store hardware item.";
  document.getElementById("pdpPrice").textContent = `PKR ${Number(p.price || 0).toLocaleString()}`;

  const skuEl = document.getElementById("pdpSku");
  const stockEl = document.getElementById("pdpStock");
  if (skuEl) skuEl.textContent = sku;
  if (stockEl) stockEl.textContent = stock;

  const oldPriceEl = document.getElementById("pdpOldPrice");
  const badgeEl = document.getElementById("pdpBadge");
  if (p.oldPrice && Number(p.oldPrice) > Number(p.price)) {
    const pct = Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
    oldPriceEl.textContent = `PKR ${Number(p.oldPrice).toLocaleString()}`;
    oldPriceEl.style.display = "inline";
    badgeEl.textContent = `-${pct}%`;
    badgeEl.style.display = "inline-block";
  }

  const rawGallery = Array.isArray(p.images) && p.images.length ? p.images : [p.img || fallbackImg];
  const gallery = rawGallery.map(src => (isSafeImgSrc(src) ? src.trim() : fallbackImg));
  const mainImg = document.getElementById("pdpMainImg");
  const thumbsEl = document.getElementById("pdpThumbs");

  mainImg.src = gallery[0];
  mainImg.alt = p.name || "";
  lockMainImageSize(mainImg);

  thumbsEl.innerHTML = gallery
    .map(
      (src, i) => `
        <button type="button" class="vne-thumb ${i === 0 ? "active" : ""}" data-src="${escapeHtml(src)}">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(p.name)} view ${i + 1}" />
        </button>
      `
    )
    .join("");

  thumbsEl.querySelectorAll(".vne-thumb").forEach(btn => {
    btn.addEventListener("click", () => {
      thumbsEl.querySelectorAll(".vne-thumb").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      mainImg.src = btn.dataset.src;
      lockMainImageSize(mainImg);
    });
  });

  const features =
    Array.isArray(p.features) && p.features.length
      ? p.features
      : String(p.desc || "")
          .split(/\n|•|,/)
          .map(s => s.trim())
          .filter(Boolean);

  document.getElementById("pdpFeatures").innerHTML = (
    features.length ? features : [p.cat || "General Hardware", "Karachi & Nationwide Dispatch", "WhatsApp Order Support in PKR"]
  )
    .map(line => `<li>${escapeHtml(line)}</li>`)
    .join("");

  const infoRows = [
    { label: "Category", value: p.cat || "General" },
    { label: "Availability", value: stock },
    { label: "SKU", value: sku },
    { label: "Delivery", value: p.delivery || "Karachi & Pakistan (PKR)" }
  ];
  document.getElementById("pdpAdditionalInfo").innerHTML = infoRows
    .map(r => `<div class="vne-info-cell"><span>${escapeHtml(r.label)}</span><strong>${escapeHtml(r.value)}</strong></div>`)
    .join("");

  const sameCat = products.filter(
    x => x && String(x.id) !== String(p.id) && String(x.cat || "").toLowerCase() === String(p.cat || "").toLowerCase()
  );
  const others = products.filter(
    x => x && String(x.id) !== String(p.id) && String(x.cat || "").toLowerCase() !== String(p.cat || "").toLowerCase()
  );
  const related = [...sameCat, ...others, ...demoRelated].slice(0, 5);

  document.getElementById("pdpRelatedGrid").innerHTML = related
    .map(r => {
      const relImg = isSafeImgSrc(r.img) ? r.img.trim() : fallbackImg;
      const pct =
        r.oldPrice && Number(r.oldPrice) > Number(r.price)
          ? Math.round(((r.oldPrice - r.price) / r.oldPrice) * 100)
          : 0;
      const href = String(r.id).startsWith("demo-")
        ? "index.html#products"
        : `product.html?id=${encodeURIComponent(r.id)}`;
      return `
        <a class="vne-rel-card" href="${escapeHtml(href)}">
          ${pct ? `<span class="vne-rel-badge">-${pct}%</span>` : ""}
          <img src="${escapeHtml(relImg)}" alt="${escapeHtml(r.name)}" loading="lazy" />
          <small>${escapeHtml(r.cat || "Hardware")}</small>
          <h3>${escapeHtml(r.name)}</h3>
          <strong>PKR ${Number(r.price || 0).toLocaleString()}</strong>
        </a>
      `;
    })
    .join("");

  const qtyInput = document.getElementById("qtyInput");
  document.getElementById("qtyMinus").onclick = () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value || 1) - 1);
  };
  document.getElementById("qtyPlus").onclick = () => {
    qtyInput.value = Number(qtyInput.value || 1) + 1;
  };

  const addCartBtn = document.getElementById("addCartBtn");
  if (addCartBtn) {
    addCartBtn.onclick = () => {
      const qty = Math.max(1, Number(qtyInput.value || 1));
      try {
        const cart = JSON.parse(localStorage.getItem("vne_cart") || "[]");
        const existing = cart.find(c => String(c.id) === String(p.id));
        if (existing) existing.qty += qty;
        else cart.push({ id: p.id, name: p.name, price: p.price, qty });
        localStorage.setItem("vne_cart", JSON.stringify(cart));
      } catch {}
      window.location.href = "index.html";
    };
  }

  document.getElementById("waBuyBtn").onclick = () => {
    const qty = Math.max(1, Number(qtyInput.value || 1));
    const total = Number(p.price || 0) * qty;
    const msg = `Order: ${p.name} (${sku}) x${qty} = PKR ${total.toLocaleString()}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
  };
}
