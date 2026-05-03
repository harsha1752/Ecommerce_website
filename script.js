// State
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartToggle = document.getElementById('cart-toggle');
const closeCart = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartBadge = document.getElementById('cart-badge');
const totalPriceEl = document.getElementById('total-price');
const productModal = document.getElementById('product-modal');
const modalBody = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal');
const header = document.getElementById('main-header');
const scrollTopBtn = document.getElementById('scroll-top');

// Mobile Menu
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');

// Initialize
function init() {
  products = [
    {
      id: 1,
      title: "Alpha Wireless Headphones",
      price: 299.99,
      category: "audio",
      image: "assets/product_headphones.png",
      rating: 4.8,
      description: "Experience premium sound with industry-leading noise cancellation. The ergonomic design ensures all-day comfort whether you're commuting or purely relaxing.",
    },
    {
      id: 2,
      title: "Zenith Smartwatch Pro",
      price: 199.99,
      category: "wearable",
      image: "assets/product_watch.png",
      rating: 4.7,
      description: "Track your fitness, monitor heart rate, and stay connected on the go with an OLED display and a battery that lasts up to 7 days.",
    },
    {
      id: 3,
      title: "Nomad Commuter Backpack",
      price: 129.99,
      category: "accessories",
      image: "assets/product_backpack.png",
      rating: 4.9,
      description: "Weather-resistant, minimal design featuring a padded laptop sleeve, hidden compartments, and ergonomic straps for ultimate comfort.",
    }
  ];

  renderProducts(products);
  updateCartUI();
  setupEventListeners();
}

// Render Products
function renderProducts(productsToRender) {
  productGrid.innerHTML = '';
  
  if(productsToRender.length === 0) {
    productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-light); font-size: 1.1rem;">No products found matching your criteria.</p>';
    return;
  }

  productsToRender.forEach(product => {
    const stars = renderStars(product.rating);
    const card = document.createElement('div');
    card.classList.add('product-card');
    card.innerHTML = `
      <div class="img-wrapper">
        <img src="${product.image}" alt="${product.title}" class="product-img" onclick="openModal(${product.id})">
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title" onclick="openModal(${product.id})">${product.title}</h3>
        <div class="product-rating">${stars}</div>
        <div class="product-bottom">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="btn-add" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

// Generate stars HTML
function renderStars(rating) {
  let starsHtml = '';
  for(let i=1; i<=5; i++) {
    if(i <= Math.round(rating)) {
      starsHtml += '<i class="ph-fill ph-star" style="color: #fbbf24;"></i>';
    } else {
      starsHtml += '<i class="ph ph-star" style="color: #cbd5e1;"></i>';
    }
  }
  return starsHtml;
}

// Modal Logic
window.openModal = function(productId) {
  const product = products.find(p => p.id === productId);
  if(!product) return;

  modalBody.innerHTML = `
    <div class="modal-img-container">
      <img src="${product.image}" alt="${product.title}">
    </div>
    <div class="modal-info">
      <h2>${product.title}</h2>
      <div class="product-rating" style="margin-bottom: 16px;">${renderStars(product.rating)} <span style="color: var(--text-light); font-size: 0.9rem; margin-left: 8px;">(${product.rating})</span></div>
      <p class="product-price" style="font-size: 1.75rem; margin-bottom: 24px;">$${product.price.toFixed(2)}</p>
      <p class="modal-desc">${product.description}</p>
      <button class="btn btn-primary" style="width: 100%; font-size: 1.1rem; padding: 16px;" onclick="addToCart(${product.id}); closeModal();">
        <i class="ph ph-shopping-cart" style="margin-right: 8px; font-size: 1.25rem;"></i> Add to Cart
      </button>
    </div>
  `;
  
  productModal.classList.add('show');
  cartOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}

window.closeModal = function() {
  productModal.classList.remove('show');
  if(!cartSidebar.classList.contains('open')) {
    cartOverlay.classList.remove('show');
    document.body.style.overflow = '';
  }
}

// Cart Logic
window.addToCart = function(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  
  if(existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({...product, qty: 1});
  }
  
  saveCart();
  updateCartUI();
  
  // Visual feedback
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}

window.removeFromCart = function(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

window.changeQty = function(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if(!item) return;
  
  item.qty += delta;
  if(item.qty <= 0) {
    removeFromCart(productId);
  } else {
    saveCart();
    updateCartUI();
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
  // Update Badge
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalItems;
  
  // Update Items List
  cartItemsContainer.innerHTML = '';
  
  if(cart.length === 0) {
    cartItemsContainer.innerHTML = \`
      <div style="text-align:center; padding: 40px 20px;">
        <i class="ph ph-shopping-cart" style="font-size: 4rem; color: var(--border-color); margin-bottom: 16px;"></i>
        <p style="color: var(--text-light); font-size: 1.1rem;">Your cart is empty.</p>
        <button class="btn btn-primary" style="margin-top: 24px; width: 100%;" onclick="closeCartSidebar()">Continue Shopping</button>
      </div>\`;
    totalPriceEl.textContent = '$0.00';
    return;
  }

  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
    const div = document.createElement('div');
    div.classList.add('cart-item');
    div.innerHTML = \`
      <img src="\${item.image}" alt="\${item.title}">
      <div class="item-details">
        <h4 class="item-title">\${item.title}</h4>
        <div class="item-price">$\${item.price.toFixed(2)}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(\${item.id}, -1)">-</button>
          <span>\${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(\${item.id}, 1)">+</button>
          <button class="remove-btn" onclick="removeFromCart(\${item.id})">Remove</button>
        </div>
      </div>
    \`;
    cartItemsContainer.appendChild(div);
  });
  
  totalPriceEl.textContent = \`$\${total.toFixed(2)}\`;
}

window.closeCartSidebar = function() {
  cartSidebar.classList.remove('open');
  if(!productModal.classList.contains('show')) {
    cartOverlay.classList.remove('show');
    document.body.style.overflow = '';
  }
}

// Event Listeners setup
function setupEventListeners() {
  // Cart toggle
  cartToggle.addEventListener('click', () => {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  });

  closeCart.addEventListener('click', closeCartSidebar);

  cartOverlay.addEventListener('click', () => {
    closeCartSidebar();
    closeModal();
  });

  closeModalBtn.addEventListener('click', closeModal);

  // Mobile Menu (Simple toggle inline)
  mobileMenuBtn.addEventListener('click', () => {
    if(navLinks.style.display === 'flex') {
      navLinks.style.display = 'none';
    } else {
      navLinks.style.display = 'flex';
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'absolute';
      navLinks.style.top = '70px';
      navLinks.style.left = '0';
      navLinks.style.width = '100%';
      navLinks.style.backgroundColor = 'white';
      navLinks.style.padding = '20px';
      navLinks.style.borderBottom = '1px solid var(--border-color)';
    }
  });

  // Filter & Search
  searchInput.addEventListener('input', handleFilter);
  categoryFilter.addEventListener('change', handleFilter);

  // Scroll logic
  window.addEventListener('scroll', () => {
    if(window.scrollY > 50) {
      header.classList.add('scrolled');
      scrollTopBtn.classList.add('show');
    } else {
      header.classList.remove('scrolled');
      scrollTopBtn.classList.remove('show');
    }
  });

  // Scroll top
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function handleFilter() {
  const searchTerm = searchInput.value.toLowerCase();
  const category = categoryFilter.value;

  const filtered = products.filter(product => {
    const matchSearch = product.title.toLowerCase().includes(searchTerm) || product.description.toLowerCase().includes(searchTerm);
    const matchCategory = category === 'all' || product.category === category;
    return matchSearch && matchCategory;
  });

  renderProducts(filtered);
}

// Run init
init();
