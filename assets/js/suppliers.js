/**
 * KAPPA ERP - Suppliers Ledger Controller
 * Manages supply accounts, wholesale billing records, and cost logs.
 */

let suppliers = [];
let products = [];
let activeSupplierId = null;

document.addEventListener('DOMContentLoaded', () => {
  suppliers = window.KappaStorage.getSuppliers();
  products = window.KappaStorage.getProducts();

  renderSuppliersList();

  // Search/Filters
  document.getElementById('search-suppliers').addEventListener('input', renderSuppliersList);
  document.getElementById('filter-supplier-payments').addEventListener('change', renderSuppliersList);

  // Forms
  document.getElementById('btn-add-supplier').addEventListener('click', () => openSupplierFormModal());
  document.getElementById('supplier-data-form').addEventListener('submit', handleSupplierFormSubmit);
  
  // Settle balance trigger
  document.getElementById('btn-settle-supplier').addEventListener('click', () => toggleSupplierSettlementBox(true));
});

/**
 * Filter suppliers and populate table rows
 */
function renderSuppliersList() {
  const search = document.getElementById('search-suppliers').value.toLowerCase().trim();
  const payFilter = document.getElementById('filter-supplier-payments').value;

  let filtered = [...suppliers];

  if (search) {
    filtered = filtered.filter(s => 
      s.name.toLowerCase().includes(search) || 
      s.contact.toLowerCase().includes(search) || 
      s.email.toLowerCase().includes(search) ||
      s.phone.includes(search)
    );
  }

  if (payFilter) {
    if (payFilter === 'pending') {
      filtered = filtered.filter(s => s.pendingPayments > 0);
    } else if (payFilter === 'clear') {
      filtered = filtered.filter(s => s.pendingPayments === 0);
    }
  }

  const container = document.getElementById('suppliers-table-body');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:32px 0; color:var(--text-muted);">No suppliers found matching criteria</td></tr>`;
    return;
  }

  container.innerHTML = filtered.map(s => {
    const hasPending = s.pendingPayments > 0;
    const paymentStyle = hasPending ? 'color:var(--danger); font-weight:700;' : 'color:var(--success); font-weight:500;';

    return `
      <tr id="sup-row-${s.id}">
        <td>
          <div class="flex-gap-sm" style="font-weight: 600;">
            <div style="width: 32px; height: 32px; background: var(--primary-light); border-radius: 8px; display:flex; align-items:center; justify-content:center; font-size:0.85rem; font-weight:700; border:1px solid var(--primary);">
              ${s.name.charAt(0).toUpperCase()}
            </div>
            <span style="color:var(--text-dark);">${s.name}</span>
          </div>
        </td>
        <td style="font-weight: 600;">${s.contact}</td>
        <td style="font-size:0.85rem;">${s.email}</td>
        <td style="font-size:0.85rem; font-family:monospace;">${s.phone}</td>
        <td style="text-align:center; font-weight:600;">${s.ordersCount || 0} batches</td>
        <td style="${paymentStyle}">${window.Utils.formatCurrency(s.pendingPayments)}</td>
        <td>
          <div style="display:flex; gap:4px; justify-content:center;">
            <button class="btn btn-secondary btn-sm" onclick="openSupplierDetails('${s.id}')">Ledger</button>
            <button class="btn-icon" onclick="openSupplierFormModal('${s.id}')" title="Edit Profile">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.83 20.04a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
            </button>
            <button class="btn-icon danger" onclick="handleSupplierDeletion('${s.id}')" title="Delete Profile">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Open Form Modal Overlay
 */
function openSupplierFormModal(id = null) {
  const modal = document.getElementById('supplier-form-modal');
  const title = document.getElementById('sup-modal-title');
  const form = document.getElementById('supplier-data-form');

  form.reset();
  
  if (id) {
    title.textContent = 'Edit Supplier Profile';
    const s = suppliers.find(item => item.id === id);
    if (!s) return;

    document.getElementById('sup-id').value = s.id;
    document.getElementById('sup-name').value = s.name;
    document.getElementById('sup-contact').value = s.contact;
    document.getElementById('sup-email').value = s.email;
    document.getElementById('sup-phone').value = s.phone;
    document.getElementById('sup-payments').value = s.pendingPayments;
  } else {
    title.textContent = 'Add Supplier Profile';
    document.getElementById('sup-id').value = '';
    document.getElementById('sup-payments').value = 0;
  }

  modal.classList.add('active');
}

function closeSupplierForm() {
  document.getElementById('supplier-form-modal').classList.remove('active');
}

/**
 * Handle form submit save
 */
function handleSupplierFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('sup-id').value;
  const name = document.getElementById('sup-name').value.trim();
  const contact = document.getElementById('sup-contact').value.trim();
  const email = document.getElementById('sup-email').value.trim();
  const phone = document.getElementById('sup-phone').value.trim();
  const payments = parseFloat(document.getElementById('sup-payments').value) || 0;

  if (id) {
    // Edit
    const idx = suppliers.findIndex(s => s.id === id);
    if (idx !== -1) {
      suppliers[idx] = {
        ...suppliers[idx],
        name, contact, email, phone, pendingPayments: payments
      };
      window.Utils.showToast(`Supplier "${name}" profile updated.`);
    }
  } else {
    // Add
    suppliers.push({
      id: `sup-${Date.now()}`,
      name, contact, email, phone,
      ordersCount: 0,
      pendingPayments: payments
    });
    window.Utils.showToast(`Supplier "${name}" created.`);
  }

  window.KappaStorage.saveSuppliers(suppliers);
  renderSuppliersList();
  closeSupplierForm();
}

/**
 * Deletes supplier records
 */
function handleSupplierDeletion(id) {
  const activeUser = window.KappaStorage.getActiveUser();
  if (activeUser.role === 'staff') {
    alert('Access Denied: Staff roles are unauthorized to delete database records.');
    return;
  }

  const s = suppliers.find(item => item.id === id);
  if (!s) return;

  if (confirm(`Permanently delete supplier profile "${s.name}"?`)) {
    suppliers = suppliers.filter(item => item.id !== id);
    window.KappaStorage.saveSuppliers(suppliers);

    const row = document.getElementById(`sup-row-${id}`);
    if (row) {
      row.style.transform = 'scale(0.9)';
      row.style.opacity = '0';
      setTimeout(() => renderSuppliersList(), 250);
    } else {
      renderSuppliersList();
    }
    window.Utils.showToast(`Supplier profile "${s.name}" deleted.`);
  }
}

/**
 * Detailed Supplier Ledger Modal
 */
function openSupplierDetails(id) {
  const s = suppliers.find(item => item.id === id);
  if (!s) return;

  activeSupplierId = id;
  products = window.KappaStorage.getProducts(); // Refresh products

  document.getElementById('details-company').textContent = s.name;
  document.getElementById('details-person').textContent = `Contact Person: ${s.contact}`;
  document.getElementById('details-contacts').textContent = `${s.email} | ${s.phone}`;
  
  const paymentsText = document.getElementById('details-payments');
  paymentsText.textContent = window.Utils.formatCurrency(s.pendingPayments);
  
  // Hide settle button if balance is 0
  const settleBtn = document.getElementById('btn-settle-supplier');
  if (s.pendingPayments === 0) {
    settleBtn.style.display = 'none';
  } else {
    settleBtn.style.display = 'inline-flex';
  }

  // Load products supplied by this supplier
  const supplied = products.filter(p => p.supplier === s.name);
  const productsContainer = document.getElementById('supplier-supplied-products');

  if (supplied.length === 0) {
    productsContainer.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:12px; color:var(--text-muted);">No products registered to this supplier</td></tr>`;
  } else {
    productsContainer.innerHTML = supplied.map(p => `
      <tr>
        <td style="font-weight:600;">${p.name}</td>
        <td style="font-family:monospace; font-size:0.8rem;">${p.sku}</td>
        <td style="text-align:right; font-weight:500;">${window.Utils.formatCurrency(p.purchasePrice)}</td>
        <td style="text-align:right; font-weight:500;">${window.Utils.formatCurrency(p.sellingPrice)}</td>
        <td style="text-align:center; font-weight:700;">${p.stock} units</td>
      </tr>
    `).join('');
  }

  toggleSupplierSettlementBox(false);

  document.getElementById('supplier-details-modal').classList.add('active');
}

function closeDetailsModal() {
  document.getElementById('supplier-details-modal').classList.remove('active');
}

function toggleSupplierSettlementBox(show) {
  const box = document.getElementById('supplier-settlement-box');
  if (show) {
    box.style.display = 'block';
    document.getElementById('sup-settle-amount').value = '';
    document.getElementById('sup-settle-amount').focus();
  } else {
    box.style.display = 'none';
  }
}

/**
 * Record payment to supplier (debit accounts payable)
 */
function submitSupplierSettlement() {
  const amt = parseFloat(document.getElementById('sup-settle-amount').value);
  if (!amt || amt <= 0) {
    window.Utils.showToast('Please enter a valid payment amount.', 'error');
    return;
  }

  const sIdx = suppliers.findIndex(s => s.id === activeSupplierId);
  if (sIdx === -1) return;

  const s = suppliers[sIdx];
  if (amt > s.pendingPayments) {
    window.Utils.showToast(`Error: Paid amount exceeds pending balance. Max: ${s.pendingPayments}`, 'error');
    return;
  }

  const newBal = s.pendingPayments - amt;
  suppliers[sIdx].pendingPayments = newBal;

  window.KappaStorage.saveSuppliers(suppliers);
  window.Utils.showToast(`Recorded payment of ${window.Utils.formatCurrency(amt)} to ${s.name}.`);

  // Refresh modals
  renderSuppliersList();
  openSupplierDetails(activeSupplierId);
}

// Global binders
window.openSupplierDetails = openSupplierDetails;
window.closeDetailsModal = closeDetailsModal;
window.openSupplierFormModal = openSupplierFormModal;
window.closeSupplierForm = closeSupplierForm;
window.handleSupplierDeletion = handleSupplierDeletion;
window.submitSupplierSettlement = submitSupplierSettlement;
window.toggleSupplierSettlementBox = toggleSupplierSettlementBox;
