/**
 * KAPPA ERP - Users & Staff Controller
 * Manages employee credentials registry, simulator role swapping, and edit rules.
 */

let userRegistry = [];
let activeUser = null;

document.addEventListener('DOMContentLoaded', () => {
  userRegistry = window.KappaStorage.getUsers();
  activeUser = window.KappaStorage.getActiveUser();

  renderSimulatorSelector();
  renderStaffRegistry();

  // Switcher event
  document.getElementById('sim-user-select').addEventListener('change', handleSimulationUserSwitch);
  
  // Registry modals
  document.getElementById('btn-add-staff').addEventListener('click', () => openStaffModal());
  document.getElementById('staff-form').addEventListener('submit', handleStaffFormSubmit);
});

/**
 * Renders the switcher dropdown options
 */
function renderSimulatorSelector() {
  const select = document.getElementById('sim-user-select');
  if (!select) return;

  select.innerHTML = userRegistry.map(u => `
    <option value="${u.id}" ${activeUser && u.id === activeUser.id ? 'selected' : ''}>
      ${u.name} (${u.role.toUpperCase()})
    </option>
  `).join('');
}

/**
 * Handles instant simulation role switching
 */
function handleSimulationUserSwitch(e) {
  const targetId = e.target.value;
  const targetUser = userRegistry.find(u => u.id === targetId);

  if (targetUser) {
    window.KappaStorage.setActiveUser(targetUser);
    window.Utils.showToast(`Simulation switched to ${targetUser.name} (${targetUser.role.toUpperCase()})`);
    
    // Reload layout dynamically after delay to let toast display
    setTimeout(() => {
      window.location.reload();
    }, 800);
  }
}

/**
 * Populates staff registry details table
 */
function renderStaffRegistry() {
  const container = document.getElementById('staff-table-body');
  if (!container) return;

  if (userRegistry.length === 0) {
    container.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:var(--text-muted);">No staff registered</td></tr>`;
    return;
  }

  container.innerHTML = userRegistry.map(u => {
    const isLoggedUser = activeUser && u.id === activeUser.id;
    
    let roleBadge = 'badge-primary';
    if (u.role === 'administrator') roleBadge = 'badge-success';
    else if (u.role === 'manager') roleBadge = 'badge-warning';
    else if (u.role === 'staff') roleBadge = 'badge-info';

    return `
      <tr id="staff-row-${u.id}">
        <td>
          <div class="flex-gap-sm" style="font-weight: 600;">
            <div style="width: 28px; height: 28px; background: var(--bg-gray); border-radius: 6px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700;">
              ${u.name.charAt(0).toUpperCase()}
            </div>
            <span>${u.name}</span>
          </div>
        </td>
        <td style="font-size:0.85rem;">${u.email}</td>
        <td><span class="badge ${roleBadge}" style="text-transform: capitalize;">${u.role}</span></td>
        <td>
          ${isLoggedUser 
            ? `<span class="badge badge-success">Logged In (Session)</span>`
            : `<span class="badge badge-secondary" style="background:#E5E7EB; color:#4B5563;">Offline</span>`
          }
        </td>
        <td>
          <div style="display:flex; gap:4px; justify-content:center;">
            <button class="btn-icon" onclick="openStaffModal('${u.id}')" title="Edit Employee">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.83 20.04a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>
            </button>
            <button class="btn-icon danger" onclick="handleStaffDeletion('${u.id}')" title="Delete Employee" ${isLoggedUser ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Open Form modal
 */
function openStaffModal(id = null) {
  const modal = document.getElementById('staff-modal');
  const title = document.getElementById('staff-modal-title');
  const form = document.getElementById('staff-form');

  form.reset();

  if (id) {
    title.textContent = 'Edit Staff Member';
    const u = userRegistry.find(item => item.id === id);
    if (!u) return;

    document.getElementById('staff-id').value = u.id;
    document.getElementById('staff-name').value = u.name;
    document.getElementById('staff-email').value = u.email;
    document.getElementById('staff-role').value = u.role;
  } else {
    title.textContent = 'Register Staff Member';
    document.getElementById('staff-id').value = '';
  }

  modal.classList.add('active');
}

function closeStaffModal() {
  document.getElementById('staff-modal').classList.remove('active');
}

/**
 * Handle form submission
 */
function handleStaffFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('staff-id').value;
  const name = document.getElementById('staff-name').value.trim();
  const email = document.getElementById('staff-email').value.trim();
  const role = document.getElementById('staff-role').value;

  if (id) {
    // Edit
    const idx = userRegistry.findIndex(u => u.id === id);
    if (idx !== -1) {
      userRegistry[idx] = {
        ...userRegistry[idx],
        name, email, role
      };

      // Sync active simulation values if editing self
      if (activeUser && id === activeUser.id) {
        const updatedSelf = userRegistry[idx];
        window.KappaStorage.setActiveUser(updatedSelf);
        // Delay reload to update layout labels
        setTimeout(() => window.location.reload(), 500);
      }
      
      window.Utils.showToast(`Staff member "${name}" updated.`);
    }
  } else {
    // Add
    userRegistry.push({
      id: `usr-${Date.now()}`,
      name, email, role, active: false
    });
    window.Utils.showToast(`Staff member "${name}" registered.`);
  }

  window.KappaStorage.saveUsers(userRegistry);
  renderSimulatorSelector();
  renderStaffRegistry();
  closeStaffModal();
}

/**
 * Deletes staff records with role blocks
 */
function handleStaffDeletion(id) {
  if (activeUser && activeUser.role === 'staff') {
    alert('Access Denied: Staff roles are unauthorized to delete database records.');
    return;
  }

  if (activeUser && id === activeUser.id) {
    window.Utils.showToast('Deletion Blocked: Cannot delete active session user.', 'error');
    return;
  }

  const u = userRegistry.find(item => item.id === id);
  if (!u) return;

  if (confirm(`Are you sure you want to delete employee "${u.name}" (Role: ${u.role.toUpperCase()}) from the registry?`)) {
    userRegistry = userRegistry.filter(item => item.id !== id);
    window.KappaStorage.saveUsers(userRegistry);

    const row = document.getElementById(`staff-row-${id}`);
    if (row) {
      row.style.transform = 'scale(0.9)';
      row.style.opacity = '0';
      setTimeout(() => {
        renderSimulatorSelector();
        renderStaffRegistry();
      }, 250);
    } else {
      renderSimulatorSelector();
      renderStaffRegistry();
    }
    window.Utils.showToast(`Staff member "${u.name}" deleted.`);
  }
}

// Global Binders
window.openStaffModal = openStaffModal;
window.closeStaffModal = closeStaffModal;
window.handleStaffDeletion = handleStaffDeletion;
