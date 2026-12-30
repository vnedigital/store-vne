const WHATSAPP_NUMBER = "923001234567"; // Apna WhatsApp number yahan dalein

const products = [
  { id: 1, name: "RTX Gaming Laptop 16\"", category: "Laptops & PCs", price: 385000, desc: "High-refresh panel, RGB keyboard, ready for gaming & dev." },
  { id: 2, name: "RTX Graphics Card 12GB", category: "GPUs & PCs", price: 215000, desc: "Dual-fan OC edition for 1440p gaming and rendering." },
  { id: 3, name: "Tiandy 2MP IP CCTV Camera", category: "CCTV", price: 7500, desc: "Night vision outdoor bullet camera with PoE support." },
  { id: 4, name: "8-Channel PoE NVR Kit", category: "CCTV", price: 22500, desc: "Reliable NVR recorder for office and shop security." },
  { id: 5, name: "Gigabit 8-Port Network Switch", category: "Networking", price: 6800, desc: "High-speed unmanaged LAN switch for office setups." },
  { id: 6, name: "VNE Retail & POS Software", category: "POS & Software", price: 25000, desc: "Desktop + Web billing, stock & invoice system." },
  { id: 7, name: "Thermal Receipt Printer 80mm", category: "Accessories", price: 14500, desc: "Fast USB + LAN billing printer for POS counters." }
];

let cart = [];
let activeCategory = "All";
let currentSlide = 0;

const slidesTrack = document.getElementById("slidesTrack");
const slideCount = slidesTrack.children.length;
const slideBars = document.getElementById("slideBars");
const heroSlider = document.getElementById("heroSlider");

function renderBars() {
  slideBars.innerHTML = Array.from({ length: slideCount }, (_, i) =>
    `<button class="slide-bar ${i === currentSlide ? "active" : ""}" aria-label="Go to slide ${i + 1}" onclick="goToSlide(${i})"></button>`
  ).join("");
}

function goToSlide(index) {
  currentSlide = (index + slideCount) % slideCount;
  slidesTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
  renderBars();
}

document.getElementById("prevSlide").addEventListener("click", () => goToSlide(currentSlide - 1));
document.getElementById("nextSlide").addEventListener("click", () => goToSlide(currentSlide + 1));

let autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000);
heroSlider.addEventListener("mouseenter", () => clearInterval(autoSlide));
heroSlider.addEventListener("mouseleave", () => {
  clearInterval(autoSlide);
  autoSlide = setInterval(() => goToSlide(currentSlide + 1), 5000);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") goToSlide(currentSlide - 1);
  if (e.key === "ArrowRight") goToSlide(currentSlide + 1);
});

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const searchInput = document.getElementById("searchInput");

const formatPKR = (n) => "PKR " + n.toLocaleString("en-PK");

function setCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll(".exp-item").forEach((el) => {
    el.classList.toggle("active", el.dataset.cat === cat);
  });
  renderProducts();
}

function renderProducts() {
  const q = searchInput.value.toLowerCase().trim();
  const list = products.filter((p) => {
    const okCat = activeCategory === "All" || p.category === activeCategory;
    const okQ = p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return okCat && okQ;
  });

  productGrid.innerHTML = list.length
    ? list.map((p) => `
      <div class="card">
        <div>
          <span class="card-badge">${p.category}</span>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
        </div>
        <div class="card-bottom">
          <strong>${formatPKR(p.price)}</strong>
          <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>`).join("")
    : "<p>No matching products.</p>";
}

function addToCart(id) {
  const item = cart.find((x) => x.id === id);
  if (item) item.qty += 1;
  else {
    const p = products.find((x) => x.id === id);
    cart.push({ ...p, qty: 1 });
  }
  updateCart();
}

function changeQty(id, d) {
  const item = cart.find((x) => x.id === id);
  if (!item) return;
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter((x) => x.id !== id);
  updateCart();
}

function updateCart() {
  cartCount.textContent = cart.reduce((s, i) => s + i.qty, 0);
  cartTotal.textContent = formatPKR(cart.reduce((s, i) => s + i.price * i.qty, 0));
  cartItems.innerHTML = cart.length
    ? cart.map((i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div><strong>${i.name}</strong><br><small>${formatPKR(i.price)} x ${i.qty}</small></div>
        <div>
          <button onclick="changeQty(${i.id},-1)">-</button>
          <span style="margin:0 6px;">${i.qty}</span>
          <button onclick="changeQty(${i.id},1)">+</button>
        </div>
      </div>`).join("")
    : "<p>Cart is empty.</p>";
}

function toggleCart(open) {
  cartDrawer.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
}

document.getElementById("cartBtn").addEventListener("click", () => toggleCart(true));
document.getElementById("closeCart").addEventListener("click", () => toggleCart(false));
overlay.addEventListener("click", () => toggleCart(false));
searchInput.addEventListener("input", renderProducts);

document.querySelectorAll(".exp-item").forEach((btn) => {
  btn.addEventListener("click", () => setCategory(btn.dataset.cat));
});

document.querySelectorAll("[data-jump-cat]").forEach((link) => {
  link.addEventListener("click", () => setCategory(link.dataset.jumpCat));
});

document.getElementById("whatsappOrderBtn").addEventListener("click", () => {
  if (!cart.length) return alert("Cart mein koi item add karein.");
  const name = document.getElementById("customerName").value.trim() || "Customer";
  const addr = document.getElementById("customerAddress").value.trim() || "Not provided";
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  let msg = "Salam VNE Store! Order details:\n\n";
  cart.forEach((i, idx) => { msg += `${idx + 1}. ${i.name} (x${i.qty}) - ${formatPKR(i.price * i.qty)}\n`; });
  msg += `\n*Total:* ${formatPKR(total)}\n*Name:* ${name}\n*Address:* ${addr}`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
});

renderBars();
renderProducts();
updateCart();
