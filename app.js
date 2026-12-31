const ADMIN_PASS = "vneadmin2027";
const WHATSAPP_NUMBER = "923000000000"; // Apna WhatsApp number daalein

const defaultCats = ["Networking", "Laptops & PCs", "GPUs & PCs", "CCTV", "POS & Software", "Accessories"];
const defaultProducts = [];

let products = JSON.parse(localStorage.getItem('vne_products')) || defaultProducts;
let savedCats = JSON.parse(localStorage.getItem('vne_categories')) || defaultCats;

// Products mein jitni categories use hui hain unhein bhi auto-collect karo
const productCats = products.map(p => p.cat).filter(Boolean);
const allCats = [...new Set([...savedCats, ...productCats])];

let cart = [];
let currentCat = 'All';

const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartDrawer = document.getElementById('cartDrawer');
const overlay = document.getElementById('overlay');

// 1. Auto-render Categories in EXPLORE PRODUCTS
function renderCategoryButtons() {
  const catBox = document.getElementById('categoryButtons');
  if (!catBox) return;

  catBox.innerHTML = [
    `<button class="exp-item ${currentCat === 'All' ? 'active' : ''}" data-cat="All">
       <span class="exp-icon">ALL</span><span>All Items</span>
     </button>`,
    ...allCats.map(c => {
      const icon = c.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || 'CAT';
      const isActive = currentCat.toLowerCase() === c.toLowerCase() ? 'active' : '';
      return `<button class="exp-item ${isActive}" data-cat="${c}">
                <span class="exp-icon">${icon}</span><span>${c}</span>
              </button>`;
    })
  ].join('');

  catBox.querySelectorAll('.exp-item').forEach(btn => {
    btn.addEventListener('click', () => {
      catBox.querySelectorAll('.exp-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCat = btn.dataset.cat;
      renderProducts();
    });
  });
}

// 2. Render Products
function renderProducts() {
  const q = searchInput ? searchInput.value.toLowerCase() : '';
  const filtered = products.filter(p => {
    const matchCat = currentCat === 'All' || (p.cat && p.cat.toLowerCase() === currentCat.toLowerCase());
    const matchQ = (p.name || '').toLowerCase().includes(q) ||
                   (p.desc || '').toLowerCase().includes(q) ||
                   (p.cat || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!productGrid) return;
  productGrid.innerHTML = filtered.map(p => `
    <article class="card">
      <div class="card-img-wrap">
        <img src="${p.img || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80'}" alt="${p.name}" loading="lazy" />
      </div>
      <span class="cat">${p.cat || ''}</span>
      <h3>${p.name}</h3>
      <p>${p.desc || ''}</p>
      <div class="card-foot">
        <strong>PKR ${Number(p.price).toLocaleString()}</strong>
        <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    </article>
  `).join('') || '<p style="color:#94a3b8;padding:20px;">Is category mein abhi koi product nahi hai.</p>';
}

// 3. Cart Logic
window.addToCart = (id) => {
  const item = products.find(p => p.id === id);
  if (!item) return;
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...item, qty: 1 });
  updateCartUI();
};

function updateCartUI() {
  if (cartCount) cartCount.textContent = cart.reduce((s, i) => s + i.qty, 0);
  if (cartTotal) cartTotal.textContent = 'PKR ' + cart.reduce((s, i) => s + i.price * i.qty, 0).toLocaleString();
  if (cartItems) {
    cartItems.innerHTML = cart.map(i => `
      <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:13px;">
        <div><strong>${i.name}</strong><br><small>x${i.qty} • PKR ${i.price.toLocaleString()}</small></div>
        <button onclick="removeFromCart(${i.id})" style="background:none;border:none;color:#ef4444;cursor:pointer;">&times;</button>
      </div>
    `).join('') || '<p style="color:#94a3b8;font-size:13px;">Cart is empty.</p>';
  }
}

window.removeFromCart = (id) => {
  cart = cart.filter(c => c.id !== id);
  updateCartUI();
};

if (searchInput) searchInput.addEventListener('input', renderProducts);

const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
if (cartBtn) cartBtn.onclick = () => { cartDrawer.classList.add('open'); overlay.classList.add('show'); };
if (closeCart) closeCart.onclick = () => { cartDrawer.classList.remove('open'); overlay.classList.remove('show'); };
if (overlay) overlay.onclick = () => {
  if (cartDrawer) cartDrawer.classList.remove('open');
  overlay.classList.remove('show');
};

const waBtn = document.getElementById('whatsappOrderBtn');
if (waBtn) {
  waBtn.onclick = () => {
    if (!cart.length) return alert('Cart is empty!');
    const name = document.getElementById('customerName').value || 'Customer';
    const addr = document.getElementById('customerAddress').value || 'Pakistan';
    const list = cart.map(i => `- ${i.name} (x${i.qty}) = PKR ${(i.price * i.qty).toLocaleString()}`).join('%0A');
    const total = cartTotal.textContent;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Order from ${name}%0AAddress: ${addr}%0A%0A${list}%0A%0ATotal: ${total}`, '_blank');
  };
}

// 4. Hero Slider
let slideIdx = 0;
const track = document.getElementById('slidesTrack');
const bars = document.getElementById('slideBars');
if (track && bars) {
  const slides = track.children;
  bars.innerHTML = '';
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
  const prev = document.getElementById('prevSlide');
  const next = document.getElementById('nextSlide');
  if (prev) prev.onclick = () => goSlide(slideIdx - 1);
  if (next) next.onclick = () => goSlide(slideIdx + 1);
  goSlide(0);
}

// Start
renderCategoryButtons();
renderProducts();
updateCartUI();
