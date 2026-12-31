const WHATSAPP_NUMBER = "923000000000"; // Apna WhatsApp number daalein
const fallbackImg = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80";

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
  return t.startsWith("https://") || t.startsWith("http://") || t.startsWith("data:image/") || t.startsWith("/") || t.startsWith("./");
}

const products = safeLoadProducts();
const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));
const p = products.find(item => item && Number(item.id) === productId) || products[0];

if (!p) {
  document.getElementById("pdpTitle").textContent = "Product not found";
} else {
  document.title = `${p.name} | VNE Store`;
  document.getElementById("pdpBreadcrumb").textContent = `Home / ${p.cat || "Store"} / ${p.name}`;
  document.getElementById("pdpTitle").textContent = p.name || "";
  document.getElementById("pdpShortDesc").textContent = p.desc || "Verified VNE Store hardware item.";
  document.getElementById("pdpPrice").textContent = `PKR ${Number(p.price || 0).toLocaleString()}`;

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

  thumbsEl.innerHTML = gallery.map((src, i) => `
    <button type="button" class="pdp-thumb ${i === 0 ? "active" : ""}" data-src="${escapeHtml(src)}">
      <img src="${escapeHtml(src)}" alt="${escapeHtml(p.name)} view ${i + 1}" />
    </button>
  `).join("");

  thumbsEl.querySelectorAll(".pdp-thumb").forEach(btn => {
    btn.addEventListener("click", () => {
      thumbsEl.querySelectorAll(".pdp-thumb").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      mainImg.src = btn.dataset.src;
    });
  });

  const features = Array.isArray(p.features) && p.features.length
    ? p.features
    : String(p.desc || "").split(/\n|•|,/).map(s => s.trim()).filter(Boolean);

  document.getElementById("pdpFeatures").innerHTML = (
    features.length ? features : [p.cat || "General Hardware", "Karachi & Nationwide Dispatch", "WhatsApp Order Support in PKR"]
  ).map(line => `<li>${escapeHtml(line)}</li>`).join("");

  const infoRows = [
    { label: "Category", value: p.cat || "General" },
    { label: "Availability", value: p.stock || "In Stock" },
    { label: "SKU", value: p.sku || `VNE-${p.id}` },
    { label: "Delivery", value: "Karachi & Pakistan (PKR)" }
  ];
  document.getElementById("pdpAdditionalInfo").innerHTML = infoRows
    .map(r => `<div class="pdp-info-row"><span>${escapeHtml(r.label)}</span><strong>${escapeHtml(r.value)}</strong></div>`)
    .join("");

  const sameCat = products.filter(x => x && x.id !== p.id && String(x.cat || "").toLowerCase() === String(p.cat || "").toLowerCase());
  const others = products.filter(x => x && x.id !== p.id && String(x.cat || "").toLowerCase() !== String(p.cat || "").toLowerCase());
  const related = [...sameCat, ...others].slice(0, 4);

  document.getElementById("pdpRelatedGrid").innerHTML = related.map(r => {
    const relImg = isSafeImgSrc(r.img) ? r.img.trim() : fallbackImg;
    return `
      <a class="rel-card" href="product.html?id=${encodeURIComponent(r.id)}">
        <img src="${escapeHtml(relImg)}" alt="${escapeHtml(r.name)}" loading="lazy" />
        <small>${escapeHtml(r.cat || "Hardware")}</small>
        <h4>${escapeHtml(r.name)}</h4>
        <strong>PKR ${Number(r.price || 0).toLocaleString()}</strong>
      </a>
    `;
  }).join("") || '<p style="color:#94a3b8;font-size:13px;">Aur products admin panel se add karein.</p>';

  const qtyInput = document.getElementById("qtyInput");
  document.getElementById("qtyMinus").onclick = () => { qtyInput.value = Math.max(1, Number(qtyInput.value || 1) - 1); };
  document.getElementById("qtyPlus").onclick = () => { qtyInput.value = Number(qtyInput.value || 1) + 1; };

  document.getElementById("waBuyBtn").onclick = () => {
    const qty = Math.max(1, Number(qtyInput.value || 1));
    const total = Number(p.price || 0) * qty;
    const msg = `Order: ${p.name} (x${qty}) = PKR ${total.toLocaleString()}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
  };
}
