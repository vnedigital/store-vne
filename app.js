// Apna WhatsApp number yahan dalein (92 ke saath, bina + ya spaces)
const WHATSAPP_NUMBER = "923001234567";

// Yahan aap apne products add/edit kar sakte hain
const products = [
  {
    id: 1,
    name: "Tiandy 2MP IP CCTV Camera",
    category: "CCTV",
    price: 7500,
    desc: "Night vision outdoor bullet camera with PoE support."
  },
  {
    id: 2,
    name: "8-Channel PoE NVR Kit",
    category: "CCTV",
    price: 22500,
    desc: "Reliable NVR recorder for office and shop security."
  },
  {
    id: 3,
    name: "Gigabit 8-Port Network Switch",
    category: "Networking",
    price: 6800,
    desc: "High-speed unmanaged LAN switch for office setups."
  },
  {
    id: 4,
    name: "Cat6 Pure Copper Cable (Roll)",
    category: "Networking",
    price: 18500,
    desc: "305m structured cabling roll for stable networking."
  },
  {
    id: 5,
    name: "VNE Retail & POS Software",
    category: "POS & Software",
    price: 25000,
    desc: "Desktop + Web billing, stock & invoice system."
  },
  {
    id: 6,
    name: "Thermal Receipt Printer 80mm",
    category: "Accessories",
    price: 14500,
    desc: "Fast USB + LAN billing printer for POS counters."
  }
];

let cart = [];
let activeCategory = "All";

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const searchInput = document.getElementById("searchInput");

function formatPKR(amount) {
  return "PKR " + amount.toLocaleString("en-PK");
}

function renderProducts() {
  const query = searchInput.value.toLowerCase().trim();
  const filtered = products.filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchSearch =
      p.name.toLowerCase().includes(query) ||
      p.desc.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = "<p>No products found.</p>";
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (p) => `
      <div class="card">
        <div>
          <span class="card-badge">${p.category}</span>
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
        </div>
        <div class="card-bottom">
          <span class="price">${formatPKR(p.price)}</span>
          <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    `
    )
    .join("");
}

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = products.find((p) => p.id === id);
    cart.push({ ...product, qty: 1 });
  }
  updateCart();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  updateCart();
}

function updateCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalQty;
  cartTotal.textContent = formatPKR(totalPrice);

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br />
          <small>${formatPKR(item.price)} x ${item.qty}</small>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

function toggleCart(open) {
  cartDrawer.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
}

document.getElementById("cartBtn").addEventListener("click", () => toggleCart(true));
document.getElementById("closeCart").addEventListener("click", () => toggleCart(false));
overlay.addEventListener("click", () => toggleCart(false));
searchInput.addEventListener("input", renderProducts);

document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.cat;
    renderProducts();
  });
});

document.getElementById("whatsappOrderBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Please add at least one item to your cart.");
    return;
  }
  const name = document.getElementById("customerName").value.trim() || "Customer";
  const address = document.getElementById("customerAddress").value.trim() || "Not provided";
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  let message = `Salam VNE Store! Mujhe ye order place karna hai:\n\n`;
  cart.forEach((item, idx) => {
    message += `${idx + 1}. ${item.name} (x${item.qty}) - ${formatPKR(item.price * item.qty)}\n`;
  });
  message += `\n*Total: ${formatPKR(totalPrice)}*`;
  message += `\n*Name:* ${name}`;
  message += `\n*Address:* ${address}`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
});

renderProducts();
updateCart();
