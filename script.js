(function () {
  const PRODUCTS_URL = 'products.json';
  const STORAGE_KEYS = {
    cart: 'aurelio_cart',
    wishlist: 'aurelio_wishlist',
    newsletter: 'aurelio_newsletter_emails'
  };

  // -------- Utilities --------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function formatPrice(value) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(value);
    } catch (_) {
      return `$${value.toFixed(2)}`;
    }
  }

  async function fetchProducts() {
    if (window.__AURELIO_PRODUCTS__) return window.__AURELIO_PRODUCTS__;
    const res = await fetch(PRODUCTS_URL);
    const data = await res.json();
    window.__AURELIO_PRODUCTS__ = data;
    return data;
  }

  function getCart() {
    const raw = localStorage.getItem(STORAGE_KEYS.cart);
    return raw ? JSON.parse(raw) : [];
  }
  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    updateCartCount();
  }
  function getWishlist() {
    const raw = localStorage.getItem(STORAGE_KEYS.wishlist);
    return raw ? JSON.parse(raw) : [];
  }
  function saveWishlist(w) {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(w));
  }
  function isWishlisted(id) {
    return getWishlist().includes(id);
  }
  function toggleWishlist(id) {
    const list = getWishlist();
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1); else list.push(id);
    saveWishlist(list);
    return list.includes(id);
  }

  function cartItemKey(id, variant) {
    if (!variant) return id;
    const { size, material } = variant;
    return `${id}|${size || ''}|${material || ''}`;
  }

  function addToCart(productId, quantity = 1, variant = {}) {
    const cart = getCart();
    const key = cartItemKey(productId, variant);
    const existing = cart.find((c) => c.key === key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ key, productId, quantity, variant });
    }
    saveCart(cart);
    showToast('Added to cart');
  }

  function updateCartItemQuantity(key, qty) {
    const cart = getCart();
    const item = cart.find((c) => c.key === key);
    if (!item) return;
    item.quantity = Math.max(1, qty);
    saveCart(cart);
  }

  function removeCartItem(key) {
    const cart = getCart();
    const idx = cart.findIndex((c) => c.key === key);
    if (idx >= 0) {
      cart.splice(idx, 1);
      saveCart(cart);
    }
  }

  async function findProductById(id) {
    const products = await fetchProducts();
    return products.find((p) => p.id === id);
  }

  function updateCartCount() {
    const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
    const el = $('.cart-badge');
    if (el) el.textContent = String(count);
  }

  function showToast(message) {
    let container = $('#toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.position = 'fixed';
      container.style.bottom = '20px';
      container.style.right = '20px';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '8px';
      container.style.zIndex = '1000';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.background = 'white';
    toast.style.border = '1px solid #000';
    toast.style.padding = '10px 12px';
    toast.style.borderRadius = '8px';
    toast.style.boxShadow = '0 6px 18px rgba(0,0,0,0.15)';
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }

  // -------- Renderers --------
  async function renderFeaturedProducts() {
    const mount = $('#featured-products');
    if (!mount) return;
    const products = (await fetchProducts()).slice(0, 4);
    mount.innerHTML = products.map(renderProductCard).join('');
    bindCardActions(mount);
  }

  function renderProductCard(product) {
    const wishActive = isWishlisted(product.id) ? 'active' : '';
    return `
      <div class="product-card" data-id="${product.id}">
        <div class="product-media">
          <img src="${product.image}" alt="${product.name}">
          <button class="wishlist-btn ${wishActive}" aria-label="Wishlist">❤</button>
        </div>
        <div class="product-info">
          <h4>${product.name}</h4>
          <div class="muted">${capitalize(product.category)}</div>
          <div class="price">${formatPrice(product.price)}</div>
          <div class="card-actions">
            <a class="btn" href="product.html?id=${encodeURIComponent(product.id)}">View Details</a>
            <button class="btn btn-primary add-to-cart">Add to Cart</button>
          </div>
        </div>
      </div>
    `;
  }

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  async function renderAllProducts() {
    const grid = $('#shop-grid');
    if (!grid) return;
    const products = await fetchProducts();
    grid.innerHTML = products.map(renderProductCard).join('');
    bindCardActions(grid);
  }

  function bindCardActions(root) {
    $$('.product-card', root).forEach((card) => {
      const id = card.getAttribute('data-id');
      const addBtn = $('.add-to-cart', card);
      if (addBtn) addBtn.addEventListener('click', () => addToCart(id, 1, {}));
      const wishBtn = $('.wishlist-btn', card);
      if (wishBtn) wishBtn.addEventListener('click', () => {
        const active = toggleWishlist(id);
        wishBtn.classList.toggle('active', active);
      });
    });
  }

  async function renderProductDetailPage() {
    const mount = $('#product-detail');
    if (!mount) return;
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!id) {
      mount.innerHTML = '<p>Product not found.</p>';
      return;
    }
    const product = await findProductById(id);
    if (!product) {
      mount.innerHTML = '<p>Product not found.</p>';
      return;
    }
    const wishActive = isWishlisted(product.id) ? 'active' : '';
    mount.innerHTML = `
      <div class="product-detail">
        <div class="detail-media">
          <img src="${product.image}" alt="${product.name}">
        </div>
        <div class="detail-info">
          <h2>${product.name}</h2>
          <div class="muted">${capitalize(product.category)}</div>
          <div class="price" style="margin: 10px 0;">${formatPrice(product.price)}</div>
          <p>${product.description}</p>
          <div class="variant-row">
            <select id="variant-size">
              ${(product.variants?.sizes?.length ? product.variants.sizes : ['Standard']).map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
            <select id="variant-material">
              ${(product.variants?.materials?.length ? product.variants.materials : ['Standard']).map(m => `<option value="${m}">${m}</option>`).join('')}
            </select>
          </div>
          <div class="variant-row">
            <input class="qty-input" id="qty" type="number" value="1" min="1"/>
            <div style="display:flex; gap:10px;">
              <button class="btn btn-primary" id="add-to-cart-detail">Add to Cart</button>
              <button class="btn wishlist-btn ${wishActive}" id="wishlist-detail">❤</button>
            </div>
          </div>
        </div>
      </div>
      <section>
        <div class="section-title">
          <h3>You may also like</h3>
        </div>
        <div class="product-grid" id="recommend-grid"></div>
      </section>
    `;

    $('#add-to-cart-detail').addEventListener('click', () => {
      const size = $('#variant-size').value;
      const material = $('#variant-material').value;
      const qty = Math.max(1, parseInt($('#qty').value || '1', 10));
      addToCart(product.id, qty, { size, material });
    });
    $('#wishlist-detail').addEventListener('click', (e) => {
      const active = toggleWishlist(product.id);
      e.currentTarget.classList.toggle('active', active);
    });

    // Recommendations
    const products = await fetchProducts();
    const recs = products.filter(p => p.id !== product.id && (p.category === product.category)).slice(0, 4);
    const recGrid = $('#recommend-grid');
    recGrid.innerHTML = (recs.length ? recs : products.filter(p => p.id !== product.id).slice(0, 4))
      .map(renderProductCard).join('');
    bindCardActions(recGrid);
  }

  async function renderCartPage() {
    const table = $('#cart-table');
    if (!table) return;
    const products = await fetchProducts();
    const cart = getCart();
    if (cart.length === 0) {
      table.outerHTML = '<p>Your cart is empty.</p>';
      $('.cart-summary').style.display = 'none';
      return;
    }
    const rows = await Promise.all(cart.map(async (item) => {
      const product = products.find(p => p.id === item.productId);
      const variantText = [item.variant?.size, item.variant?.material].filter(Boolean).join(' / ');
      const subtotal = (product.price * item.quantity);
      return `
        <tr data-key="${item.key}">
          <td style="width:60px;"><img src="${product.image}" alt="${product.name}"></td>
          <td>
            <div style="font-weight:700">${product.name}</div>
            <div class="muted" style="font-size:13px">${variantText || 'Standard'}</div>
          </td>
          <td>${formatPrice(product.price)}</td>
          <td>
            <input type="number" class="qty-input" min="1" value="${item.quantity}">
          </td>
          <td>${formatPrice(subtotal)}</td>
          <td><button class="btn" data-remove>Remove</button></td>
        </tr>
      `;
    }));
    $('#cart-body').innerHTML = rows.join('');
    updateTotals();

    // Bind events
    $$('#cart-body tr').forEach((row) => {
      const key = row.getAttribute('data-key');
      const input = $('.qty-input', row);
      input.addEventListener('change', () => {
        const qty = Math.max(1, parseInt(input.value || '1', 10));
        updateCartItemQuantity(key, qty);
        renderCartPage();
      });
      $('[data-remove]', row).addEventListener('click', () => {
        removeCartItem(key);
        renderCartPage();
      });
    });

    function updateTotals() {
      const cartNow = getCart();
      let subtotal = 0;
      cartNow.forEach((item) => {
        const p = products.find(pp => pp.id === item.productId);
        if (p) subtotal += p.price * item.quantity;
      });
      const shipping = subtotal > 0 ? 0 : 0;
      const tax = +(subtotal * 0.08).toFixed(2);
      const total = subtotal + tax + shipping;
      $('#subtotal').textContent = formatPrice(subtotal);
      $('#tax').textContent = formatPrice(tax);
      $('#total').textContent = formatPrice(total);
    }

    const checkoutBtn = $('#checkout-btn');
    checkoutBtn.addEventListener('click', () => {
      alert('Checkout is a demo. Implement backend to process orders.');
    });
  }

  // -------- Filters & Search on Shop --------
  async function initShopFilters() {
    const grid = $('#shop-grid');
    if (!grid) return;
    const products = await fetchProducts();
    const searchInput = $('#search');
    const categorySelect = $('#category');
    const priceMin = $('#price-min');
    const priceMax = $('#price-max');

    const categories = Array.from(new Set(products.map(p => p.category)));
    categorySelect.innerHTML = ['<option value="all">All</option>']
      .concat(categories.map(c => `<option value="${c}">${capitalize(c)}</option>`)).join('');

    function applyFilters() {
      const q = (searchInput.value || '').toLowerCase();
      const cat = categorySelect.value;
      const min = parseFloat(priceMin.value || '0');
      const max = parseFloat(priceMax.value || '999999');
      const filtered = products.filter(p => {
        const matchesQ = !q || [p.name, p.description, p.category].join(' ').toLowerCase().includes(q);
        const matchesC = cat === 'all' || p.category === cat;
        const matchesP = p.price >= min && p.price <= max;
        return matchesQ && matchesC && matchesP;
      });
      grid.innerHTML = filtered.map(renderProductCard).join('') || '<p>No products found.</p>';
      bindCardActions(grid);
    }

    [searchInput, categorySelect, priceMin, priceMax].forEach(el => el.addEventListener('input', applyFilters));
    renderAllProducts();
  }

  // -------- Newsletter & Contact --------
  function initNewsletter() {
    const form = $('#newsletter-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = String($('#newsletter-email').value || '').trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Enter a valid email');
        return;
      }
      const raw = localStorage.getItem(STORAGE_KEYS.newsletter);
      const list = raw ? JSON.parse(raw) : [];
      if (!list.includes(email)) list.push(email);
      localStorage.setItem(STORAGE_KEYS.newsletter, JSON.stringify(list));
      form.reset();
      showToast('Subscribed!');
    });
  }

  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = String($('#contact-name').value || '').trim();
      const email = String($('#contact-email').value || '').trim();
      const message = String($('#contact-message').value || '').trim();
      if (!name || !email || !message) return showToast('Please complete all fields');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Enter a valid email');
      showToast('Message sent! (demo)');
      form.reset();
    });
  }

  // -------- Nav --------
  function initNav() {
    updateCartCount();
    const path = location.pathname.split('/').pop();
    $$('.nav-links a').forEach((a) => {
      const href = a.getAttribute('href');
      if ((path === '' && href === 'index.html') || path === href) a.classList.add('active');
      if (path === '' && href === 'index.html' && location.pathname.endsWith('/')) a.classList.add('active');
    });
  }

  // -------- Boot --------
  document.addEventListener('DOMContentLoaded', () => {
    initNav();
    renderFeaturedProducts();
    renderAllProducts();
    renderProductDetailPage();
    renderCartPage();
    initShopFilters();
    initNewsletter();
    initContactForm();
  });
})();

