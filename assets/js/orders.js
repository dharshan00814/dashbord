/**
 * KAPPA ERP - POS & Orders Controller
 * Handles shopping carts, stock checks, invoice generation, and customer balance linkages.
 */

let products = [];
let orders = [];
let customers = [];
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
  products = window.KappaStorage.getProducts();
  orders = window.KappaStorage.getOrders();
  customers = window.KappaStorage.getCustomers();

  initPOSCatalog();
  initCheckoutForm();
  renderHistoryOrders();

  // Tab switching
  document.getElementById('tab-btn-checkout').addEventListener('click', () => togglePOSViews('checkout'));
  document.getElementById('tab-btn-history').addEventListener('click', () => togglePOSViews('history'));

  // POS filters
  document.getElementById('pos-product-search').addEventListener('input', initPOSCatalog);
  document.getElementById('filter-orders-status').addEventListener('change', renderHistoryOrders);
  document.getElementById('filter-orders-payment').addEventListener('change', renderHistoryOrders);

  // checkout submission
  document.getElementById('btn-pos-checkout').addEventListener('click', handlePlaceOrder);
  document.getElementById('pos-discount').addEventListener('input', calculateCartSummary);
  
  // POS customer form
  document.getElementById('pos-customer-form').addEventListener('submit', handleQuickCustomerSubmit);
});

/**
 * Renders POS catalog list on left
 */
function initPOSCatalog() {
  const query = document.getElementById('pos-product-search').value.toLowerCase().trim();
  const grid = document.getElementById('pos-products-grid');
  if (!grid) return;

  // Filter only active and in-stock items (though we list out-of-stock as disabled)
  let filtered = products.filter(p => p.status === 'Active');

  if (query) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.sku.toLowerCase().includes(query)
    );
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:20px; color:var(--text-muted);">No products found</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const isOut = p.stock === 0;
    return `
      <div class="product-card" style="box-shadow:var(--shadow-sm); border-radius:12px;">
        <div class="product-image-container" style="height: 110px;">
          <div style="width:60px; height:60px; opacity: ${isOut ? 0.4 : 1};">
            ${window.Utils.getCurrentPageName() === 'orders.html' ? getPOSGarmentSvg(p.category) : ''}
          </div>
        </div>
        <div class="product-info-body" style="padding:10px; gap:4px; font-size:0.8rem;">
          <span style="font-weight:700; display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${p.name}">${p.name}</span>
          <span style="font-family:monospace; font-size:0.7rem; color:var(--text-muted);">${p.sku}</span>
          
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px; padding-top:6px; border-top:1px solid var(--border-color);">
            <span style="font-weight:700;">${window.Utils.formatCurrency(p.sellingPrice)}</span>
            ${isOut 
              ? `<span class="badge badge-danger" style="font-size:0.65rem;">OUT</span>`
              : `<button class="btn btn-primary btn-sm" style="padding:2px 6px; font-size:0.7rem;" onclick="addToCart('${p.id}')">Add</button>`
            }
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function getPOSGarmentSvg(category) {
  // Return standard icon structures matching category names
  return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="30" y="20" width="40" height="50" rx="4" fill="#FFF9E6" stroke="#F4B400"/><line x1="30" y1="35" x2="70" y2="35" stroke="#F4B400"/></svg>`;
}

/**
 * Initialize customers dropdown and summary tax labels
 */
function initCheckoutForm() {
  const customerSelect = document.getElementById('pos-customer');
  customerSelect.innerHTML = customers.map(c => `<option value="${c.id}">${c.name} (${c.phone})</option>`).join('');

  // Update Tax label
  const settings = window.KappaStorage.getSettings();
  document.getElementById('pos-tax-label').textContent = `GST Tax (${settings.taxPercentage || 18}%)`;

  calculateCartSummary();
}

/**
 * Add product to checkout cart array
 */
function addToCart(prodId) {
  const p = products.find(item => item.id === prodId);
  if (!p) return;

  if (p.stock <= 0) {
    window.Utils.showToast('Item is out of stock.', 'error');
    return;
  }

  // Check if item already exists in cart
  const cartIndex = cart.findIndex(item => item.productId === prodId);
  if (cartIndex !== -1) {
    const nextQty = cart[cartIndex].qty + 1;
    if (nextQty > p.stock) {
      window.Utils.showToast(`Cannot add more. Catalog stock is capped at ${p.stock} units.`, 'warning');
      return;
    }
    cart[cartIndex].qty = nextQty;
  } else {
    // Add new line item
    cart.push({
      productId: p.id,
      name: p.name,
      sku: p.sku,
      price: p.sellingPrice,
      qty: 1,
      size: p.sizes[0] || 'M',
      color: p.colors[0] || 'Black',
      sizesList: p.sizes,
      colorsList: p.colors
    });
  }

  renderCartItems();
  window.Utils.showToast(`"${p.name}" added to sales cart.`);
}

/**
 * Renders shopping cart elements
 */
function renderCartItems() {
  const container = document.getElementById('pos-cart-container');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:32px 0; color:var(--text-muted); font-size:0.85rem;">Cart is empty. Add products on the left.</div>`;
    calculateCartSummary();
    return;
  }

  container.innerHTML = cart.map((item, idx) => {
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-title" title="${item.name}">${item.name}</div>
          <div class="cart-item-meta">${item.sku}</div>
          
          <!-- Size & Color options dropdown direct in cart -->
          <div style="display:flex; gap:6px; margin-top:4px;">
            <select style="padding:2px 4px; font-size:0.7rem; width:auto; border-radius:4px;" onchange="updateCartItemMeta(${idx}, 'size', this.value)">
              ${item.sizesList.map(s => `<option value="${s}" ${s === item.size ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <select style="padding:2px 4px; font-size:0.7rem; width:auto; border-radius:4px;" onchange="updateCartItemMeta(${idx}, 'color', this.value)">
              ${item.colorsList.map(c => `<option value="${c}" ${c === item.color ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="cart-qty-controller">
          <button class="cart-qty-btn" onclick="updateCartItemQty(${idx}, -1)">-</button>
          <input type="text" class="cart-qty-input" value="${item.qty}" readonly>
          <button class="cart-qty-btn" onclick="updateCartItemQty(${idx}, 1)">+</button>
        </div>

        <div class="cart-item-total">
          ${window.Utils.formatCurrency(item.price * item.qty)}
          <div style="font-size:0.65rem; color:var(--danger); cursor:pointer; font-weight:600; margin-top:2px;" onclick="removeCartItem(${idx})">Remove</div>
        </div>
      </div>
    `;
  }).join('');

  calculateCartSummary();
}

function updateCartItemMeta(idx, field, val) {
  if (cart[idx]) {
    cart[idx][field] = val;
  }
}

function updateCartItemQty(idx, delta) {
  if (!cart[idx]) return;
  
  const targetProd = products.find(p => p.id === cart[idx].productId);
  const nextQty = cart[idx].qty + delta;

  if (nextQty <= 0) {
    removeCartItem(idx);
    return;
  }

  if (nextQty > targetProd.stock) {
    window.Utils.showToast(`Stock limit reached! Only ${targetProd.stock} units available.`, 'warning');
    return;
  }

  cart[idx].qty = nextQty;
  renderCartItems();
}

function removeCartItem(idx) {
  cart.splice(idx, 1);
  renderCartItems();
}

/**
 * Calculates checkout financials
 */
function calculateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const discountInput = parseFloat(document.getElementById('pos-discount').value) || 0;
  
  const settings = window.KappaStorage.getSettings();
  const taxPct = settings.taxPercentage || 18;

  // Cap discount at subtotal
  const discount = Math.min(discountInput, subtotal);
  if (discountInput > subtotal) {
    document.getElementById('pos-discount').value = subtotal;
  }

  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = taxableAmount * (taxPct / 100);
  const total = taxableAmount + tax;

  document.getElementById('pos-calc-subtotal').textContent = window.Utils.formatCurrency(subtotal);
  document.getElementById('pos-calc-tax').textContent = window.Utils.formatCurrency(tax);
  document.getElementById('pos-calc-discount').textContent = `- ${window.Utils.formatCurrency(discount)}`;
  document.getElementById('pos-calc-total').textContent = window.Utils.formatCurrency(total);

  return { subtotal, tax, discount, total };
}

/**
 * Handles placing the final sale
 */
function handlePlaceOrder() {
  if (cart.length === 0) {
    window.Utils.showToast('Cannot place order: Cart is empty.', 'error');
    return;
  }

  const custId = document.getElementById('pos-customer').value;
  const payMethod = document.getElementById('pos-pay-method').value;
  const orderStatus = document.getElementById('pos-order-status').value;
  const paymentStatus = document.getElementById('pos-payment-status').value;

  const matchedCustomer = customers.find(c => c.id === custId);
  if (!matchedCustomer) return;

  // Double check stock availability
  for (let cItem of cart) {
    const p = products.find(prod => prod.id === cItem.productId);
    if (p.stock < cItem.qty) {
      alert(`Checkout Blocked: Insufficient stock for "${p.name}". Required: ${cItem.qty}, Available: ${p.stock}.`);
      return;
    }
  }

  const financial = calculateCartSummary();
  const orderId = `ord-${1000 + orders.length + 1}`;

  // 1. Create order object
  const newOrder = {
    id: orderId,
    customerName: matchedCustomer.name,
    customerId: custId,
    date: new Date().toISOString(),
    items: [...cart],
    subtotal: financial.subtotal,
    tax: financial.tax,
    discount: financial.discount,
    total: financial.total,
    paymentStatus: paymentStatus,
    orderStatus: orderStatus,
    paymentMethod: payMethod
  };

  // 2. Deduct product quantities & add history movement logs
  const stockHistory = window.KappaStorage.getStockHistory();
  const activeUser = window.KappaStorage.getActiveUser();

  cart.forEach(cItem => {
    const pIdx = products.findIndex(p => p.id === cItem.productId);
    if (pIdx !== -1) {
      products[pIdx].stock -= cItem.qty;
      
      // stock movement log
      stockHistory.push({
        id: `mv-${Date.now()}-${cItem.productId}`,
        date: new Date().toISOString(),
        productId: cItem.productId,
        productName: cItem.name,
        type: 'Reduction',
        qty: cItem.qty,
        operator: activeUser.name,
        notes: `Deducted for checkout sale (Order: #${orderId.replace('ord-', '')})`
      });
    }
  });

  // 3. Update customer total purchases & outstanding balance if unpaid
  const custIdx = customers.findIndex(c => c.id === custId);
  if (custIdx !== -1) {
    customers[custIdx].totalOrders = parseInt(customers[custIdx].totalOrders || 0) + 1;
    if (paymentStatus === 'Unpaid') {
      customers[custIdx].outstandingBalance = parseFloat(customers[custIdx].outstandingBalance || 0) + financial.total;
    }
    window.KappaStorage.saveCustomers(customers);
  }

  // 4. Save updates
  orders.push(newOrder);
  window.KappaStorage.saveOrders(orders);
  window.KappaStorage.saveProducts(products);
  window.KappaStorage.saveStockHistory(stockHistory);

  window.Utils.showToast(`Order #${orderId.replace('ord-', '')} placed successfully.`);
  
  // 5. Reset POS
  cart = [];
  renderCartItems();
  document.getElementById('pos-discount').value = 0;
  initPOSCatalog();

  // 6. Launch Invoice Preview modal automatically for print approval!
  openInvoiceModal(orderId);
}

/**
 * Toggle between POS creator and history grid
 */
function togglePOSViews(view) {
  const btnCheckout = document.getElementById('tab-btn-checkout');
  const btnHistory = document.getElementById('tab-btn-history');
  
  const checkoutPanel = document.getElementById('panel-pos-checkout');
  const historyPanel = document.getElementById('panel-orders-history');

  if (view === 'checkout') {
    btnCheckout.className = 'btn btn-primary';
    btnHistory.className = 'btn btn-secondary';
    checkoutPanel.style.display = 'grid';
    historyPanel.style.display = 'none';
    initPOSCatalog(); // Refresh catalog stock levels
  } else {
    btnCheckout.className = 'btn btn-secondary';
    btnHistory.className = 'btn btn-primary';
    checkoutPanel.style.display = 'none';
    historyPanel.style.display = 'block';
    renderHistoryOrders();
  }
}

/**
 * Populates historical orders table
 */
function renderHistoryOrders() {
  const container = document.getElementById('orders-history-table-body');
  if (!container) return;

  const statusFilter = document.getElementById('filter-orders-status').value;
  const payFilter = document.getElementById('filter-orders-payment').value;

  let filtered = [...orders];

  if (statusFilter) {
    filtered = filtered.filter(o => o.orderStatus === statusFilter);
  }
  if (payFilter) {
    filtered = filtered.filter(o => o.paymentStatus === payFilter);
  }

  // Sort by date descending
  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    container.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px 0; color:var(--text-muted);">No sales records found</td></tr>`;
    return;
  }

  container.innerHTML = filtered.map(o => {
    let statBadge = 'badge-warning';
    if (o.orderStatus === 'Completed') statBadge = 'badge-success';
    if (o.orderStatus === 'Cancelled') statBadge = 'badge-danger';

    let payBadge = 'badge-success';
    if (o.paymentStatus === 'Unpaid') payBadge = 'badge-danger';

    const isCancelled = o.orderStatus === 'Cancelled';

    return `
      <tr style="opacity: ${isCancelled ? 0.6 : 1}">
        <td style="font-weight: 700;">#${o.id.replace('ord-', '')}</td>
        <td style="font-size:0.8rem; color:var(--text-muted);">${window.Utils.formatDate(o.date)}</td>
        <td style="font-weight: 600;">${o.customerName}</td>
        <td>
          <span class="badge ${payBadge}">${o.paymentStatus}</span>
          <span style="font-size:0.75rem; color:var(--text-muted); display:block; margin-top:2px;">${o.paymentMethod}</span>
        </td>
        <td><span class="badge ${statBadge}">${o.orderStatus}</span></td>
        <td style="font-weight: 700; color:var(--text-dark);">${window.Utils.formatCurrency(o.total)}</td>
        <td>
          <div style="display:flex; gap:6px; justify-content:center;">
            <button class="btn btn-secondary btn-sm" style="padding:4px 8px; font-size:0.75rem;" onclick="openInvoiceModal('${o.id}')">Invoice</button>
            ${!isCancelled 
              ? `<button class="btn btn-danger btn-sm" style="padding:4px 8px; font-size:0.75rem;" onclick="cancelSalesOrder('${o.id}')">Cancel</button>`
              : `<span style="font-size:0.75rem; color:var(--text-muted); font-weight:600; padding:4px 8px;">Voided</span>`
            }
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Handles voiding/canceling an order and restoring stock levels
 */
function cancelSalesOrder(orderId) {
  const oIndex = orders.findIndex(o => o.id === orderId);
  if (oIndex === -1) return;

  const order = orders[oIndex];

  if (confirm(`Void sales transaction #${orderId.replace('ord-', '')}? This will restore all items back to stock inventory.`)) {
    // 1. Restore stock
    const stockHistory = window.KappaStorage.getStockHistory();
    const activeUser = window.KappaStorage.getActiveUser();

    order.items.forEach(cItem => {
      const pIdx = products.findIndex(p => p.id === cItem.productId);
      if (pIdx !== -1) {
        products[pIdx].stock += cItem.qty;

        stockHistory.push({
          id: `mv-${Date.now()}-${cItem.productId}`,
          date: new Date().toISOString(),
          productId: cItem.productId,
          productName: cItem.name,
          type: 'Return',
          qty: cItem.qty,
          operator: activeUser.name,
          notes: `Restored stock from Cancelled Order #${orderId.replace('ord-', '')}`
        });
      }
    });

    // 2. Reduce customer debt if invoice was unpaid
    if (order.paymentStatus === 'Unpaid') {
      const cIdx = customers.findIndex(c => c.id === order.customerId);
      if (cIdx !== -1) {
        customers[cIdx].outstandingBalance = Math.max(0, parseFloat(customers[cIdx].outstandingBalance || 0) - order.total);
        window.KappaStorage.saveCustomers(customers);
      }
    }

    // 3. Mark status void
    orders[oIndex].orderStatus = 'Cancelled';
    
    // Save
    window.KappaStorage.saveOrders(orders);
    window.KappaStorage.saveProducts(products);
    window.KappaStorage.saveStockHistory(stockHistory);

    window.Utils.showToast(`Order #${orderId.replace('ord-', '')} has been Cancelled and stock restored.`);
    renderHistoryOrders();
  }
}

/**
 * Invoice Modal Render Details
 */
function openInvoiceModal(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;

  const settings = window.KappaStorage.getSettings();
  const taxPercent = settings.taxPercentage || 18;

  // Find customer contact info
  const cust = customers.find(c => c.id === order.customerId) || {};

  const invoiceContainer = document.getElementById('invoice-print-area');
  
  // Format dates
  const invDate = window.Utils.formatDate(order.date);

  let itemsRows = order.items.map((item, idx) => `
    <tr>
      <td style="text-align:center;">${idx + 1}</td>
      <td>
        <span style="font-weight:600; display:block;">${item.name}</span>
        <span style="font-size:0.75rem; color:var(--text-muted); font-family:monospace;">${item.sku}</span>
      </td>
      <td style="text-align:center;">${item.size} / ${item.color}</td>
      <td style="text-align:center;">${item.qty}</td>
      <td style="text-align:right;">${window.Utils.formatCurrency(item.price)}</td>
      <td style="text-align:right; font-weight:600;">${window.Utils.formatCurrency(item.price * item.qty)}</td>
    </tr>
  `).join('');

  invoiceContainer.innerHTML = `
    <div class="invoice-header">
      <div class="invoice-logo-title">
        <h1 class="invoice-brand">${settings.storeName}</h1>
        <span style="font-size:0.8rem; color:var(--text-muted); font-weight:600;">GSTIN: ${settings.gstNumber}</span>
        <span style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">${settings.address}</span>
      </div>
      <div class="invoice-meta">
        <h2>TAX INVOICE</h2>
        <div>Invoice No: <strong>#${order.id.replace('ord-', '')}</strong></div>
        <div>Date: ${invDate}</div>
        <div>Payment Mode: <strong>${order.paymentMethod}</strong></div>
      </div>
    </div>

    <div class="invoice-bill-to">
      <div class="bill-section">
        <h3>Billed To</h3>
        <strong>${order.customerName}</strong>
        <div>Email: ${cust.email || 'N/A'}</div>
        <div>Phone: ${cust.phone || 'N/A'}</div>
      </div>
      <div class="bill-section" style="text-align: right;">
        <h3>Store Contact</h3>
        <strong>KAPPA Support Team</strong>
        <div>Email: ${settings.email}</div>
        <div>Tel: ${settings.phone}</div>
      </div>
    </div>

    <table class="invoice-table">
      <thead>
        <tr>
          <th style="width: 40px; text-align:center;">#</th>
          <th>Garment Details</th>
          <th style="width: 100px; text-align:center;">Size/Color</th>
          <th style="width: 60px; text-align:center;">Qty</th>
          <th style="width: 110px; text-align:right;">Rate</th>
          <th style="width: 120px; text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>

    <div class="invoice-totals">
      <div class="invoice-totals-row">
        <span>Cart Subtotal:</span>
        <span>${window.Utils.formatCurrency(order.subtotal)}</span>
      </div>
      <div class="invoice-totals-row">
        <span>Discount Value:</span>
        <span style="color:var(--danger); font-weight:500;">- ${window.Utils.formatCurrency(order.discount)}</span>
      </div>
      <div class="invoice-totals-row">
        <span>GST Tax (${taxPercent}%):</span>
        <span>${window.Utils.formatCurrency(order.tax)}</span>
      </div>
      <div class="invoice-totals-row grand-total">
        <span>Invoice Amount:</span>
        <span>${window.Utils.formatCurrency(order.total)}</span>
      </div>
    </div>

    <div class="invoice-footer">
      <p style="font-weight:600; color:var(--text-dark); margin-bottom:4px;">Thank you for shopping with ${settings.storeName}!</p>
      <p>Returns and exchanges are accepted within 14 days of purchase along with this original invoice receipt.</p>
    </div>
  `;

  document.getElementById('invoice-modal').classList.add('active');
}

function closeInvoiceModal() {
  document.getElementById('invoice-modal').classList.remove('active');
}

function printInvoice() {
  // Save active document state and titles, then print invoice window frame
  const printContent = document.getElementById('invoice-print-area').innerHTML;
  const originalContent = document.body.innerHTML;
  
  // Minimalist print window style
  document.body.innerHTML = `
    <div style="padding: 40px; background:#ffffff;">
      ${printContent}
    </div>
  `;
  window.print();
  
  // Reload immediately to recover page bindings
  window.location.reload();
}

/**
 * Quick POS add customer modals
 */
function openNewCustomerModal() {
  document.getElementById('pos-customer-form').reset();
  document.getElementById('customer-modal').classList.add('active');
}

function closeNewCustomerModal() {
  document.getElementById('customer-modal').classList.remove('active');
}

function handleQuickCustomerSubmit(e) {
  e.preventDefault();
  
  const name = document.getElementById('pos-cust-name').value.trim();
  const email = document.getElementById('pos-cust-email').value.trim();
  const phone = document.getElementById('pos-cust-phone').value.trim();

  const newId = `cust-${Date.now()}`;
  const newCust = {
    id: newId,
    name, email, phone,
    joinedDate: new Date().toISOString().split('T')[0],
    totalOrders: 0,
    outstandingBalance: 0
  };

  customers.push(newCust);
  window.KappaStorage.saveCustomers(customers);

  window.Utils.showToast(`Customer "${name}" created.`);
  
  // Re-populate POS customer and select new customer
  initCheckoutForm();
  document.getElementById('pos-customer').value = newId;

  closeNewCustomerModal();
}

// Bind globals for onclick handlers
window.addToCart = addToCart;
window.updateCartItemQty = updateCartItemQty;
window.removeCartItem = removeCartItem;
window.updateCartItemMeta = updateCartItemMeta;
window.cancelSalesOrder = cancelSalesOrder;
window.openInvoiceModal = openInvoiceModal;
window.closeInvoiceModal = closeInvoiceModal;
window.printInvoice = printInvoice;
window.openNewCustomerModal = openNewCustomerModal;
window.closeNewCustomerModal = closeNewCustomerModal;
