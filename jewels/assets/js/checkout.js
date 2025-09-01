(function() {
  const STORAGE_KEY = 'jewels_checkout_info';

  function readForm() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }
  function writeForm(values) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }
  function getFormValues(form) {
    const formData = new FormData(form);
    return Object.fromEntries(formData.entries());
  }
  function isFormValid(form) {
    return form.reportValidity();
  }

  function renderSummary() {
    const itemsEl = document.getElementById('summary-items');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-total');
    const items = window.Cart ? window.Cart.getItems() : [];
    if (!items.length) {
      itemsEl.textContent = 'Your cart is empty.';
      subtotalEl.textContent = window.formatCurrency ? window.formatCurrency(0) : '$0.00';
      totalEl.textContent = window.formatCurrency ? window.formatCurrency(0) : '$0.00';
      return 0;
    }
    itemsEl.innerHTML = items.map(i => `${i.qty} × ${i.name}`).join('<br>');
    const subtotal = window.Cart.getTotal();
    subtotalEl.textContent = window.formatCurrency ? window.formatCurrency(subtotal) : ('$' + subtotal.toFixed(2));
    totalEl.textContent = window.formatCurrency ? window.formatCurrency(subtotal) : ('$' + subtotal.toFixed(2));
    return subtotal;
  }

  function setupPayPal(total) {
    const errorEl = document.getElementById('checkout-error');
    const form = document.getElementById('checkout-form');
    if (!window.paypal) {
      if (errorEl) errorEl.textContent = 'Payment SDK failed to load. Please refresh.';
      return;
    }
    window.paypal.Buttons({
      style: { layout: 'horizontal', color: 'gold', shape: 'rect', label: 'paypal' },
      onClick: function() {
        if (!isFormValid(form)) {
          return window.paypal.Actions.reject();
        }
        return window.paypal.Actions.resolve();
      },
      createOrder: function(data, actions) {
        return actions.order.create({
          purchase_units: [{
            amount: {
              value: (Math.round(total * 100) / 100).toFixed(2)
            },
            description: 'Aurum & Co. order'
          }]
        });
      },
      onApprove: function(data, actions) {
        return actions.order.capture().then(function(details) {
          const values = getFormValues(form);
          const order = {
            orderId: data.orderID,
            paypalPayer: details.payer,
            total: total,
            totalFormatted: window.formatCurrency ? window.formatCurrency(total) : ('$' + total.toFixed(2)),
            customer: values
          };
          sessionStorage.setItem('jewels_last_order', JSON.stringify(order));
          if (window.Cart) window.Cart.clear();
          if (window.updateCartCount) window.updateCartCount();
          window.location.href = 'success.html';
        });
      },
      onError: function(err) {
        console.error(err);
        if (errorEl) errorEl.textContent = 'Payment failed. Please try again.';
      }
    }).render('#paypal-button-container');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page !== 'checkout') return;
    const form = document.getElementById('checkout-form');
    const saved = readForm();
    Object.keys(saved).forEach(k => {
      const el = form.querySelector(`[name="${k}"]`);
      if (el) el.value = saved[k];
    });
    form.addEventListener('input', () => {
      writeForm(getFormValues(form));
    });

    const total = renderSummary();
    setupPayPal(total);
  });
})();
