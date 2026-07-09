/**
 * KAPPA ERP - Inventory Manager
 * Processes catalog CRUD operations, filters, sorting, SKU generation, and deletes.
 */

// Category constants
const CATEGORIES = {
  Girls: ['Tops', 'T-Shirts', 'Shirts', 'Jeans', 'Leggings', 'Pants', 'Shorts', 'Skirts', 'Kurtis', 'Sarees', 'Lehengas', 'Hoodies', 'Jackets', 'Accessories'],
  Boys: ['T-Shirts', 'Shirts', 'Jeans', 'Cargo', 'Shorts', 'Track Pants', 'Formal Pants', 'Hoodies', 'Sweatshirts', 'Jackets', 'Blazers', 'Accessories']
};

const AVAILABLE_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', 'One Size'];

let currentProducts = [];
let activeEditId = null;

document.addEventListener('DOMContentLoaded', () => {
  // Load products
  currentProducts = window.KappaStorage.getProducts();

  // Populate dynamic elements
  initFilterListeners();
  initFormDynamics();
  renderProductsTable();

  // Event handlers for modal opening
  document.getElementById('btn-add-product').addEventListener('click', () => openProductModal());
  document.getElementById('modal-close-btn').addEventListener('click', closeProductModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeProductModal);
  document.getElementById('product-form').addEventListener('submit', handleProductFormSubmit);
  document.getElementById('btn-generate-sku').addEventListener('click', handleSkuAutoGeneration);
});

/**
 * Attaches filter listeners for real-time list rendering
 */
function initFilterListeners() {
  const searchInput = document.getElementById('search-inventory');
  const genderFilter = document.getElementById('filter-gender');
  const catFilter = document.getElementById('filter-category');
  const stockFilter = document.getElementById('filter-stock');
  const sortSelect = document.getElementById('sort-products');

  // Trigger search updates
  searchInput.addEventListener('input', renderProductsTable);
  genderFilter.addEventListener('change', () => {
    // Populate categories filter matching the gender choice
    populateCategoryDropdown(genderFilter.value, 'filter-category', true);
    renderProductsTable();
  });
  catFilter.addEventListener('change', renderProductsTable);
  stockFilter.addEventListener('change', renderProductsTable);
  sortSelect.addEventListener('change', renderProductsTable);

  // Initialize search categories dropdown as empty (All)
  populateCategoryDropdown('', 'filter-category', true);
}

/**
 * Sets up modal gender change options and list details
 */
function initFormDynamics() {
  const modalGender = document.getElementById('prod-gender');
  modalGender.addEventListener('change', () => {
    populateCategoryDropdown(modalGender.value, 'prod-category', false);
  });

  // Default dropdown filling on load
  populateCategoryDropdown('Girls', 'prod-category', false);

  // Populate Sizes Checks
  const sizeContainer = document.getElementById('sizes-checkbox-container');
  sizeContainer.innerHTML = AVAILABLE_SIZES.map(s => `
    <label class="flex-gap-sm" style="font-weight: 500;">
      <input type="checkbox" name="prod-sizes" value="${s}">
      <span>${s}</span>
    </label>
  `).join('');

  // Populate Suppliers Dropdown
  const supplierSelect = document.getElementById('prod-supplier');
  const suppliers = window.KappaStorage.getSuppliers();
  supplierSelect.innerHTML = suppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
}

/**
 * Dynamically updates categories dropdown options
 */
function populateCategoryDropdown(gender, selectId, includeAllOption = false) {
  const select = document.getElementById(selectId);
  if (!select) return;

  let optionsMarkup = '';
  if (includeAllOption) {
    optionsMarkup += `<option value="">All Categories</option>`;
  }

  if (gender && CATEGORIES[gender]) {
    CATEGORIES[gender].forEach(cat => {
      optionsMarkup += `<option value="${cat}">${cat}</option>`;
    });
  } else if (!gender) {
    // Merge all unique categories
    const allCats = new Set([...CATEGORIES.Girls, ...CATEGORIES.Boys]);
    allCats.forEach(cat => {
      optionsMarkup += `<option value="${cat}">${cat}</option>`;
    });
  }

  select.innerHTML = optionsMarkup;
}

/**
 * Custom SKU Suggester
 */
function handleSkuAutoGeneration() {
  const gender = document.getElementById('prod-gender').value;
  const category = document.getElementById('prod-category').value;
  const name = document.getElementById('prod-name').value || 'item';

  const gPrefix = gender.charAt(0).toUpperCase();
  const cPrefix = category.slice(0, 3).toUpperCase();
  const nPrefix = name.slice(0, 3).toUpperCase().replace(/\s/g, '');
  const rand = Math.floor(100 + Math.random() * 900);

  const sku = `${gPrefix}-${cPrefix}-${nPrefix}-${rand}`;
  document.getElementById('prod-sku').value = sku;
  
  // Also auto-suggest barcode if blank
  const barcodeField = document.getElementById('prod-barcode');
  if (!barcodeField.value) {
    barcodeField.value = '89012' + Math.floor(10000000 + Math.random() * 90000000);
  }
}

/**
 * Filter products array based on user selectors and render table
 */
function renderProductsTable() {
  const search = document.getElementById('search-inventory').value.toLowerCase().trim();
  const gender = document.getElementById('filter-gender').value;
  const category = document.getElementById('filter-category').value;
  const stockFilter = document.getElementById('filter-stock').value;
  const sort = document.getElementById('sort-products').value;

  // Filter products
  let filtered = [...currentProducts];

  if (search) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(search) || 
      p.sku.toLowerCase().includes(search) ||
      p.barcode.includes(search)
    );
  }

  if (gender) {
    filtered = filtered.filter(p => p.gender === gender);
  }

  if (category) {
    filtered = filtered.filter(p => p.category === category);
  }

  if (stockFilter) {
    if (stockFilter === 'healthy') {
      filtered = filtered.filter(p => p.stock > p.minStock);
    } else if (stockFilter === 'low') {
      filtered = filtered.filter(p => p.stock > 0 && p.stock <= p.minStock);
    } else if (stockFilter === 'out') {
      filtered = filtered.filter(p => p.stock === 0);
    }
  }

  // Sort products
  if (sort === 'name-asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'name-desc') {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === 'price-asc') {
    filtered.sort((a, b) => a.sellingPrice - b.sellingPrice);
  } else if (sort === 'price-desc') {
    filtered.sort((a, b) => b.sellingPrice - a.sellingPrice);
  } else if (sort === 'stock-asc') {
    filtered.sort((a, b) => a.stock - b.stock);
  } else if (sort === 'stock-desc') {
    filtered.sort((a, b) => b.stock - a.stock);
  }

  // Render list
  const container = document.getElementById('inventory-table-body');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:32px 0; color:var(--text-muted);">No products found matching filters</td></tr>`;
    return;
  }

  container.innerHTML = filtered.map(p => {
    let stockClass = 'badge-success';
    if (p.stock === 0) stockClass = 'badge-danger';
    else if (p.stock <= p.minStock) stockClass = 'badge-warning';

    const genderBadge = p.gender === 'Girls' ? 'badge-primary' : 'badge-info';

    return `
      <tr id="row-${p.id}">
        <td>
          <div class="flex-gap-sm" style="font-weight: 600;">
            <div style="width: 32px; height: 32px; background: var(--primary-light); border-radius: 8px; display:flex; align-items:center; justify-content:center; font-size:0.85rem; font-weight:700;">
              ${p.name.charAt(0)}
            </div>
            <div>
              <div style="font-weight:600; color:var(--text-dark);">${p.name}</div>
              <div style="font-size:0.75rem; color:var(--text-muted); font-weight:500;">Brand: ${p.brand || 'N/A'}</div>
            </div>
          </div>
        </td>
        <td>
          <div style="font-family:monospace; font-weight:600; font-size:0.8rem;">${p.sku}</div>
          <div style="font-size:0.75rem; color:var(--text-muted); font-family:monospace;">${p.barcode}</div>
        </td>
        <td>
          <span class="badge ${genderBadge}">${p.gender}</span>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px; font-weight:500;">${p.category}</div>
        </td>
        <td style="font-weight: 600;">${window.Utils.formatCurrency(p.purchasePrice)}</td>
        <td style="font-weight: 600; color: #1F2937;">${window.Utils.formatCurrency(p.sellingPrice)}</td>
        <td style="font-size:0.85rem; font-weight:500; color:var(--text-muted);">${p.supplier}</td>
        <td>
          <span class="badge ${stockClass}">${p.stock} units</span>
          ${p.stock <= p.minStock && p.stock > 0 ? `<div style="font-size:0.7rem; color:var(--warning); margin-top:2px; font-weight:600;">Low Stock (Min: ${p.minStock})</div>` : ''}
          ${p.stock === 0 ? `<div style="font-size:0.7rem; color:var(--danger); margin-top:2px; font-weight:600;">Out of Stock</div>` : ''}
        </td>
        <td><span class="badge ${p.status === 'Active' ? 'badge-success' : 'badge-warning'}">${p.status}</span></td>
        <td>
          <div style="display:flex; gap:4px; justify-content:center;">
            <button class="btn-icon" onclick="openProductModal('${p.id}')" title="Edit Product">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.83 20.04a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
            </button>
            <button class="btn-icon danger" onclick="handleProductDeletion('${p.id}')" title="Delete Product">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Opens Modal Overlay (empty for add, loaded for edit)
 */
function openProductModal(id = null) {
  const modal = document.getElementById('product-modal');
  const title = document.getElementById('modal-title-text');
  const form = document.getElementById('product-form');

  form.reset();
  activeEditId = id;

  // Uncheck all size checkboxes
  document.querySelectorAll('input[name="prod-sizes"]').forEach(cb => cb.checked = false);

  if (id) {
    title.textContent = 'Edit Product';
    const p = currentProducts.find(item => item.id === id);
    if (!p) return;

    document.getElementById('prod-id').value = p.id;
    document.getElementById('prod-name').value = p.name;
    document.getElementById('prod-sku').value = p.sku;
    document.getElementById('prod-barcode').value = p.barcode;
    document.getElementById('prod-gender').value = p.gender;
    
    // Refresh gender-specific categories first
    populateCategoryDropdown(p.gender, 'prod-category', false);
    document.getElementById('prod-category').value = p.category;

    document.getElementById('prod-brand').value = p.brand || '';
    document.getElementById('prod-color').value = p.colors.join(', ');
    document.getElementById('prod-purchase').value = p.purchasePrice;
    document.getElementById('prod-selling').value = p.sellingPrice;
    document.getElementById('prod-supplier').value = p.supplier;
    document.getElementById('prod-stock').value = p.stock;
    document.getElementById('prod-min-stock').value = p.minStock;
    document.getElementById('prod-status').value = p.status;
    document.getElementById('prod-description').value = p.description || '';

    // Check sizes
    if (p.sizes) {
      document.querySelectorAll('input[name="prod-sizes"]').forEach(cb => {
        if (p.sizes.includes(cb.value)) {
          cb.checked = true;
        }
      });
    }
  } else {
    title.textContent = 'Add New Product';
    document.getElementById('prod-id').value = '';
    // Suggest SKU on blank add
    populateCategoryDropdown('Girls', 'prod-category', false);
  }

  modal.classList.add('active');
}

/**
 * Closes product modal
 */
function closeProductModal() {
  document.getElementById('product-modal').classList.remove('active');
}

/**
 * Form Submit Processing
 */
function handleProductFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('prod-id').value;
  const name = document.getElementById('prod-name').value.trim();
  const sku = document.getElementById('prod-sku').value.trim();
  const barcode = document.getElementById('prod-barcode').value.trim();
  const gender = document.getElementById('prod-gender').value;
  const category = document.getElementById('prod-category').value;
  const brand = document.getElementById('prod-brand').value.trim();
  const colors = document.getElementById('prod-color').value.split(',').map(c => c.trim()).filter(Boolean);
  const purchasePrice = parseFloat(document.getElementById('prod-purchase').value);
  const sellingPrice = parseFloat(document.getElementById('prod-selling').value);
  const supplier = document.getElementById('prod-supplier').value;
  const stock = parseInt(document.getElementById('prod-stock').value);
  const minStock = parseInt(document.getElementById('prod-min-stock').value);
  const status = document.getElementById('prod-status').value;
  const description = document.getElementById('prod-description').value.trim();

  // Get selected sizes
  const sizes = [];
  document.querySelectorAll('input[name="prod-sizes"]:checked').forEach(cb => {
    sizes.push(cb.value);
  });

  if (sizes.length === 0) {
    window.Utils.showToast('Please select at least one available size.', 'error');
    return;
  }

  const activeUser = window.KappaStorage.getActiveUser();
  const stockHistory = window.KappaStorage.getStockHistory();

  if (id) {
    // Edit flow
    const index = currentProducts.findIndex(p => p.id === id);
    if (index !== -1) {
      const prevStock = currentProducts[index].stock;
      const stockDelta = stock - prevStock;

      // Update product item
      currentProducts[index] = {
        ...currentProducts[index],
        name, sku, barcode, gender, category, brand, sizes, colors,
        purchasePrice, sellingPrice, supplier, stock, minStock, status, description
      };

      // Log stock movement audit if quantities changed
      if (stockDelta !== 0) {
        const movementType = stockDelta > 0 ? 'Restock' : 'Reduction';
        const newLog = {
          id: `mv-${Date.now()}`,
          date: new Date().toISOString(),
          productId: id,
          productName: name,
          type: movementType,
          qty: Math.abs(stockDelta),
          operator: activeUser.name,
          notes: `Direct inventory adjustment (Modified stock from ${prevStock} to ${stock})`
        };
        stockHistory.push(newLog);
        window.KappaStorage.saveStockHistory(stockHistory);
      }

      window.Utils.showToast(`Product "${name}" updated successfully.`);
    }
  } else {
    // Add flow
    const newId = `prod-${Date.now()}`;
    const newProduct = {
      id: newId,
      name, sku, barcode, gender, category, brand, sizes, colors,
      purchasePrice, sellingPrice, supplier, stock, minStock, status, description
    };
    currentProducts.push(newProduct);

    // Log stock audit
    const newLog = {
      id: `mv-${Date.now()}`,
      date: new Date().toISOString(),
      productId: newId,
      productName: name,
      type: 'Restock',
      qty: stock,
      operator: activeUser.name,
      notes: 'Initial stock register on product creation'
    };
    stockHistory.push(newLog);
    window.KappaStorage.saveStockHistory(stockHistory);

    window.Utils.showToast(`Product "${name}" added to inventory.`);
  }

  // Save changes
  window.KappaStorage.saveProducts(currentProducts);
  renderProductsTable();
  closeProductModal();
}

/**
 * Processes catalog deletions with role block checks
 */
function handleProductDeletion(id) {
  const activeUser = window.KappaStorage.getActiveUser();

  // STAFF is unauthorized to delete records
  if (activeUser.role === 'staff') {
    alert('Access Denied: Staff roles are unauthorized to delete database records.');
    window.Utils.showToast('Deletion blocked: Unauthorized permission.', 'error');
    return;
  }

  const p = currentProducts.find(item => item.id === id);
  if (!p) return;

  if (confirm(`Are you sure you want to permanently delete "${p.name}" (SKU: ${p.sku}) from the catalog?`)) {
    // Remove from array
    currentProducts = currentProducts.filter(item => item.id !== id);
    window.KappaStorage.saveProducts(currentProducts);

    // Visual removal animation
    const row = document.getElementById(`row-${id}`);
    if (row) {
      row.style.transform = 'scale(0.9)';
      row.style.opacity = '0';
      setTimeout(() => {
        renderProductsTable();
      }, 250);
    } else {
      renderProductsTable();
    }

    window.Utils.showToast(`Product "${p.name}" has been deleted.`);
  }
}

// Bind handleProductDeletion to window scope for onclick actions
window.openProductModal = openProductModal;
window.handleProductDeletion = handleProductDeletion;
