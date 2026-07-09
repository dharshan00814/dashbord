/**
 * KAPPA ERP - Settings Controller
 * Manages store details form inputs, currency configs, and visual theme preferences.
 */

let activeSettings = null;

document.addEventListener('DOMContentLoaded', () => {
  // Load settings
  activeSettings = window.KappaStorage.getSettings();

  // Populate form
  populateSettingsForm();

  // Form submit
  document.getElementById('settings-form').addEventListener('submit', handleSettingsSave);
});

/**
 * Fills forms with configuration constants
 */
function populateSettingsForm() {
  if (!activeSettings) return;

  document.getElementById('set-name').value = activeSettings.storeName;
  document.getElementById('set-logo').value = activeSettings.storeLogo;
  document.getElementById('set-gst').value = activeSettings.gstNumber;
  document.getElementById('set-currency').value = activeSettings.currency || '₹';
  document.getElementById('set-tax').value = activeSettings.taxPercentage || 18;
  document.getElementById('set-phone').value = activeSettings.phone;
  document.getElementById('set-email').value = activeSettings.email;
  document.getElementById('set-address').value = activeSettings.address;
  document.getElementById('set-theme').value = activeSettings.theme || 'light';
}

/**
 * Handle form save
 */
function handleSettingsSave(e) {
  e.preventDefault();

  const storeName = document.getElementById('set-name').value.trim();
  const storeLogo = document.getElementById('set-logo').value.trim();
  const gstNumber = document.getElementById('set-gst').value.trim();
  const currency = document.getElementById('set-currency').value;
  const taxPercentage = parseFloat(document.getElementById('set-tax').value);
  const phone = document.getElementById('set-phone').value.trim();
  const email = document.getElementById('set-email').value.trim();
  const address = document.getElementById('set-address').value.trim();
  const theme = document.getElementById('set-theme').value;

  const newSettings = {
    storeName, storeLogo, gstNumber, currency, taxPercentage, phone, email, address, theme
  };

  // Save changes
  window.KappaStorage.saveSettings(newSettings);

  window.Utils.showToast('Configurations updated. Re-applying layout...');

  // Short delay, then reload to apply brand text & sidebar updates
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}
