/**
 * KAPPA ERP - Boys Collection Controller
 * Manages Boys-specific categories, grid rendering, quick stock adjustments, and modals.
 */

const BOYS_CATEGORIES = ['All', 'T-Shirts', 'Shirts', 'Jeans', 'Cargo', 'Shorts', 'Track Pants', 'Formal Pants', 'Hoodies', 'Sweatshirts', 'Jackets', 'Blazers', 'Accessories'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', 'One Size'];

let activeCategory = 'All';
let productsList = [];

// Clean vector SVG paths for boys garment categories to use as premium placeholders
const CLOTHING_SVGS = {
  Shirts: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M25 15 L35 25 L50 15 L65 25 L75 15 L80 45 L70 45 L70 85 L30 85 L30 45 L20 45 Z" fill="#FFF9E6" stroke="#B27F00"/><path d="M50 15 L50 85" stroke="#B27F00"/><circle cx="50" cy="35" r="2" fill="#B27F00"/><circle cx="50" cy="50" r="2" fill="#B27F00"/><circle cx="50" cy="65" r="2" fill="#B27F00"/></svg>`,
  Blazers: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 15 L40 15 L50 35 L60 15 L80 15 L85 85 L15 85 Z" fill="#F3F4F6" stroke="#4B5563"/><path d="M20 15 L38 55 L50 85" stroke="#4B5563" stroke-width="3"/><path d="M80 15 L62 55 L50 85" stroke="#4B5563" stroke-width="3"/><circle cx="45" cy="60" r="2.5" fill="#1F2937"/><circle cx="45" cy="70" r="2.5" fill="#1F2937"/></svg>`,
  Cargo: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M30 15 L70 15 L72 50 L68 85 L51 85 L50 35 L49 85 L32 85 L28 50 Z" fill="#FFF9E6" stroke="#B27F00"/><rect x="25" y="40" width="10" height="12" rx="2" fill="#FFF4D4" stroke="#B27F00"/><rect x="65" y="40" width="10" height="12" rx="2" fill="#FFF4D4" stroke="#B27F00"/></svg>`,
  'T-Shirts': `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M30 15 L40 22 L50 15 L60 22 L70 15 L85 35 L70 35 L70 85 L30 85 L30 35 L15 35 Z" fill="#FFF9E6" stroke="#B27F00"/></svg>`,
  Accessories: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 35 L80 35 L85 75 L15 75 Z" fill="#FFF9E6" stroke="#B27F00"/><path d="M35 35 C35 20, 65 20, 65 35" stroke="#B27F00" stroke-width="3"/><circle cx="50" cy="55" r="6" fill="#F4B400"/></svg>`,
  default: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="25" y="15" width="50" height="60" rx="10" fill="#FFF9E6" stroke="#F4B400"/><path d="M35 45 C45 35, 55 35, 65 45" stroke="#F4B400" stroke-width="2"/></svg>`
};

function getGarmentSvg(category) {
  return CLOTHING_SVGS[category] || CLOTHING_SVGS.default;
}

document.addEventListener('DOMContentLoaded', () => {
  productsList = window.KappaStorage.getProducts();

  renderCategoryPills();
  renderBoysGrid();

  // Listeners
  document.getElementById('search-boys').addEventListener('input', renderBoysGrid);
  document.getElementById('filter-boys-size').addEventListener('change', renderBoysGrid);
  document.getElementById('filter-boys-stock').addEventListener('change', renderBoysGrid);
  
  // Modal handlers
  document.getElementById('btn-add-boys').addEventListener('click', () => openBoysModal());
  document.getElementById('boys-modal-close-btn').addEventListener('click', closeBoysModal);
  document.getElementById('btn-cancel-boys-modal').addEventListener('click', closeBoysModal);
  document.getElementById('boys-product-form').addEventListener('submit', handleBoysFormSubmit);
  document.getElementById('btn-gen-boys-sku').addEventListener('click', handleBoysSkuGen);

  // Fill modal defaults
  populateModalCategories();
  populateModalSizes();
  populateModalSuppliers();
});

/**
 * Render Category Navigation pills
 */
function renderCategoryPills() {
  const container = document.getElementById('boys-category-pills');
  if (!container) return;

  container.innerHTML = BOYS_CATEGORIES.map(cat => {
    const activeClass = cat === activeCategory ? 'active' : '';
    return `<div class="category-pill ${activeClass}" onclick="selectCategory('${cat}')">${cat}</div>`;
  }).join('');
}

function selectCategory(cat) {
  activeCategory = cat;
  renderCategoryPills();
  renderBoysGrid();
}

/**
 * Populates categories dropdown in modal Form
 */
function populateModalCategories() {
  const select = document.getElementById('boys-prod-category');
  // Skip "All"
  const cats = BOYS_CATEGORIES.slice(1);
  select.innerHTML = cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function populateModalSizes() {
  const container = document.getElementById('boys-sizes-container');
  container.innerHTML = SIZES.map(s => `
    <label class="flex-gap-sm" style="font-weight: 500;">
      <input type="checkbox" name="boys-prod-sizes" value="${s}">
      <span>${s}</span>
    </label>
  `).join('');
}

function populateModalSuppliers() {
  const select = document.getElementById('boys-prod-supplier');
  const suppliers = window.KappaStorage.getSuppliers();
  select.innerHTML = suppliers.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
}

/**
 * SKU Generator specialized for Boys collection
 */
function handleBoysSkuGen() {
  const category = document.getElementById('boys-prod-category').value;
  const name = document.getElementById('boys-prod-name').value || 'item';

  const cPrefix = category.slice(0, 3).toUpperCase();
  const nPrefix = name.slice(0, 3).toUpperCase().replace(/\s/g, '');
  const rand = Math.floor(100 + Math.random() * 900);

  document.getElementById('boys-prod-sku').value = `B-${cPrefix}-${nPrefix}-${rand}`;
  
  const barcode = document.getElementById('boys-prod-barcode');
  if (!barcode.value) {
    barcode.value = '89012' + Math.floor(10000000 + Math.random() * 90000000);
  }
}

/**
 * Filter products array based on filters and render grid cards
 */
function renderBoysGrid() {
  const search = document.getElementById('search-boys').value.toLowerCase().trim();
  const size = document.getElementById('filter-boys-size').value;
  const stock = document.getElementById('filter-boys-stock').value;

  let filtered = productsList.filter(p => p.gender === 'Boys');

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

  const grid = document.getElementById('boys-products-grid');
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="card" style="grid-column: 1/-1; text-align:center; padding:48px 0; color:var(--text-muted);">No garments found in Boys ${activeCategory} Collection</div>`;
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
          <span class="badge badge-info product-gender-badge">${p.category}</span>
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
function openBoysModal() {
  const modal = document.getElementById('boys-modal');
  document.getElementById('boys-product-form').reset();
  document.getElementById('boys-prod-id').value = '';
  document.querySelectorAll('input[name="boys-prod-sizes"]').forEach(cb => cb.checked = false);
  modal.classList.add('active');
}

function closeBoysModal() {
  document.getElementById('boys-modal').classList.remove('active');
}

function handleBoysFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('boys-prod-name').value.trim();
  const sku = document.getElementById('boys-prod-sku').value.trim();
  const barcode = document.getElementById('boys-prod-barcode').value.trim();
  const category = document.getElementById('boys-prod-category').value;
  const brand = document.getElementById('boys-prod-brand').value.trim();
  const colors = document.getElementById('boys-prod-color').value.split(',').map(c => c.trim()).filter(Boolean);
  const purchasePrice = parseFloat(document.getElementById('boys-prod-purchase').value);
  const sellingPrice = parseFloat(document.getElementById('boys-prod-selling').value);
  const supplier = document.getElementById('boys-prod-supplier').value;
  const stock = parseInt(document.getElementById('boys-prod-stock').value);
  const minStock = parseInt(document.getElementById('boys-prod-min-stock').value);
  const status = document.getElementById('boys-prod-status').value;

  const sizes = [];
  document.querySelectorAll('input[name="boys-prod-sizes"]:checked').forEach(cb => {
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
    gender: 'Boys',
    category, brand, sizes, colors,
    purchasePrice, sellingPrice, supplier, stock, minStock, status,
    description: `Garment added from Boys Collection page under ${category}.`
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
    notes: 'Initial stock register on Boys collection catalog creation'
  });
  window.KappaStorage.saveStockHistory(stockHistory);

  window.Utils.showToast(`"${name}" saved to Boys collection.`);
  closeBoysModal();
  renderBoysGrid();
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
      notes: `Quick restock adjustment via Boys Collection cards`
    });
    window.KappaStorage.saveStockHistory(stockHistory);

    window.Utils.showToast(`Restocked ${qty} units of "${p.name}".`);
    closeQuickStock();
    renderBoysGrid();
  }
}

// Global binders
window.selectCategory = selectCategory;
window.openQuickStock = openQuickStock;
window.closeQuickStock = closeQuickStock;
window.submitQuickStock = submitQuickStock;
