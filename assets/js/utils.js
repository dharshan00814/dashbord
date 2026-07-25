/**
 * KAPPA ERP - Utilities & Layout Renderer
 * Manages role routing, sidebar rendering, toasts, and UI formatting.
 */

// Define Page Permissions
const PAGE_PERMISSIONS = {
  'dashboard.html': ['administrator', 'manager', 'staff'],
  'inventory.html': ['administrator', 'manager', 'staff'],
  'girls.html': ['administrator', 'manager', 'staff'],
  'boys.html': ['administrator', 'manager', 'staff'],
  'stock.html': ['administrator', 'manager', 'staff'],
  'orders.html': ['administrator', 'manager', 'staff'],
  'customers.html': ['administrator', 'manager', 'staff'],
  'suppliers.html': ['administrator', 'manager', 'staff'],
  'reports.html': ['administrator', 'manager'], // staff blocked
  'users.html': ['administrator', 'manager', 'staff'], // all view, but staff restricted from deletions
  'settings.html': ['administrator'] // manager & staff blocked
};

const SVG_ICONS = {
  dashboard: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>`,
  inventory: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>`,
  girls: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>`,
  boys: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" /></svg>`,
  stock: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" /></svg>`,
  orders: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>`,
  customers: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>`,
  suppliers: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124l-.09-1.488a2.977 2.977 0 00-.518-1.516L19.5 10.5m-5.25 8.25v-5.25m0-3h11.25M12 10.5h1.5M10.5 4.5H18a2.25 2.25 0 012.25 2.25v3.75M3.75 14.25h16.5M3.75 14.25V7.5L5.25 6h9" /></svg>`,
  reports: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v5.25c0 .621-.504 1.125-1.125 1.125h-2.25A1.125 1.125 0 013 18.375v-5.25zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125v-9.75zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v14.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>`,
  users: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>`,
  settings: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.43l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.991l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`,
  close: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>`,
  menu: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="24" height="24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>`,
  bell: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="20" height="20"><path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>`
};

const Utils = {
  /**
   * Identifies current filename (e.g. dashboard.html)
   */
  getCurrentPageName() {
    const path = window.location.pathname;
    return path.substring(path.lastIndexOf('/') + 1) || 'index.html';
  },

  /**
   * Verifies if user is logged in via Supabase and has access permissions
   */
  async checkRoleAccess() {
    const page = this.getCurrentPageName();
    if (page === 'index.html' || page === 'login.html') return; // Skip login pages

    const { data: { session } } = await window.supabaseClient.supabase.auth.getSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    const activeUser = window.KappaStorage.getActiveUser();
    if (!activeUser) {
      // Map Supabase user to app user
      const appUser = {
        id: session.user.id,
        name: session.user.user_metadata ? session.user.user_metadata.full_name || session.user.email : session.user.email,
        role: session.user.user_metadata ? session.user.user_metadata.role || 'staff' : 'staff',
        email: session.user.email
      };
      window.KappaStorage.setActiveUser(appUser);
    }

    const permittedRoles = PAGE_PERMISSIONS[page];
    const userRole = activeUser ? activeUser.role : (session.user.user_metadata ? session.user.user_metadata.role || 'staff' : 'staff');
    if (permittedRoles && !permittedRoles.includes(userRole)) {
      alert(`Access Denied: ${userRole.toUpperCase()} role is not permitted to access settings or reports.`);
      window.location.href = 'dashboard.html';
    }
  },

  /**
   * Custom Notification Toast
   */
  showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconColor = '#1F2937';
    if (type === 'success') iconColor = '#10B981';
    if (type === 'error') iconColor = '#EF4444';
    if (type === 'warning') iconColor = '#F59E0B';

    toast.innerHTML = `
      <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background-color:${iconColor}; margin-right:4px;"></span>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  /**
   * Formats a number to currency using user settings
   */
  formatCurrency(value) {
    const settings = window.KappaStorage.getSettings();
    const currency = settings.currency || '₹';
    return `${currency} ${parseFloat(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },

  /**
   * Helper to format ISO Date strings
   */
  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  /**
   * Injects Sidebar and Header layouts dynamically
   */
  async renderLayout() {
    const page = this.getCurrentPageName();
    if (page === 'index.html' || page === 'login.html') return; // Skip login pages

    const { data: { session } } = await window.supabaseClient.supabase.auth.getSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    const activeUser = window.KappaStorage.getActiveUser();
    if (!activeUser) {
      const appUser = {
        id: session.user.id,
        name: session.user.user_metadata ? session.user.user_metadata.full_name || session.user.email : session.user.email,
        role: session.user.user_metadata ? session.user.user_metadata.role || 'staff' : 'staff',
        email: session.user.email
      };
      window.KappaStorage.setActiveUser(appUser);
    }

    const settings = window.KappaStorage.getSettings();
    const products = window.KappaStorage.getProducts();

    // Check low stock count for alert badge
    const lowStockCount = products.filter(p => p.stock <= p.minStock).length;

    // --- RENDER SIDEBAR ---
    let sidebar = document.getElementById('sidebar');
    if (!sidebar) {
      sidebar = document.createElement('aside');
      sidebar.id = 'sidebar';
      document.body.insertBefore(sidebar, document.body.firstChild);
    }

    const collapsedState = localStorage.getItem('kappa_sidebar_collapsed') === 'true';
    if (collapsedState) {
      sidebar.classList.add('collapsed');
    }

    // Prepare nav items
    const navItems = [
      { page: 'dashboard.html', label: 'Dashboard', icon: 'dashboard' },
      { page: 'inventory.html', label: 'Inventory', icon: 'inventory' },
      { page: 'girls.html', label: 'Girls Collection', icon: 'girls' },
      { page: 'boys.html', label: 'Boys Collection', icon: 'boys' },
      { page: 'stock.html', label: 'Stock Management', icon: 'stock' },
      { page: 'orders.html', label: 'Orders & POS', icon: 'orders' },
      { page: 'customers.html', label: 'Customers', icon: 'customers' },
      { page: 'suppliers.html', label: 'Suppliers', icon: 'suppliers' },
      { page: 'reports.html', label: 'Reports', icon: 'reports', roleRestriction: ['staff'] },
      { page: 'users.html', label: 'Users & Staff', icon: 'users' },
      { page: 'settings.html', label: 'Settings', icon: 'settings', roleRestriction: ['manager', 'staff'] }
    ];

    let navMarkup = '';
    navItems.forEach(item => {
      // Check if item is restricted for this user role
      if (item.roleRestriction && item.roleRestriction.includes(activeUser.role)) {
        return;
      }
      const isActive = page === item.page ? 'active' : '';
      navMarkup += `
        <a href="${item.page}" class="nav-item ${isActive}">
          ${SVG_ICONS[item.icon]}
          <span>${item.label}</span>
        </a>
      `;
    });

    const userInitial = activeUser.name.charAt(0).toUpperCase();

    sidebar.innerHTML = `
      <div class="logo-container">
        <div class="logo-icon">${settings.storeLogo.charAt(0)}</div>
        <div class="logo-text">${settings.storeName}</div>
      </div>
      <nav class="nav-menu">
        ${navMarkup}
      </nav>
      <div class="sidebar-footer">
        <div class="user-profile">
          <div class="avatar">${userInitial}</div>
          <div class="user-info">
            <span class="user-name">${activeUser.name}</span>
            <span class="user-role">${activeUser.role}</span>
          </div>
        </div>
        <button class="logout-btn" id="logout-trigger">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>
          <span>Sign Out</span>
        </button>
      </div>
    `;

    // --- RENDER HEADER BAR ---
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      let header = document.querySelector('.header-bar');
      if (!header) {
        header = document.createElement('header');
        header.className = 'header-bar';
        mainContent.insertBefore(header, mainContent.firstChild);
      }

      // Title mapped from page name
      let pageTitle = 'Dashboard';
      const foundNav = navItems.find(item => item.page === page);
      if (foundNav) pageTitle = foundNav.label;

      header.innerHTML = `
        <div class="header-left">
          <button class="menu-toggle" id="sidebar-toggle" aria-label="Toggle Sidebar">
            ${SVG_ICONS.menu}
          </button>
          <h1 class="page-title">${pageTitle}</h1>
        </div>
        <div class="header-right">
          <a href="stock.html" class="header-icon-btn" title="Low Stock Alerts" style="text-decoration: none;">
            ${SVG_ICONS.bell}
            ${lowStockCount > 0 ? `<span class="icon-badge">${lowStockCount}</span>` : ''}
          </a>
          <div class="flex-gap-sm">
            <div class="avatar" style="width:34px; height:34px; font-size:0.8rem;">${userInitial}</div>
            <span class="user-role" style="font-weight:600; color:var(--text-dark);">${activeUser.name} (${activeUser.role})</span>
          </div>
        </div>
      `;
    }

    // --- ATTACH LAYOUT EVENT LISTENERS ---
    document.getElementById('sidebar-toggle').addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        sidebar.classList.toggle('active-mobile');
      } else {
        sidebar.classList.toggle('collapsed');
        localStorage.setItem('kappa_sidebar_collapsed', sidebar.classList.contains('collapsed'));
      }
    });

    document.getElementById('logout-trigger').addEventListener('click', async () => {
      await window.supabaseClient.signOut();
      window.KappaStorage.clearActiveUser();
      window.KappaStorage.clearSession();
      window.location.href = 'login.html';
    });
  }
};

// Auto-run checks on page load
document.addEventListener('DOMContentLoaded', () => {
  Utils.checkRoleAccess();
  Utils.renderLayout();
});

// Export globally
window.Utils = Utils;
window.SVG_ICONS = SVG_ICONS;
