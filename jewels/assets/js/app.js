(function() {
  // Currency formatter
  function formatCurrency(amount) {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount);
    } catch (e) {
      return '$' + Number(amount || 0).toFixed(2);
    }
  }
  window.formatCurrency = formatCurrency;

  // Sample product catalog (10 items)
  const products = [
    {
      id: 'p1',
      name: 'Monaco Gold Watch',
      category: 'watch',
      price: 799.00,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Swiss movement in a brushed gold body with sapphire crystal.'
    },
    {
      id: 'p2',
      name: 'Aegean Silver Chain',
      category: 'chain',
      price: 199.00,
      imageUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef0c9a?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Sterling silver Cuban link chain with a secure clasp.'
    },
    {
      id: 'p3',
      name: 'Eternal Knot Ring',
      category: 'ring',
      price: 149.00,
      imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: '14k gold knot ring symbolizing timeless bonds.'
    },
    {
      id: 'p4',
      name: 'Aurora Diamond Bracelet',
      category: 'bracelet',
      price: 1299.00,
      imageUrl: 'https://images.unsplash.com/photo-1603566234499-09a8e1a6981a?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'A row of brilliant-cut diamonds set in white gold.'
    },
    {
      id: 'p5',
      name: 'Onyx Signet Ring',
      category: 'ring',
      price: 229.00,
      imageUrl: 'https://images.unsplash.com/photo-1617038260897-41a10163504d?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Bold onyx centerpiece with a hand-polished band.'
    },
    {
      id: 'p6',
      name: 'Starlight Tennis Bracelet',
      category: 'bracelet',
      price: 899.00,
      imageUrl: 'https://images.unsplash.com/photo-1620012253295-9d29800751b2?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Elegant round-cut stones arranged in a classic line.'
    },
    {
      id: 'p7',
      name: 'Heritage Pocket Watch',
      category: 'watch',
      price: 499.00,
      imageUrl: 'https://images.unsplash.com/photo-1456327102063-fb5054efe647?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Vintage-inspired pocket watch with ornate engravings.'
    },
    {
      id: 'p8',
      name: 'Serpentine Gold Chain',
      category: 'chain',
      price: 279.00,
      imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Fluid 18k gold chain with a silky drape.'
    },
    {
      id: 'p9',
      name: 'Pearl Drop Earrings',
      category: 'earring',
      price: 179.00,
      imageUrl: 'https://images.unsplash.com/photo-1520961683740-2eeaad7c3fe8?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Classic freshwater pearls suspended on gold hooks.'
    },
    {
      id: 'p10',
      name: 'Sapphire Halo Pendant',
      category: 'pendant',
      price: 349.00,
      imageUrl: 'https://images.unsplash.com/photo-1617038260872-6c8768b93a57?auto=format&fit=crop&w=900&q=60',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      description: 'Deep blue sapphire framed by a halo of stones.'
    }
  ];

  function getProductById(id) {
    return products.find(p => p.id === id);
  }
  window.Jewels = { products, getProductById };

  function updateCartCount() {
    const el = document.getElementById('cart-count');
    if (!el || !window.Cart) return;
    el.textContent = window.Cart.getCount();
  }
  window.updateCartCount = updateCartCount;

  function renderProductsGrid() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    grid.innerHTML = '';
    products.forEach(product => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <a href="product.html?id=${product.id}" class="card-media">
          <video src="${product.videoUrl}" muted playsinline preload="metadata" poster="${product.imageUrl}"></video>
        </a>
        <div class="card-body">
          <h3 class="card-title">${product.name}</h3>
          <div class="card-meta">${product.category}</div>
          <div class="card-actions">
            <div class="price">${formatCurrency(product.price)}</div>
            <button class="btn btn-add" data-id="${product.id}">Add</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('.btn-add').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const product = getProductById(id);
        if (product && window.Cart) {
          window.Cart.addItem(product, 1);
          updateCartCount();
        }
      });
    });
  }

  function renderProductDetail() {
    const container = document.getElementById('product-detail');
    if (!container) return;
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    const product = getProductById(id);
    if (!product) {
      container.innerHTML = '<p class="muted">Product not found.</p>';
      return;
    }
    container.innerHTML = `
      <div class="container">
        <div class="product-detail">
          <div class="grid">
            <div class="media">
              <video src="${product.videoUrl}" controls playsinline poster="${product.imageUrl}"></video>
            </div>
            <div>
              <h1 class="title">${product.name}</h1>
              <div class="muted" style="margin-bottom:8px;">${product.category}</div>
              <div style="font-size:24px; font-weight:700; margin-bottom:12px;">${formatCurrency(product.price)}</div>
              <p style="margin-bottom:16px;">${product.description}</p>
              <div style="display:flex; gap:8px; align-items:center;">
                <label for="qty" class="sr-only">Quantity</label>
                <input id="qty" class="qty-input" type="number" min="1" value="1">
                <button id="add-to-cart" class="btn btn-checkout">Add to Cart</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const qtyInput = document.getElementById('qty');
    const addBtn = document.getElementById('add-to-cart');
    addBtn.addEventListener('click', () => {
      const qty = Math.max(1, Number(qtyInput.value) || 1);
      if (window.Cart) window.Cart.addItem(product, qty);
      updateCartCount();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    updateCartCount();
    if (page === 'home') {
      renderProductsGrid();
    } else if (page === 'product') {
      renderProductDetail();
    }
  });
})();
