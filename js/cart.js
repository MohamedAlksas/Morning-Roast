(function(){
  'use strict';

  const CART_KEY = 'brew_cart_v1';

  class BrewCultureCart {
    constructor() {
      this.items = this.loadCart();
      this.init();
    }

    init() {
      this.updateCartDisplay();
      this.attachEventListeners();
      this.createCartModal();
    }

    loadCart() {
      try {
        return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      } catch(e) {
        return [];
      }
    }

    saveCart() {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(this.items));
      } catch(e) {
        console.error('Failed to save cart');
      }
      this.updateCartDisplay();
    }

    addItem(id, title, price, image = '') {
      const existingItem = this.items.find(item => item.id === id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        this.items.push({
          id: id,
          title: title,
          price: parseFloat(price),
          quantity: 1,
          image: image
        });
      }
      
      this.saveCart();
      this.showNotification(`${title} added to cart!`);
    }

    removeItem(id) {
      this.items = this.items.filter(item => item.id !== id);
      this.saveCart();
    }

    updateQuantity(id, quantity) {
      const item = this.items.find(item => item.id === id);
      if (item) {
        item.quantity = parseInt(quantity);
        if (item.quantity <= 0) {
          this.removeItem(id);
        } else {
          this.saveCart();
        }
      }
    }

    getTotal() {
      return this.items.reduce((total, item) => {
        return total + (item.price * item.quantity);
      }, 0);
    }

    getItemCount() {
      return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    clearCart() {
      if(confirm('Are you sure you want to clear your cart?')) {
        this.items = [];
        this.saveCart();
      }
    }

    updateCartDisplay() {
      const cartBadge = document.querySelector('.cart-badge');
      const itemCount = this.getItemCount();
      
      if (cartBadge) {
        cartBadge.textContent = itemCount;
        cartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
      }

      if (document.querySelector('.cart-modal.active')) {
        this.renderCartModal();
      }
    }

    renderCartModal() {
      const cartItemsContainer = document.querySelector('.cart-items');
      const cartTotal = document.querySelector('.cart-total');
      
      if (!cartItemsContainer) return;

      if (this.items.length === 0) {
        cartItemsContainer.innerHTML = `
          <div class="empty-cart">
            <p>Your cart is empty</p>
            <button class="btn-continue" onclick="cart.closeCart()">Continue Shopping</button>
          </div>
        `;
        if (cartTotal) cartTotal.textContent = '0 EGP';
        return;
      }

      cartItemsContainer.innerHTML = this.items.map(item => `
        <div class="cart-item" data-id="${this.escape(item.id)}">
          ${item.image ? `<img src="${this.escape(item.image)}" alt="${this.escape(item.title)}" class="cart-item-image" onerror="this.src='assets/placeholder.svg'">` : ''}
          <div class="cart-item-details">
            <h4>${this.escape(item.title)}</h4>
            <p class="cart-item-price">${item.price} EGP</p>
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="cart.updateQuantity('${this.escape(item.id)}', ${item.quantity - 1})">-</button>
            <input type="number" value="${item.quantity}" min="1" 
                   onchange="cart.updateQuantity('${this.escape(item.id)}', this.value)" 
                   class="qty-input">
            <button class="qty-btn" onclick="cart.updateQuantity('${this.escape(item.id)}', ${item.quantity + 1})">+</button>
          </div>
          <button class="remove-btn" onclick="cart.removeItem('${this.escape(item.id)}')" title="Remove item">×</button>
        </div>
      `).join('');

      if (cartTotal) {
        cartTotal.textContent = `${this.getTotal()} EGP`;
      }
    }

    openCart() {
      const modal = document.querySelector('.cart-modal');
      if (modal) {
        modal.classList.add('active');
        this.renderCartModal();
      }
    }

    closeCart() {
      const modal = document.querySelector('.cart-modal');
      if (modal) {
        modal.classList.remove('active');
      }
    }

    createCartModal() {
      if(document.querySelector('.cart-modal')) return;
      
      const modal = document.createElement('div');
      modal.className = 'cart-modal';
      modal.innerHTML = `
        <div class="cart-overlay" onclick="cart.closeCart()"></div>
        <div class="cart-content">
          <div class="cart-header">
            <h2>Your Cart</h2>
            <button class="close-cart" onclick="cart.closeCart()">×</button>
          </div>
          <div class="cart-items"></div>
          <div class="cart-footer">
            <div class="cart-total-row">
              <span>Total:</span>
              <span class="cart-total">0 EGP</span>
            </div>
            <button class="btn-checkout" onclick="cart.checkout()">Checkout</button>
            <button class="btn-clear" onclick="cart.clearCart()">Clear Cart</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    showNotification(message) {
      const notification = document.createElement('div');
      notification.className = 'cart-notification';
      notification.textContent = message;
      document.body.appendChild(notification);

      setTimeout(() => notification.classList.add('show'), 10);
      setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
      }, 2000);
    }

    attachEventListeners() {
      document.addEventListener('click', (e) => {
        if (e.target.classList.contains('cart-icon') || 
            e.target.closest('.cart-icon')) {
          this.openCart();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.querySelector('.cart-modal.active')) {
          this.closeCart();
        }
      });
    }

    checkout() {
      if (this.items.length === 0) {
        alert('Your cart is empty!');
        return;
      }

      const total = this.getTotal();
      const itemCount = this.getItemCount();
      
      alert(`Thank you for your order!\n\nItems: ${itemCount}\nTotal: ${total} EGP\n\nThis is a demo checkout.`);
      
      this.items = [];
      this.saveCart();
      this.closeCart();
    }

    escape(s='') {
      return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }
  }

  window.cart = null;
  
  function initCart() {
    window.cart = new BrewCultureCart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCart);
  } else {
    initCart();
  }

})();