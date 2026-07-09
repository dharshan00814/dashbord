/**
 * KAPPA ERP - Customers Registry Controller
 * Manages customer accounts, transaction ledger matching, and debt payments.
 */

let customers = [];
let orders = [];
let activeProfileId = null;

document.addEventListener('DOMContentLoaded', () => {
  customers = window.KappaStorage.getCustomers();
  orders = window.KappaStorage.getOrders();

  renderCustomersList();

  // Search/Filters
  document.getElementById('search-customers').addEventListener('input', renderCustomersList);
  document.getElementById('filter-customer-debt').addEventListener('change', renderCustomersList);

  // Forms
  document.getElementById('btn-add-customer').addEventListener('click', () => openCustomerFormModal());
  document.getElementById('customer-data-form').addEventListener('submit', handleCustomerFormSubmit);
  
  // Settle balance toggle
  document.getElementById('btn-settle-balance').addEventListener('click', () => toggleSettlementBox(true));
});

/**
 * Filter customers and populate table rows
 */
function renderCustomersList() {
  const search = document.getElementById('search-customers').value.toLowerCase().trim();
  const debtFilter = document.getElementById('filter-customer-debt').value;

  let filtered = [...customers];

  if (search) {
    filtered = filtered.filter(c => 
      c.name.toLowerCase().includes(search) || 
      c.email.toLowerCase().includes(search) || 
      c.phone.includes(search)
    );
  }

  if (debtFilter) {
    if (debtFilter === 'outstanding') {
      filtered = filtered.filter(c => c.outstandingBalance > 0);
    } else if (debtFilter === 'clear') {
      filtered = filtered.filter(c => c.outstandingBalance === 0);
    }
  }

  const container = document.getElementById('customers-table-body');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px 0; color:var(--text-muted);">No customer accounts found</td></tr>`;
    return;
  }

  container.innerHTML = filtered.map(c => {
    const hasDebt = c.outstandingBalance > 0;
    const balanceStyle = hasDebt ? 'color:var(--danger); font-weight:700;' : 'color:var(--success); font-weight:500;';

    return `
      <tr id="cust-row-${c.id}">
        <td>
          <div class="flex-gap-sm" style="font-weight: 600;">
            <div style="width: 32px; height: 32px; background: var(--primary-light); border-radius: 50%; display:flex; align-items:center; justify-content:center; font-size:0.85rem; font-weight:700; border:1px solid var(--primary);">
              ${c.name.charAt(0).toUpperCase()}
            </div>
            <span style="color:var(--text-dark);">${c.name}</span>
          </div>
        </td>
        <td>
          <div style="font-weight:500; font-size:0.85rem;">${c.email}</div>
          <div style="font-size:0.75rem; color:var(--text-muted); font-family:monospace; margin-top:2px;">${c.phone}</div>
        </td>
        <td style="font-size:0.85rem; color:var(--text-muted);">${c.joinedDate}</td>
        <td style="text-align:center; font-weight: 600;">${c.totalOrders || 0} purchases</td>
        <td style="${balanceStyle}">${window.Utils.formatCurrency(c.outstandingBalance)}</td>
        <td>
          <div style="display:flex; gap:4px; justify-content:center;">
            <button class="btn btn-secondary btn-sm" onclick="openCustomerProfile('${c.id}')">Ledger</button>
            <button class="btn-icon" onclick="openCustomerFormModal('${c.id}')" title="Edit Profile">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.83 20.04a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
            </button>
            <button class="btn-icon danger" onclick="handleCustomerDeletion('${c.id}')" title="Delete Profile">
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
function openCustomerFormModal(id = null) {
  const modal = document.getElementById('customer-form-modal');
  const title = document.getElementById('cust-modal-title');
  const form = document.getElementById('customer-data-form');

  form.reset();
  
  if (id) {
    title.textContent = 'Edit Customer Profile';
    const c = customers.find(item => item.id === id);
    if (!c) return;

    document.getElementById('cust-id').value = c.id;
    document.getElementById('cust-name').value = c.name;
    document.getElementById('cust-email').value = c.email;
    document.getElementById('cust-phone').value = c.phone;
    document.getElementById('cust-balance').value = c.outstandingBalance;
  } else {
    title.textContent = 'Add Customer Profile';
    document.getElementById('cust-id').value = '';
    document.getElementById('cust-balance').value = 0;
  }

  modal.classList.add('active');
}

function closeCustomerForm() {
  document.getElementById('customer-form-modal').classList.remove('active');
}

/**
 * Handle form submit save
 */
function handleCustomerFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('cust-id').value;
  const name = document.getElementById('cust-name').value.trim();
  const email = document.getElementById('cust-email').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const balance = parseFloat(document.getElementById('cust-balance').value) || 0;

  if (id) {
    // Edit
    const idx = customers.findIndex(c => c.id === id);
    if (idx !== -1) {
      customers[idx] = {
        ...customers[idx],
        name, email, phone, outstandingBalance: balance
      };
      window.Utils.showToast(`Customer "${name}" profile updated.`);
    }
  } else {
    // Add
    customers.push({
      id: `cust-${Date.now()}`,
      name, email, phone,
      joinedDate: new Date().toISOString().split('T')[0],
      totalOrders: 0,
      outstandingBalance: balance
    });
    window.Utils.showToast(`Customer "${name}" created.`);
  }

  window.KappaStorage.saveCustomers(customers);
  renderCustomersList();
  closeCustomerForm();
}

/**
 * Deletes customer records
 */
function handleCustomerDeletion(id) {
  const activeUser = window.KappaStorage.getActiveUser();
  if (activeUser.role === 'staff') {
    alert('Access Denied: Staff roles are unauthorized to delete database records.');
    return;
  }

  const c = customers.find(item => item.id === id);
  if (!c) return;

  if (confirm(`Permanently delete customer "${c.name}"? This removes historical ledger ties.`)) {
    customers = customers.filter(item => item.id !== id);
    window.KappaStorage.saveCustomers(customers);

    const row = document.getElementById(`cust-row-${id}`);
    if (row) {
      row.style.transform = 'scale(0.9)';
      row.style.opacity = '0';
      setTimeout(() => renderCustomersList(), 250);
    } else {
      renderCustomersList();
    }
    window.Utils.showToast(`Customer profile "${c.name}" deleted.`);
  }
}

/**
 * Profiles Detailed Ledger View
 */
function openCustomerProfile(id) {
  const c = customers.find(item => item.id === id);
  if (!c) return;

  activeProfileId = id;
  orders = window.KappaStorage.getOrders(); // Refresh orders

  document.getElementById('profile-name').textContent = c.name;
  document.getElementById('profile-contact').textContent = `${c.email} | ${c.phone}`;
  document.getElementById('profile-joined').textContent = `Joined Date: ${c.joinedDate}`;
  
  const balanceText = document.getElementById('profile-balance');
  balanceText.textContent = window.Utils.formatCurrency(c.outstandingBalance);
  
  // Hide settle button if balance is 0
  const settleBtn = document.getElementById('btn-settle-balance');
  if (c.outstandingBalance === 0) {
    settleBtn.style.display = 'none';
  } else {
    settleBtn.style.display = 'inline-flex';
  }

  // Load purchase history (Filter orders matching customerId)
  const custOrders = orders.filter(o => o.customerId === id);
  const historyContainer = document.getElementById('profile-purchase-history');

  if (custOrders.length === 0) {
    historyContainer.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:12px; color:var(--text-muted);">No transactions recorded</td></tr>`;
  } else {
    // Sort descending by date
    custOrders.sort((a,b) => new Date(b.date) - new Date(a.date));
    historyContainer.innerHTML = custOrders.map(o => {
      let payB = o.paymentStatus === 'Paid' ? 'badge-success' : 'badge-danger';
      let ordB = 'badge-warning';
      if (o.orderStatus === 'Completed') ordB = 'badge-success';
      if (o.orderStatus === 'Cancelled') ordB = 'badge-danger';

      return `
        <tr>
          <td style="font-weight:700;">#${o.id.replace('ord-', '')}</td>
          <td style="font-size:0.75rem; color:var(--text-muted);">${o.date.split('T')[0]}</td>
          <td><span class="badge ${payB}">${o.paymentStatus}</span></td>
          <td><span class="badge ${ordB}">${o.orderStatus}</span></td>
          <td style="text-align:right; font-weight:600;">${window.Utils.formatCurrency(o.total)}</td>
        </tr>
      `;
    }).join('');
  }

  // Close settlement box just in case
  toggleSettlementBox(false);

  document.getElementById('customer-profile-modal').classList.add('active');
}

function closeProfileModal() {
  document.getElementById('customer-profile-modal').classList.remove('active');
}

/**
 * Toggle Recording box
 */
function toggleSettlementBox(show) {
  const box = document.getElementById('payment-settlement-box');
  if (show) {
    box.style.display = 'block';
    document.getElementById('settlement-amount').value = '';
    document.getElementById('settlement-amount').focus();
  } else {
    box.style.display = 'none';
  }
}

/**
 * Process credit payment
 */
function submitSettlePayment() {
  const amt = parseFloat(document.getElementById('settlement-amount').value);
  if (!amt || amt <= 0) {
    window.Utils.showToast('Please enter a valid payment amount.', 'error');
    return;
  }

  const cIdx = customers.findIndex(c => c.id === activeProfileId);
  if (cIdx === -1) return;

  const c = customers[cIdx];
  if (amt > c.outstandingBalance) {
    window.Utils.showToast(`Error: Settle amount exceeds outstanding balance. Balance: ${c.outstandingBalance}`, 'error');
    return;
  }

  const oldBal = c.outstandingBalance;
  const newBal = oldBal - amt;
  customers[cIdx].outstandingBalance = newBal;

  // Link transaction credit adjustments to orders database
  // If balance becomes 0, change all unpaid orders for this customer to paid!
  if (newBal === 0) {
    orders = orders.map(o => {
      if (o.customerId === activeProfileId && o.paymentStatus === 'Unpaid') {
        return { ...o, paymentStatus: 'Paid' };
      }
      return o;
    });
    window.KappaStorage.saveOrders(orders);
  }

  window.KappaStorage.saveCustomers(customers);
  window.Utils.showToast(`Recorded payment of ${window.Utils.formatCurrency(amt)}. New Balance: ${window.Utils.formatCurrency(newBal)}`);
  
  // Reload profiles views
  renderCustomersList();
  openCustomerProfile(activeProfileId);
}

// Global binders
window.openCustomerProfile = openCustomerProfile;
window.closeProfileModal = closeProfileModal;
window.openCustomerFormModal = openCustomerFormModal;
window.closeCustomerForm = closeCustomerForm;
window.handleCustomerDeletion = handleCustomerDeletion;
window.submitSettlePayment = submitSettlePayment;
window.toggleSettlementBox = toggleSettlementBox;
