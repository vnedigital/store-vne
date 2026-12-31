const ADMIN_PASS = "vneadmin2027"; // Apna password yahan change kar sakte hain
const WHATSAPP_NUMBER = "923000000000"; // Apna WhatsApp number daalein (92 ke sath)

const defaultProducts = [
  {
    id: 1,
    name: 'RTX Gaming Laptop 16"',
    cat: 'Laptops & PCs',
    price: 385000,
    desc: 'High-refresh panel, RGB keyboard, ready for gaming & dev.',
    img: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80'
  },
  {
    id: 2,
    name: 'RTX Graphics Card 12GB',
    cat: 'GPUs & PCs',
    price: 215000,
    desc: 'Dual-fan OC edition for 1440p gaming and render rig.',
    img: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&q=80'
  },
  {
    id: 3,
    name: 'Tiandy 2MP IP CCTV Camera',
    cat: 'CCTV',
    price: 7500,
    desc: 'Night vision outdoor bullet camera with PoE support.',
    img: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=600&q=80'
  },
  {
    id: 4,
    name: '8-Channel PoE NVR Kit',
    cat: 'CCTV',
    price: 27500,
    desc: 'Reliable NVR recorder for office and shop security.',
    img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80'
  },
  {
    id: 5,
    name: 'Gigabit 8-Port Network Switch',
    cat: 'Networking',
    price: 6800,
    desc: 'High-speed unmanaged LAN switch for office setups.',
    img: 'https://images.unsplash.com/photo-1544197151-b92676177a8c?w=600&q=80'
  },
  {
    id: 6,
    name: 'VNE Retail & POS Software',
    cat: 'POS & Software',
    price: 25000,
    desc: 'Desktop + Web billing, stock & invoice system.',
    img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80'
  },
  {
    id: 7,
    name: 'Thermal Receipt Printer 80mm',
    cat: 'Accessories',
    price: 14500,
    desc: 'Fast USB + LAN billing printer for POS counters.',
    img: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&q=80'
  }
];

let products = JSON.parse(localStorage.getItem('vne_products')) || defaultProducts;
let cart = [];
let currentCat = 'All';

const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');

function saveProducts() {
  localStorage.setItem('vne_products', JSON.stringify(products));
}

function renderProducts() {
  const q = searchInput.value.toLowerCase();
  const filtered = products.filter(p => {
    const matchCat = currentCat === 'All' || p.cat === currentCat;
    const matchQ = p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  productGrid.innerHTML = filtered.map(p => `
    <article class="card">
      <div class="card-img-wrap">
        <img src="${p.img || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80'}" alt="${p.name}" loading="lazy" />
      </div>
      <span class="cat">${p.cat}</span>
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <div class="card-foot">
        <strong>PKR ${Number(p.price).toLocaleString()}</strong>
        <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    </article>
  `).join('');
}

window.addToCart = (id) => {
  const item = products.find(p => p.id === id);
  if (!item) return;
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...item, qty: 1 });
  updateCartUI();
};

function updateCartUI() {
  cartCount.textContent = cart.reduce((s, i) => s + i.qty, 0);
  cartTotal.textContent = 'PKR ' + cart.reduce((s, i) => s + i.price * i.qty, 0).toLocaleString();
  cartItems.innerHTML = cart.map(i => `
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px;">
      <div><strong>${i.name}</strong><br><small>x${i.qty} • PKR ${i.price.toLocaleString()}</small></div>
      <button onclick="removeFromCart(${i.id})" style="background:none;border:none;color:#ef4444;cursor:pointer;">&times;</button>
    </div>
  `).join('') || '<p style="color:#94a3b8;font-size:13px;">Cart is empty.</p>';
}

window.removeFromCart = (id) => {
  cart = cart.filter(c => c.id !== id);
  updateCartUI();
};

// Category & Search
document.querySelectorAll('.exp-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.exp-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCat = btn.dataset.cat;
    renderProducts();
  });
});
searchInput.addEventListener('input', renderProducts);

// Cart Drawer
document.getElementById('cartBtn').onclick = () => { cartDrawer.classList.add('open'); overlay.classList.add('show'); };
document.getElementById('closeCart').onclick = () => { cartDrawer.classList.remove('open'); overlay.classList.remove('show'); };
overlay.onclick = () => {
  cartDrawer.classList.remove('open');
  adminModal.classList.remove('open');
  overlay.classList.remove('show');
};

document.getElementById('whatsappOrderBtn').onclick = () => {
  if (!cart.length) return alert('Cart is empty!');
  const name = document.getElementById('customerName').value || 'Customer';
  const addr = document.getElementById('customerAddress').value || 'Pakistan';
  const list = cart.map(i => `- ${i.name} (x${i.qty}) = PKR ${(i.price * i.qty).toLocaleString()}`).join('%0A');
  const total = cartTotal.textContent;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Order from ${name}%0AAddress: ${addr}%0A%0A${list}%0A%0ATotal: ${total}`, '_blank');
};

// Hero Slider
let slideIdx = 0;
const track = document.getElementById('slidesTrack');
const slides = track.children;
const bars = document.getElementById('slideBars');
for (let i = 0; i < slides.length; i++) {
  const b = document.createElement('button');
  b.onclick = () => goSlide(i);
  bars.appendChild(b);
}
function goSlide(i) {
  slideIdx = (i + slides.length) % slides.length;
  track.style.transform = `translateX(-${slideIdx * 100}%)`;
  [...bars.children].forEach((b, idx) => b.classList.toggle('active', idx === slideIdx));
}
document.getElementById('prevSlide').onclick = () => goSlide(slideIdx - 1);
document.getElementById('nextSlide').onclick = () => goSlide(slideIdx + 1);
goSlide(0);

// ================= HIDDEN ADMIN PANEL =================
const adminModal = document.getElementById('adminModal');
const adminLoginView = document.getElementById('adminLoginView');
const adminDashView = document.getElementById('adminDashView');
const adminProductList = document.getElementById('adminProductList');

function openAdminModal() {
  adminModal.classList.add('open');
  overlay.classList.add('show');
}
document.getElementById('closeAdmin').onclick = () => {
  adminModal.classList.remove('open');
  overlay.classList.remove('show');
};

// Trigger 1: URL ?admin=1
if (new URLSearchParams(window.location.search).get('admin') === '1') {
  openAdminModal();
}
// Trigger 2: Ctrl + Shift + A
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
    e.preventDefault();
    openAdminModal();
  }
});

document.getElementById('adminLoginBtn').onclick = () => {
  const val = document.getElementById('adminPasswordInput').value;
  if (val === ADMIN_PASS) {
    adminLoginView.style.display = 'none';
    adminDashView.style.display = 'block';
    renderAdminList();
  } else {
    document.getElementById('adminError').textContent = 'Wrong password!';
  }
};

function renderAdminList() {
  adminProductList.innerHTML = products.map(p => `
    <div class="admin-item">
      <div><strong>${p.name}</strong><br><small style="color:#94a3b8;">${p.cat} • PKR ${Number(p.price).toLocaleString()}</small></div>
      <button class="admin-del-btn" onclick="deleteProduct(${p.id})">Delete</button>
    </div>
  `).join('');
}

window.deleteProduct = (id) => {
  if (!confirm('Delete this product?')) return;
  products = products.filter(p => p.id !== id);
  saveProducts();
  renderProducts();
  renderAdminList();
};

document.getElementById('addProductForm').onsubmit = (e) => {
  e.preventDefault();
  const newProd = {
    id: Date.now(),
    name: document.getElementById('pName').value.trim(),
    cat: document.getElementById('pCat').value,
    price: Number(document.getElementById('pPrice').value),
    img: document.getElementById('pImage').value.trim(),
    desc: document.getElementById('pDesc').value.trim()
  };
  products.unshift(newProd);
  saveProducts();
  renderProducts();
  renderAdminList();
  e.target.reset();
  alert('Product added successfully!');
};

renderProducts();
updateCartUI();
