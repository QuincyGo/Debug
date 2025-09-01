// Basic cart management stored in localStorage
(function() {
  const STORAGE_KEY = 'jewels_cart_v1';

  function readCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Failed to parse cart', e);
      return [];
    }
  }

  function writeCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    return cart;
  }

  function findIndexById(cart, productId) {
    return cart.findIndex(item => item.id === productId);
  }

  function getCount(cart) {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getTotal(cart) {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  window.Cart = {
    getItems() {
      return readCart();
    },
    setItems(items) {
      return writeCart(items);
    },
    clear() {
      writeCart([]);
    },
    addItem(product, qty = 1) {
      const cart = readCart();
      const index = findIndexById(cart, product.id);
      if (index >= 0) {
        cart[index].qty += qty;
      } else {
        cart.push({ id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, qty });
      }
      writeCart(cart);
      return cart;
    },
    removeItem(productId) {
      const cart = readCart().filter(item => item.id !== productId);
      writeCart(cart);
      return cart;
    },
    updateQty(productId, qty) {
      const cart = readCart();
      const index = findIndexById(cart, productId);
      if (index >= 0) {
        cart[index].qty = Math.max(1, Number(qty) || 1);
        writeCart(cart);
      }
      return cart;
    },
    getCount() {
      return getCount(readCart());
    },
    getTotal() {
      return getTotal(readCart());
    }
  };

  // Rendering for cart page
  function renderCartPage() {
    const container = document.getElementById('cart-items');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryTotal = document.getElementById('summary-total');
    const checkoutBtn = document.getElementById('proceed-checkout');
    if (!container) return;

    const items = window.Cart.getItems();
    container.innerHTML = '';

    if (items.length === 0) {
      container.innerHTML = '<p class="muted">Your cart is empty.</p>';
      if (summarySubtotal) summarySubtotal.textContent = window.formatCurrency ? window.formatCurrency(0) : '$0.00';
      if (summaryTotal) summaryTotal.textContent = window.formatCurrency ? window.formatCurrency(0) : '$0.00';
      if (checkoutBtn) checkoutBtn.setAttribute('disabled', 'disabled');
      return;
    }

    items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${item.imageUrl}" alt="${item.name}">
        <div>
          <div class="name">${item.name}</div>
          <div class="muted">${window.formatCurrency ? window.formatCurrency(item.price) : ('$' + item.price.toFixed(2))}</div>
          <div style="margin-top:8px;">
            <label class="sr-only" for="qty-${item.id}">Quantity</label>
            <input id="qty-${item.id}" class="qty-input" type="number" min="1" value="${item.qty}">
            <button class="btn btn-danger" data-remove="${item.id}">Remove</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div>Subtotal</div>
          <div style="font-weight:600;">${window.formatCurrency ? window.formatCurrency(item.qty * item.price) : ('$' + (item.qty * item.price).toFixed(2))}</div>
        </div>
      `;
      container.appendChild(row);

      row.querySelector(`#qty-${item.id}`).addEventListener('change', (e) => {
        const newQty = Number(e.target.value);
        window.Cart.updateQty(item.id, newQty);
        renderCartPage();
        if (window.updateCartCount) window.updateCartCount();
      });
      row.querySelector(`[data-remove="${item.id}"]`).addEventListener('click', () => {
        window.Cart.removeItem(item.id);
        renderCartPage();
        if (window.updateCartCount) window.updateCartCount();
      });
    });

    const subtotal = window.Cart.getTotal();
    if (summarySubtotal) summarySubtotal.textContent = window.formatCurrency ? window.formatCurrency(subtotal) : ('$' + subtotal.toFixed(2));
    if (summaryTotal) summaryTotal.textContent = window.formatCurrency ? window.formatCurrency(subtotal) : ('$' + subtotal.toFixed(2));
    if (checkoutBtn) checkoutBtn.removeAttribute('disabled');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'cart') {
      renderCartPage();
    }
  });
})();
