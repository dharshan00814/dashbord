/**
 * KAPPA ERP - Storage API & Data Seeding
 * Wraps localStorage access and populates initial mock data.
 */

const STORAGE_KEYS = {
  PRODUCTS: 'kappa_products_prod',
  ORDERS: 'kappa_orders_prod',
  CUSTOMERS: 'kappa_customers_prod',
  SUPPLIERS: 'kappa_suppliers_prod',
  STOCK_HISTORY: 'kappa_stock_history_prod',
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

// Empty seed databases for production
const DEFAULT_SUPPLIERS = [];
const DEFAULT_CUSTOMERS = [];
const DEFAULT_PRODUCTS = [];
const DEFAULT_ORDERS = [];
const DEFAULT_STOCK_HISTORY = [];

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

  getSession() {
    return Storage.get('kappa_supabase_session');
  },
  setSession(session) {
    Storage.set('kappa_supabase_session', session);
  },
  clearSession() {
    Storage.remove('kappa_supabase_session');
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
