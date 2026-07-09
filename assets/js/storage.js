/**
 * KAPPA ERP - Storage API & Data Seeding
 * Wraps localStorage access and populates initial mock data.
 */

const STORAGE_KEYS = {
  PRODUCTS: 'kappa_products',
  ORDERS: 'kappa_orders',
  CUSTOMERS: 'kappa_customers',
  SUPPLIERS: 'kappa_suppliers',
  STOCK_HISTORY: 'kappa_stock_history',
  SETTINGS: 'kappa_settings',
  USERS: 'kappa_users',
  ACTIVE_USER: 'kappa_active_user'
};

// Default Settings
const DEFAULT_SETTINGS = {
  storeName: 'KAPPA Store',
  storeLogo: 'KAPPA',
  gstNumber: '27AAPCK3948K1Z3',
  address: '102 Fashion Boulevard, Sector 5, Mumbai, MH - 400001',
  phone: '+91 98765 43210',
  email: 'admin@kappa-retail.com',
  currency: '₹',
  taxPercentage: 18,
  theme: 'light'
};

// Default Users (Staff Roles Simulation)
const DEFAULT_USERS = [
  { id: 'usr-1', name: 'Darren Patel', role: 'administrator', email: 'darren@kappa.com', active: true },
  { id: 'usr-2', name: 'Nisha Sharma', role: 'manager', email: 'nisha@kappa.com', active: false },
  { id: 'usr-3', name: 'Amit Verma', role: 'staff', email: 'amit@kappa.com', active: false }
];

// Pre-seeded suppliers
const DEFAULT_SUPPLIERS = [
  { id: 'sup-1', name: 'Heritage Silks', contact: 'Rajesh Mehta', phone: '+91 99334 22110', email: 'info@heritagesilks.in', pendingPayments: 24000, ordersCount: 12 },
  { id: 'sup-2', name: 'Ethnic Hub', contact: 'Priya Joshi', phone: '+91 98112 23344', email: 'orders@ethnichub.co', pendingPayments: 8500, ordersCount: 8 },
  { id: 'sup-3', name: 'Blue Line Fabrics', contact: 'Vikram Singh', phone: '+91 97766 55443', email: 'vikram@blueline.com', pendingPayments: 0, ordersCount: 15 },
  { id: 'sup-4', name: 'Activewear Co.', contact: 'David Lee', phone: '+91 90088 77665', email: 'sales@activewearco.com', pendingPayments: 15000, ordersCount: 5 },
  { id: 'sup-5', name: 'Apparel Junction', contact: 'Sunita Roy', phone: '+91 98888 12345', email: 'sunita@appareljunction.com', pendingPayments: 4500, ordersCount: 19 },
  { id: 'sup-6', name: 'Apex Garments', contact: 'Manoj Kumar', phone: '+91 91234 56789', email: 'manoj@apexgarments.com', pendingPayments: 32000, ordersCount: 22 },
  { id: 'sup-7', name: 'Urban Weaves', contact: 'Anjali Desai', phone: '+91 98765 00112', email: 'anjali@urbanweaves.com', pendingPayments: 0, ordersCount: 14 }
];

// Pre-seeded customers
const DEFAULT_CUSTOMERS = [
  { id: 'cust-1', name: 'Rohan Malhotra', email: 'rohan.m@gmail.com', phone: '+91 98100 12345', joinedDate: '2026-02-15', totalOrders: 6, outstandingBalance: 0 },
  { id: 'cust-2', name: 'Kirti Sen', email: 'kirti_s@yahoo.com', phone: '+91 98234 56789', joinedDate: '2026-03-10', totalOrders: 12, outstandingBalance: 1200 },
  { id: 'cust-3', name: 'Arjun Kapoor', email: 'arjun.kapoor@outlook.com', phone: '+91 99112 88776', joinedDate: '2026-04-01', totalOrders: 3, outstandingBalance: 4500 },
  { id: 'cust-4', name: 'Meera Nair', email: 'meera.nair@icloud.com', phone: '+91 98777 66554', joinedDate: '2026-05-18', totalOrders: 9, outstandingBalance: 0 },
  { id: 'cust-5', name: 'Dev Bajwa', email: 'dev.bajwa@gmail.com', phone: '+91 95000 11223', joinedDate: '2026-06-05', totalOrders: 2, outstandingBalance: 800 }
];

// Pre-seeded Products
const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Silk Wedding Lehenga',
    sku: 'G-LEH-SLK-01',
    barcode: '8901234560012',
    gender: 'Girls',
    category: 'Lehengas',
    brand: 'KAPPA Couture',
    sizes: ['S', 'M', 'L'],
    colors: ['Red', 'Pink'],
    purchasePrice: 5000,
    sellingPrice: 12000,
    supplier: 'Heritage Silks',
    stock: 15,
    minStock: 5,
    status: 'Active',
    description: 'Heavy embroidered traditional bridal silk lehenga choli with dupatta.'
  },
  {
    id: 'prod-2',
    name: 'Classic Cotton Kurti',
    sku: 'G-KUR-COT-02',
    barcode: '8901234560029',
    gender: 'Girls',
    category: 'Kurtis',
    brand: 'KAPPA Daily',
    sizes: ['M', 'L', 'XL'],
    colors: ['Blue', 'Yellow'],
    purchasePrice: 400,
    sellingPrice: 999,
    supplier: 'Ethnic Hub',
    stock: 45,
    minStock: 10,
    status: 'Active',
    description: 'Breathable daily wear cotton printed straight-cut kurti.'
  },
  {
    id: 'prod-3',
    name: 'Distressed Denim Jeans',
    sku: 'G-JNS-DEN-03',
    barcode: '8901234560036',
    gender: 'Girls',
    category: 'Jeans',
    brand: 'KAPPA Denim',
    sizes: ['28', '30', '32'],
    colors: ['Blue', 'Light Blue'],
    purchasePrice: 700,
    sellingPrice: 1899,
    supplier: 'Blue Line Fabrics',
    stock: 25,
    minStock: 8,
    status: 'Active',
    description: 'High-waist slim fit distressed denim jeans with stretch.'
  },
  {
    id: 'prod-4',
    name: 'Floral Print Skirt',
    sku: 'G-SKT-FLR-04',
    barcode: '8901234560043',
    gender: 'Girls',
    category: 'Skirts',
    brand: 'KAPPA Girl',
    sizes: ['S', 'M'],
    colors: ['White', 'Yellow'],
    purchasePrice: 300,
    sellingPrice: 799,
    supplier: 'Apparel Junction',
    stock: 18,
    minStock: 5,
    status: 'Active',
    description: 'Flowy high-waisted summer floral print midi skirt.'
  },
  {
    id: 'prod-5',
    name: 'Cropped Hoodie',
    sku: 'G-HOD-FLE-05',
    barcode: '8901234560050',
    gender: 'Girls',
    category: 'Hoodies',
    brand: 'KAPPA Sport',
    sizes: ['S', 'M', 'L'],
    colors: ['Black', 'White'],
    purchasePrice: 600,
    sellingPrice: 1499,
    supplier: 'Activewear Co.',
    stock: 3, // Low stock on purpose
    minStock: 5,
    status: 'Active',
    description: 'Cozy brushed fleece cropped hoodie with ribbed cuffs.'
  },
  {
    id: 'prod-6',
    name: 'Leather Handbag',
    sku: 'G-ACC-LTH-06',
    barcode: '8901234560067',
    gender: 'Girls',
    category: 'Accessories',
    brand: 'KAPPA Luxe',
    sizes: ['One Size'],
    colors: ['Brown', 'Black'],
    purchasePrice: 1200,
    sellingPrice: 3200,
    supplier: 'Heritage Silks',
    stock: 10,
    minStock: 3,
    status: 'Active',
    description: 'Premium faux leather structured tote bag with gold-tone hardware.'
  },
  {
    id: 'prod-7',
    name: 'Slim Fit Cotton Shirt',
    sku: 'B-SHR-COT-07',
    barcode: '8901234560074',
    gender: 'Boys',
    category: 'Shirts',
    brand: 'KAPPA Menswear',
    sizes: ['M', 'L', 'XL'],
    colors: ['White', 'Blue'],
    purchasePrice: 500,
    sellingPrice: 1299,
    supplier: 'Apex Garments',
    stock: 35,
    minStock: 10,
    status: 'Active',
    description: 'Formal double-ply structured formal cotton dress shirt.'
  },
  {
    id: 'prod-8',
    name: 'Urban Cargo Pants',
    sku: 'B-CRG-STT-08',
    barcode: '8901234560081',
    gender: 'Boys',
    category: 'Cargo',
    brand: 'KAPPA Street',
    sizes: ['30', '32', '34'],
    colors: ['Olive', 'Black'],
    purchasePrice: 800,
    sellingPrice: 1999,
    supplier: 'Urban Weaves',
    stock: 22,
    minStock: 6,
    status: 'Active',
    description: 'Multi-pocket tactical streetwear relaxed cargo trousers.'
  },
  {
    id: 'prod-9',
    name: 'Graphic Crewneck T-Shirt',
    sku: 'B-TSH-GRF-09',
    barcode: '8901234560098',
    gender: 'Boys',
    category: 'T-Shirts',
    brand: 'KAPPA Street',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Grey'],
    purchasePrice: 250,
    sellingPrice: 599,
    supplier: 'Apex Garments',
    stock: 50,
    minStock: 12,
    status: 'Active',
    description: 'Oversized heavy cotton crewneck graphic tee.'
  },
  {
    id: 'prod-10',
    name: 'Smart Casual Blazer',
    sku: 'B-BLZ-CAS-10',
    barcode: '8901234560104',
    gender: 'Boys',
    category: 'Blazers',
    brand: 'KAPPA Luxe',
    sizes: ['L', 'XL'],
    colors: ['Navy', 'Grey'],
    purchasePrice: 1800,
    sellingPrice: 4500,
    supplier: 'Urban Weaves',
    stock: 8,
    minStock: 3,
    status: 'Active',
    description: 'Unstructured slim-fit travel friendly stretch knit blazer.'
  },
  {
    id: 'prod-11',
    name: 'Heavyweight Winter Jacket',
    sku: 'B-JKT-PFR-11',
    barcode: '8901234560111',
    gender: 'Boys',
    category: 'Jackets',
    brand: 'KAPPA Sport',
    sizes: ['M', 'L', 'XL'],
    colors: ['Black'],
    purchasePrice: 1500,
    sellingPrice: 3800,
    supplier: 'Activewear Co.',
    stock: 0, // Out of stock on purpose
    minStock: 5,
    status: 'Active',
    description: 'Ultra-warm padded puffer jacket with water-resistant shell.'
  },
  {
    id: 'prod-12',
    name: 'Retro Aviator Sunglasses',
    sku: 'B-ACC-SUN-12',
    barcode: '8901234560128',
    gender: 'Boys',
    category: 'Accessories',
    brand: 'KAPPA Luxe',
    sizes: ['One Size'],
    colors: ['Gold', 'Silver'],
    purchasePrice: 200,
    sellingPrice: 899,
    supplier: 'Apparel Junction',
    stock: 12,
    minStock: 4,
    status: 'Active',
    description: 'Polarized scratch-resistant classic aviator sunglasses.'
  }
];

// Pre-seeded Orders
const DEFAULT_ORDERS = [
  {
    id: 'ord-1001',
    customerName: 'Rohan Malhotra',
    customerId: 'cust-1',
    date: '2026-07-09T10:15:00',
    items: [
      { productId: 'prod-7', name: 'Slim Fit Cotton Shirt', sku: 'B-SHR-COT-07', qty: 2, price: 1299 }
    ],
    subtotal: 2598,
    tax: 467.64,
    discount: 200,
    total: 2865.64,
    paymentStatus: 'Paid',
    orderStatus: 'Completed',
    paymentMethod: 'Credit Card'
  },
  {
    id: 'ord-1002',
    customerName: 'Kirti Sen',
    customerId: 'cust-2',
    date: '2026-07-09T14:30:00',
    items: [
      { productId: 'prod-2', name: 'Classic Cotton Kurti', sku: 'G-KUR-COT-02', qty: 1, price: 999 },
      { productId: 'prod-4', name: 'Floral Print Skirt', sku: 'G-SKT-FLR-04', qty: 1, price: 799 }
    ],
    subtotal: 1798,
    tax: 323.64,
    discount: 0,
    total: 2121.64,
    paymentStatus: 'Paid',
    orderStatus: 'Completed',
    paymentMethod: 'UPI'
  },
  {
    id: 'ord-1003',
    customerName: 'Arjun Kapoor',
    customerId: 'cust-3',
    date: '2026-07-08T11:00:00',
    items: [
      { productId: 'prod-10', name: 'Smart Casual Blazer', sku: 'B-BLZ-CAS-10', qty: 1, price: 4500 }
    ],
    subtotal: 4500,
    tax: 810.00,
    discount: 500,
    total: 4810.00,
    paymentStatus: 'Unpaid',
    orderStatus: 'Pending',
    paymentMethod: 'Cash on Delivery'
  },
  {
    id: 'ord-1004',
    customerName: 'Meera Nair',
    customerId: 'cust-4',
    date: '2026-07-05T16:20:00',
    items: [
      { productId: 'prod-3', name: 'Distressed Denim Jeans', sku: 'G-JNS-DEN-03', qty: 1, price: 1899 },
      { productId: 'prod-9', name: 'Graphic Crewneck T-Shirt', sku: 'B-TSH-GRF-09', qty: 2, price: 599 }
    ],
    subtotal: 3097,
    tax: 557.46,
    discount: 100,
    total: 3554.46,
    paymentStatus: 'Paid',
    orderStatus: 'Completed',
    paymentMethod: 'Net Banking'
  },
  {
    id: 'ord-1005',
    customerName: 'Dev Bajwa',
    customerId: 'cust-5',
    date: '2026-07-02T12:05:00',
    items: [
      { productId: 'prod-8', name: 'Urban Cargo Pants', sku: 'B-CRG-STT-08', qty: 1, price: 1999 }
    ],
    subtotal: 1999,
    tax: 359.82,
    discount: 0,
    total: 2358.82,
    paymentStatus: 'Paid',
    orderStatus: 'Cancelled',
    paymentMethod: 'UPI'
  }
];

// Pre-seeded Stock history
const DEFAULT_STOCK_HISTORY = [
  { id: 'mv-1', date: '2026-07-01T09:00:00', productId: 'prod-1', productName: 'Silk Wedding Lehenga', type: 'Restock', qty: 15, operator: 'Administrator', notes: 'Initial batch warehouse supply' },
  { id: 'mv-2', date: '2026-07-01T09:30:00', productId: 'prod-5', productName: 'Cropped Hoodie', type: 'Restock', qty: 5, operator: 'Administrator', notes: 'Initial store batch' },
  { id: 'mv-3', date: '2026-07-02T11:00:00', productId: 'prod-11', productName: 'Heavyweight Winter Jacket', type: 'Damaged', qty: 2, operator: 'Manager', notes: 'Received torn in shipping box' },
  { id: 'mv-4', date: '2026-07-05T16:20:00', productId: 'prod-3', productName: 'Distressed Denim Jeans', type: 'Reduction', qty: 1, operator: 'Staff', notes: 'Deducted for Order ord-1004' },
  { id: 'mv-5', date: '2026-07-05T16:20:00', productId: 'prod-9', productName: 'Graphic Crewneck T-Shirt', type: 'Reduction', qty: 2, operator: 'Staff', notes: 'Deducted for Order ord-1004' },
  { id: 'mv-6', date: '2026-07-06T15:00:00', productId: 'prod-5', productName: 'Cropped Hoodie', type: 'Reserved', qty: 2, operator: 'Manager', notes: 'On hold for customer order booking' },
  { id: 'mv-7', date: '2026-07-07T12:00:00', productId: 'prod-2', productName: 'Classic Cotton Kurti', type: 'Return', qty: 1, operator: 'Staff', notes: 'Returned from customer (wrong color fit)' }
];

// Helper wrapper for local storage
const Storage = {
  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error(`Error reading key ${key} from localStorage:`, e);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`Error writing key ${key} to localStorage:`, e);
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  }
};

// Database Accessor Methods
const KappaStorage = {
  getProducts() {
    return Storage.get(STORAGE_KEYS.PRODUCTS) || [];
  },
  saveProducts(products) {
    Storage.set(STORAGE_KEYS.PRODUCTS, products);
    // Dispatch custom event to notify other modules of updates
    window.dispatchEvent(new CustomEvent('kappa_products_updated', { detail: products }));
  },

  getOrders() {
    return Storage.get(STORAGE_KEYS.ORDERS) || [];
  },
  saveOrders(orders) {
    Storage.set(STORAGE_KEYS.ORDERS, orders);
    window.dispatchEvent(new CustomEvent('kappa_orders_updated', { detail: orders }));
  },

  getCustomers() {
    return Storage.get(STORAGE_KEYS.CUSTOMERS) || [];
  },
  saveCustomers(customers) {
    Storage.set(STORAGE_KEYS.CUSTOMERS, customers);
  },

  getSuppliers() {
    return Storage.get(STORAGE_KEYS.SUPPLIERS) || [];
  },
  saveSuppliers(suppliers) {
    Storage.set(STORAGE_KEYS.SUPPLIERS, suppliers);
  },

  getStockHistory() {
    return Storage.get(STORAGE_KEYS.STOCK_HISTORY) || [];
  },
  saveStockHistory(history) {
    Storage.set(STORAGE_KEYS.STOCK_HISTORY, history);
  },

  getSettings() {
    return Storage.get(STORAGE_KEYS.SETTINGS) || DEFAULT_SETTINGS;
  },
  saveSettings(settings) {
    Storage.set(STORAGE_KEYS.SETTINGS, settings);
    // Update body theme and trigger layout changes
    if (settings.theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
    window.dispatchEvent(new CustomEvent('kappa_settings_updated', { detail: settings }));
  },

  getUsers() {
    return Storage.get(STORAGE_KEYS.USERS) || [];
  },
  saveUsers(users) {
    Storage.set(STORAGE_KEYS.USERS, users);
  },

  getActiveUser() {
    return Storage.get(STORAGE_KEYS.ACTIVE_USER);
  },
  setActiveUser(user) {
    Storage.set(STORAGE_KEYS.ACTIVE_USER, user);
    if (user) {
      // Sync list state of active status
      const users = this.getUsers().map(u => ({ ...u, active: u.role === user.role }));
      this.saveUsers(users);
    }
    window.dispatchEvent(new CustomEvent('kappa_user_changed', { detail: user }));
  },

  clearActiveUser() {
    Storage.remove(STORAGE_KEYS.ACTIVE_USER);
  },

  /**
   * Initializes localStorage keys if not present
   */
  init() {
    if (!Storage.get(STORAGE_KEYS.SETTINGS)) {
      Storage.set(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    }
    if (!Storage.get(STORAGE_KEYS.USERS)) {
      Storage.set(STORAGE_KEYS.USERS, DEFAULT_USERS);
    }
    if (!Storage.get(STORAGE_KEYS.SUPPLIERS)) {
      Storage.set(STORAGE_KEYS.SUPPLIERS, DEFAULT_SUPPLIERS);
    }
    if (!Storage.get(STORAGE_KEYS.CUSTOMERS)) {
      Storage.set(STORAGE_KEYS.CUSTOMERS, DEFAULT_CUSTOMERS);
    }
    if (!Storage.get(STORAGE_KEYS.PRODUCTS)) {
      Storage.set(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    }
    if (!Storage.get(STORAGE_KEYS.ORDERS)) {
      Storage.set(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
    }
    if (!Storage.get(STORAGE_KEYS.STOCK_HISTORY)) {
      Storage.set(STORAGE_KEYS.STOCK_HISTORY, DEFAULT_STOCK_HISTORY);
    }

    // Apply active theme on boot
    const settings = this.getSettings();
    if (settings && settings.theme === 'dark') {
      document.body.classList.add('dark-theme');
    }
  }
};

// Initialize DB immediately on load
KappaStorage.init();

// Export to global scope
window.KappaStorage = KappaStorage;
