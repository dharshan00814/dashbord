/**
 * KAPPA ERP - Girls Collection Controller
 * Manages Girls-specific categories, grid rendering, quick stock additions, and modals.
 */

const GIRLS_CATEGORIES = ['All', 'Tops', 'T-Shirts', 'Shirts', 'Jeans', 'Leggings', 'Pants', 'Shorts', 'Skirts', 'Kurtis', 'Sarees', 'Lehengas', 'Hoodies', 'Jackets', 'Accessories'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', 'One Size'];

let activeCategory = 'All';
let productsList = [];

// Clean vector SVG paths for garment categories to use as premium placeholders
const CLOTHING_SVGS = {
  Lehengas: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M50 15 L35 45 L65 45 Z" fill="#FFF4D4" stroke="#F4B400"/><path d="M35 45 L15 85 L85 85 L65 45 Z" fill="#FFEAA7" stroke="#F4B400"/><path d="M25 85 L35 45 L50 85 M75 85 L65 45 L50 85" stroke="#E2A000" stroke-dasharray="2,2"/></svg>`,
  Sarees: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M30 15 C35 25, 45 25, 50 15 C55 25, 65 25, 70 15 L75 85 L25 85 Z" fill="#FFEAA7" stroke="#F4B400"/><path d="M25 85 C35 60, 65 50, 75 40" stroke="#E2A000" stroke-width="3"/></svg>`,
  Kurtis: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M35 15 L65 15 L70 50 L75 85 L60 85 L60 65 L40 65 L40 85 L25 85 L30 50 Z" fill="#FFF4D4" stroke="#F4B400"/><path d="M35 15 L40 30 L50 15 L60 30 L65 15" stroke="#F4B400"/></svg>`,
  Hoodies: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M50 10 C40 10, 35 20, 35 30 C35 35, 65 35, 65 30 C65 20, 60 10, 50 10 Z" fill="#E5E7EB" stroke="#9CA3AF"/><path d="M25 35 L75 35 L80 65 L70 65 L68 85 L32 85 L30 65 L20 65 Z" fill="#F3F4F6" stroke="#9CA3AF"/><path d="M45 35 L45 55 M55 35 L55 55" stroke="#9CA3AF"/></svg>`,
  Jeans: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M35 15 L65 15 L70 50 L65 85 L51 85 L50 45 L49 85 L35 85 L30 50 Z" fill="#EFF6FF" stroke="#3B82F6"/><path d="M35 25 L65 25" stroke="#3B82F6" stroke-dasharray="2,2"/></svg>`,
  default: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="25" y="15" width="50" height="60" rx="10" fill="#FFF9E6" stroke="#F4B400"/><path d="M35 45 C45 35, 55 35, 65 45" stroke="#F4B400" stroke-width="2"/></svg>`
};

function getGarmentSvg(category) {
  return CLOTHING_SVGS[category] || CLOTHING_SVGS.default;
}

document.addEventListener('DOMContentLoaded', () => {
  productsList = window.KappaStorage.getProducts();

  renderCategoryPills();
  renderGirlsGrid();

  // Listeners
  document.getElementById('search-girls').addEventListener('input', renderGirlsGrid);
  document.getElementById('filter-girls-size').addEventListener('change', renderGirlsGrid);
  document.getElementById('filter-girls-stock').addEventListener('change', renderGirlsGrid);
  
  // Modal handlers
  document.getElementById('btn-add-girls').addEventListener('click', () => openGirlsModal());
  document.getElementById('girls-modal-close-btn').addEventListener('click', closeGirlsModal);
  document.getElementById('btn-cancel-girls-modal').addEventListener('click', closeGirlsModal);
  document.getElementById('girls-product-form').addEventListener('submit', handleGirlsFormSubmit);
  document.getElementById('btn-gen-girls-sku').addEventListener('click', handleGirlsSkuGen);

  // Fill modal defaults
  populateModalCategories();
  populateModalSizes();
  populateModalSuppliers();
});

/**
 * Render Category Navigation pills
 */
function renderCategoryPills() {
  const container = document.getElementById('girls-category-pills');
  if (!container) return;

  container.innerHTML = GIRLS_CATEGORIES.map(cat => {
    const activeClass = cat === activeCategory ? 'active' : '';
    return `<div class="category-pill ${activeClass}" onclick="selectCategory('${cat}')">${cat}</div>`;
  }).join('');
}

function selectCategory(cat) {
  activeCategory = cat;
  renderCategoryPills();
  renderGirlsGrid();
}

/**
 * Populates categories dropdown in modal Form
 */
function populateModalCategories() {
  const select = document.getElementById('girls-prod-category');
  // Skip "All"
  const cats = GIRLS_CATEGORIES.slice(1);
  select.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function populateModalSizes() {
  const container = document.getElementById('girls-sizes-container');
  container.innerHTML = SIZES.map(s => `
    <label class="flex-gap-sm" style="font-weight: 500;">
      <input type="checkbox" name="girls-prod-sizes" value="${s}">
      <span>${s}</span>
    </label>
  `).join('');
}

function populateModalSuppliers() {
  const select = document.getElementById('girls-prod-supplier');
  const suppliers = window.KappaStorage.getSuppliers();
  select.innerHTML = suppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
}

/**
 * SKU Generator specialized for Girls collection
 */
function handleGirlsSkuGen() {
  const category = document.getElementById('girls-prod-category').value;
  const name = document.getElementById('girls-prod-name').value || 'item';

  const cPrefix = category.slice(0, 3).toUpperCase();
  const nPrefix = name.slice(0, 3).toUpperCase().replace(/\s/g, '');
  const rand = Math.floor(100 + Math.random() * 900);

  document.getElementById('girls-prod-sku').value = `G-${cPrefix}-${nPrefix}-${rand}`;
  
  const barcode = document.getElementById('girls-prod-barcode');
  if (!barcode.value) {
    barcode.value = '89012' + Math.floor(10000000 + Math.random() * 90000000);
  }
}

/**
 * Filter products array based on filters and render grid cards
 */
function renderGirlsGrid() {
  const search = document.getElementById('search-girls').value.toLowerCase().trim();
  const size = document.getElementById('filter-girls-size').value;
  const stock = document.getElementById('filter-girls-stock').value;

  let filtered = productsList.filter(p => p.gender === 'Girls');

  if (activeCategory !== 'All') {
    filtered = filtered.filter(p => p.category === activeCategory);
  }

  if (search) {
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(search) || 
      p.sku.toLowerCase().includes(search) ||
      p.barcode.includes(search)
    );
  }

  if (size) {
    filtered = filtered.filter(p => p.sizes && p.sizes.includes(size));
  }

  if (stock) {
    if (stock === 'healthy') {
      filtered = filtered.filter(p => p.stock > p.minStock);
    } else if (stock === 'low') {
      filtered = filtered.filter(p => p.stock > 0 && p.stock <= p.minStock);
    } else if (stock === 'out') {
      filtered = filtered.filter(p => p.stock === 0);
    }
  }

  const grid = document.getElementById('girls-products-grid');
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card" style="grid-column: 1/-1; text-align:center; padding:48px 0; color:var(--text-muted);">No garments found in Girls ${activeCategory} Collection</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    let stockClass = 'badge-success';
    let stockStatusText = `${p.stock} In Stock`;
    if (p.stock === 0) {
      stockClass = 'badge-danger';
      stockStatusText = 'Out of Stock';
    } else if (p.stock <= p.minStock) {
      stockClass = 'badge-warning';
      stockStatusText = `Low Stock (${p.stock})`;
    }

    return `
      <div class="product-card" id="card-${p.id}">
        <div class="product-image-container">
          <div style="width:120px; height:120px;">
            ${getGarmentSvg(p.category)}
          </div>
          <span class="badge badge-primary product-gender-badge">${p.category}</span>
        </div>
        <div class="product-info-body">
          <div class="product-brand">${p.brand || 'KAPPA'}</div>
          <div class="product-title-row">
            <span class="product-title" title="${p.name}">${p.name}</span>
          </div>
          <div class="product-sku">${p.sku}</div>
          <div style="margin-top:6px; display:flex; gap:4px; flex-wrap:wrap;">
            ${p.sizes.map(s => `<span style="font-size:0.7rem; background:var(--bg-gray); padding:2px 6px; border-radius:4px; font-weight:600;">${s}</span>`).join('')}
          </div>
          
          <div class="product-price-row">
            <div>
              <div class="product-price">${window.Utils.formatCurrency(p.sellingPrice)}</div>
              <div style="font-size:0.75rem; color:var(--text-muted); font-weight:500;">Cost: ${window.Utils.formatCurrency(p.purchasePrice)}</div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
              <span class="badge ${stockClass}">${stockStatusText}</span>
              <button class="btn btn-secondary btn-sm" style="padding:4px 8px; font-size:0.75rem;" onclick="openQuickStock('${p.id}', '${p.name.replace(/'/g, "\\'")}', '${p.sku}')">Restock</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Modal Handling
 */
function openGirlsModal() {
  const modal = document.getElementById('girls-modal');
  document.getElementById('girls-product-form').reset();
  document.getElementById('girls-prod-id').value = '';
  document.querySelectorAll('input[name="girls-prod-sizes"]').forEach(cb => cb.checked = false);
  modal.classList.add('active');
}

function closeGirlsModal() {
  document.getElementById('girls-modal').classList.remove('active');
}

function handleGirlsFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('girls-prod-name').value.trim();
  const sku = document.getElementById('girls-prod-sku').value.trim();
  const barcode = document.getElementById('girls-prod-barcode').value.trim();
  const category = document.getElementById('girls-prod-category').value;
  const brand = document.getElementById('girls-prod-brand').value.trim();
  const colors = document.getElementById('girls-prod-color').value.split(',').map(c => c.trim()).filter(Boolean);
  const purchasePrice = parseFloat(document.getElementById('girls-prod-purchase').value);
  const sellingPrice = parseFloat(document.getElementById('girls-prod-selling').value);
  const supplier = document.getElementById('girls-prod-supplier').value;
  const stock = parseInt(document.getElementById('girls-prod-stock').value);
  const minStock = parseInt(document.getElementById('girls-prod-min-stock').value);
  const status = document.getElementById('girls-prod-status').value;

  const sizes = [];
  document.querySelectorAll('input[name="girls-prod-sizes"]:checked').forEach(cb => {
    sizes.push(cb.value);
  });

  if (sizes.length === 0) {
    window.Utils.showToast('Select at least one size', 'error');
    return;
  }

  const activeUser = window.KappaStorage.getActiveUser();
  const newId = `prod-${Date.now()}`;
  
  const newGarment = {
    id: newId,
    name, sku, barcode,
    gender: 'Girls',
    category, brand, sizes, colors,
    purchasePrice, sellingPrice, supplier, stock, minStock, status,
    description: `Garment added from Girls Collection page under ${category}.`
  };

  productsList.push(newGarment);
  window.KappaStorage.saveProducts(productsList);

  // Add stock history movement log
  const stockHistory = window.KappaStorage.getStockHistory();
  stockHistory.push({
    id: `mv-${Date.now()}`,
    date: new Date().toISOString(),
    productId: newId,
    productName: name,
    type: 'Restock',
    qty: stock,
    operator: activeUser.name,
    notes: 'Initial stock register on Girls collection catalog creation'
  });
  window.KappaStorage.saveStockHistory(stockHistory);

  window.Utils.showToast(`"${name}" saved to Girls collection.`);
  closeGirlsModal();
  renderGirlsGrid();
}

/**
 * Quick stock adjustment triggers
 */
function openQuickStock(id, name, sku) {
  document.getElementById('quick-stock-prod-id').value = id;
  document.getElementById('quick-stock-name').textContent = name;
  document.getElementById('quick-stock-sku').textContent = sku;
  document.getElementById('quick-stock-qty').value = 10;
  
  document.getElementById('quick-stock-modal').classList.add('active');
}

function closeQuickStock() {
  document.getElementById('quick-stock-modal').classList.remove('active');
}

function submitQuickStock() {
  const id = document.getElementById('quick-stock-prod-id').value;
  const qty = parseInt(document.getElementById('quick-stock-qty').value);

  if (!qty || qty <= 0) {
    window.Utils.showToast('Please enter a valid stock count.', 'error');
    return;
  }

  const pIndex = productsList.findIndex(item => item.id === id);
  if (pIndex !== -1) {
    const p = productsList[pIndex];
    p.stock = parseInt(p.stock || 0) + qty;
    
    // Save product
    window.KappaStorage.saveProducts(productsList);

    // Save stock history movement log
    const activeUser = window.KappaStorage.getActiveUser();
    const stockHistory = window.KappaStorage.getStockHistory();
    stockHistory.push({
      id: `mv-${Date.now()}`,
      date: new Date().toISOString(),
      productId: id,
      productName: p.name,
      type: 'Restock',
      qty: qty,
      operator: activeUser.name,
      notes: `Quick restock adjustment via Girls Collection cards`
    });
    window.KappaStorage.saveStockHistory(stockHistory);

    window.Utils.showToast(`Restocked ${qty} units of "${p.name}".`);
    closeQuickStock();
    renderGirlsGrid();
  }
}

// Global binders
window.selectCategory = selectCategory;
window.openQuickStock = openQuickStock;
window.closeQuickStock = closeQuickStock;
window.submitQuickStock = submitQuickStock;
