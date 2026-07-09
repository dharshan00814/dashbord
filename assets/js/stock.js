/**
 * KAPPA ERP - Stock Manager Script
 * Processes adjustments, validates barcode inputs, and maintains history tables.
 */

let products = [];
let history = [];

document.addEventListener('DOMContentLoaded', () => {
  products = window.KappaStorage.getProducts();
  history = window.KappaStorage.getStockHistory();

  renderHistoryTable();
  renderLowStockAlerts();

  // Search/Scan listeners
  document.getElementById('btn-scan-find').addEventListener('click', handleBarcodeSearch);
  document.getElementById('barcode-scan-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleBarcodeSearch();
    }
  });

  // Form Submit
  document.getElementById('stock-adjustment-form').addEventListener('submit', handleAdjustmentSubmit);
});

/**
 * Search product by barcode or SKU
 */
function handleBarcodeSearch() {
  const query = document.getElementById('barcode-scan-input').value.trim();
  if (!query) {
    window.Utils.showToast('Please type a SKU or barcode first.', 'warning');
    return;
  }

  const p = products.find(item => 
    item.sku.toLowerCase() === query.toLowerCase() || 
    item.barcode === query
  );

  if (p) {
    loadProductForAdjustment(p);
    window.Utils.showToast(`Product loaded: "${p.name}"`);
  } else {
    window.Utils.showToast('No matching SKU or barcode found in catalog.', 'error');
  }
}

/**
 * Auto loads selected product details to adjustment form
 */
function loadProductForAdjustment(p) {
  document.getElementById('adj-prod-id').value = p.id;
  document.getElementById('adj-product-name').textContent = p.name;
  document.getElementById('adj-product-sku').textContent = `SKU: ${p.sku} | Barcode: ${p.barcode}`;
  
  const stockBadge = document.getElementById('adj-current-stock');
  stockBadge.textContent = `${p.stock} Units`;
  
  if (p.stock === 0) {
    stockBadge.className = 'badge badge-danger';
  } else if (p.stock <= p.minStock) {
    stockBadge.className = 'badge badge-warning';
  } else {
    stockBadge.className = 'badge badge-success';
  }

  // Toggle visible panels
  document.getElementById('adjustment-placeholder').style.display = 'none';
  document.getElementById('adjustment-details-box').style.display = 'block';

  // Reset fields
  document.getElementById('adj-qty').value = 5;
  document.getElementById('adj-notes').value = '';
}

/**
 * Submits stock adjustment and updates database
 */
function handleAdjustmentSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('adj-prod-id').value;
  const actionType = document.getElementById('adj-action-type').value;
  const qty = parseInt(document.getElementById('adj-qty').value);
  const notes = document.getElementById('adj-notes').value.trim();

  if (!qty || qty <= 0) {
    window.Utils.showToast('Invalid quantity entered.', 'error');
    return;
  }

  const pIndex = products.findIndex(item => item.id === id);
  if (pIndex === -1) return;

  const p = products[pIndex];
  const oldStock = p.stock;
  let newStock = oldStock;

  // Stock calculation rules
  if (actionType === 'Restock' || actionType === 'Return') {
    newStock = oldStock + qty;
  } else if (actionType === 'Reduction' || actionType === 'Damaged' || actionType === 'Reserved') {
    if (oldStock - qty < 0) {
      alert(`Operation Blocked: Cannot reduce stock below 0. Current available stock is ${oldStock} units.`);
      window.Utils.showToast('Failed: Insufficient stock.', 'error');
      return;
    }
    newStock = oldStock - qty;
  } else if (actionType === 'Transfer') {
    // Transfer keeps local store totals same, but log details warehouse shift
    newStock = oldStock;
  }

  // Update item stock
  products[pIndex].stock = newStock;
  window.KappaStorage.saveProducts(products);

  // Add stock movement log
  const activeUser = window.KappaStorage.getActiveUser();
  const log = {
    id: `mv-${Date.now()}`,
    date: new Date().toISOString(),
    productId: p.id,
    productName: p.name,
    type: actionType,
    qty: qty,
    operator: activeUser.name,
    notes: notes
  };

  history.push(log);
  window.KappaStorage.saveStockHistory(history);

  // Reset View Layout
  document.getElementById('barcode-scan-input').value = '';
  document.getElementById('adjustment-details-box').style.display = 'none';
  document.getElementById('adjustment-placeholder').style.display = 'block';

  // Redraw
  renderHistoryTable();
  renderLowStockAlerts();
  
  window.Utils.showToast(`Stock updated. "${p.name}" is now at ${newStock} units.`);
}

/**
 * Render low stock warning panels
 */
function renderLowStockAlerts() {
  const container = document.getElementById('low-stock-warnings-list');
  if (!container) return;

  const lowStock = products.filter(p => p.stock <= p.minStock);

  if (lowStock.length === 0) {
    container.innerHTML = `
      <div style="background:var(--success-light); border-left:4px solid var(--success); padding:12px; border-radius:8px; font-size:0.85rem; font-weight:500; color:var(--success);">
        Healthy catalog: All items are above critical stock level.
      </div>
    `;
    return;
  }

  container.innerHTML = lowStock.map(p => {
    const isOut = p.stock === 0;
    const alertBoxColor = isOut ? 'var(--danger-light)' : 'var(--warning-light)';
    const borderCl = isOut ? 'var(--danger)' : 'var(--warning)';
    const textCl = isOut ? 'var(--danger)' : '#B27F00';

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; background:${alertBoxColor}; border-left:4px solid ${borderCl}; padding:10px 14px; border-radius:8px; font-size:0.85rem;">
        <div>
          <span style="font-weight:600; color:var(--text-dark);">${p.name}</span>
          <span style="font-family:monospace; font-size:0.75rem; color:var(--text-muted); display:block;">SKU: ${p.sku} | Min: ${p.minStock}</span>
        </div>
        <div class="flex-gap-sm">
          <span style="font-weight:700; color:${textCl};">${isOut ? 'OUT' : `${p.stock} units`}</span>
          <button class="btn btn-secondary btn-sm" style="padding:4px 8px; font-size:0.75rem; border-color:var(--border-color);" onclick="loadProductById('${p.id}')">Adjust</button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Redraw Stock audit logs history table
 */
function renderHistoryTable() {
  const container = document.getElementById('stock-history-table-body');
  if (!container) return;

  // Sort history logs descending
  const sorted = [...history].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 15);

  if (sorted.length === 0) {
    container.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:var(--text-muted);">No stock movements recorded</td></tr>`;
    return;
  }

  container.innerHTML = sorted.map(h => {
    let actionBadge = 'badge-primary';
    if (h.type === 'Restock' || h.type === 'Return') actionBadge = 'badge-success';
    if (h.type === 'Reduction' || h.type === 'Damaged') actionBadge = 'badge-danger';
    if (h.type === 'Reserved') actionBadge = 'badge-warning';
    if (h.type === 'Transfer') actionBadge = 'badge-info';

    return `
      <tr>
        <td style="font-size:0.8rem; color:var(--text-muted);">${window.Utils.formatDate(h.date)}</td>
        <td>
          <div style="font-weight:600; color:var(--text-dark);">${h.productName}</div>
          <div style="font-family:monospace; font-size:0.7rem; color:var(--text-muted);">${h.notes}</div>
        </td>
        <td><span class="badge ${actionBadge}">${h.type}</span></td>
        <td style="font-weight:700;">${h.qty} pcs</td>
        <td style="font-size:0.85rem; font-weight:500; color:var(--text-muted);">${h.operator}</td>
      </tr>
    `;
  }).join('');
}

function loadProductById(id) {
  const p = products.find(item => item.id === id);
  if (p) {
    loadProductForAdjustment(p);
    // Scroll window smoothly to adjust input
    document.getElementById('barcode-scan-input').scrollIntoView({ behavior: 'smooth' });
  }
}

// Global binders
window.loadProductById = loadProductById;
