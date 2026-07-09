/**
 * KAPPA ERP - Dashboard Controller
 * Updates metric cards, fetches recent records, and renders Canvas charts.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Load data from Storage
  const products = window.KappaStorage.getProducts();
  const orders = window.KappaStorage.getOrders();
  const stockHistory = window.KappaStorage.getStockHistory();

  // Update Metric Cards
  updateMetricCards(products, orders, stockHistory);

  // Render Recent Tables
  renderRecentOrders(orders);
  renderRecentProducts(products);

  // Draw Charts
  drawMonthlySalesChart(orders);
  drawStockBreakdownChart(products);
});

/**
 * Calculates and updates all 10 metric cards
 */
function updateMetricCards(products, orders, stockHistory) {
  // 1. Total Products (SKUs)
  document.getElementById('val-total-products').textContent = products.length;

  // 2. Total Stock Quantity
  const totalStock = products.reduce((sum, p) => sum + parseInt(p.stock || 0), 0);
  document.getElementById('val-total-stock').textContent = totalStock;

  // 3. Girls Products
  const girlsCount = products.filter(p => p.gender === 'Girls').length;
  document.getElementById('val-girls-products').textContent = girlsCount;

  // 4. Boys Products
  const boysCount = products.filter(p => p.gender === 'Boys').length;
  document.getElementById('val-boys-products').textContent = boysCount;

  // 5. Today's Orders (We base "today" on the simulation date 2026-07-09)
  const todayStr = '2026-07-09';
  const todayOrders = orders.filter(o => o.date.startsWith(todayStr));
  document.getElementById('val-today-orders').textContent = todayOrders.length;
  document.getElementById('val-today-orders-trend').textContent = todayOrders.length > 0 ? `${todayOrders.length} New sales` : 'No recent sales';

  // 6. Monthly Revenue (July 2026, status != Cancelled)
  const currentMonthStr = '2026-07';
  const monthlyRevenue = orders
    .filter(o => o.date.startsWith(currentMonthStr) && o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
  
  document.getElementById('val-monthly-revenue').textContent = window.Utils.formatCurrency(monthlyRevenue);

  // 7. Low Stock (0 < stock <= minStock)
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
  document.getElementById('val-low-stock').textContent = lowStockCount;

  // 8. Out of Stock (stock == 0)
  const outOfStockCount = products.filter(p => p.stock === 0).length;
  document.getElementById('val-out-of-stock').textContent = outOfStockCount;

  // 9. Reserved Stock (Calculate sum of all history logs marked as 'Reserved')
  const reservedStock = stockHistory
    .filter(h => h.type === 'Reserved')
    .reduce((sum, h) => sum + parseInt(h.qty || 0), 0);
  document.getElementById('val-reserved-stock').textContent = reservedStock;

  // 10. Pending Orders
  const pendingOrders = orders.filter(o => o.orderStatus === 'Pending');
  document.getElementById('val-pending-orders').textContent = pendingOrders.length;
  const pendingBadge = document.getElementById('val-pending-orders-badge');
  if (pendingOrders.length > 0) {
    pendingBadge.className = 'badge badge-danger';
    pendingBadge.textContent = 'Action Required';
  } else {
    pendingBadge.className = 'badge badge-success';
    pendingBadge.textContent = 'Up to Date';
  }
}

/**
 * Renders recent 5 orders in table
 */
function renderRecentOrders(orders) {
  const container = document.getElementById('tbl-recent-orders');
  if (!container) return;

  // Sort by date descending
  const sorted = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  if (sorted.length === 0) {
    container.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No orders found</td></tr>`;
    return;
  }

  container.innerHTML = sorted.map(o => {
    let statusClass = 'badge-warning';
    if (o.orderStatus === 'Completed') statusClass = 'badge-success';
    if (o.orderStatus === 'Cancelled') statusClass = 'badge-danger';

    return `
      <tr>
        <td><a href="orders.html" style="font-weight:600; color:var(--text-dark); text-decoration:none;">#${o.id.replace('ord-', '')}</a></td>
        <td style="font-weight: 500;">${o.customerName}</td>
        <td style="font-weight: 600;">${window.Utils.formatCurrency(o.total)}</td>
        <td><span class="badge ${statusClass}">${o.orderStatus}</span></td>
      </tr>
    `;
  }).join('');
}

/**
 * Renders recent 5 products in table
 */
function renderRecentProducts(products) {
  const container = document.getElementById('tbl-recent-products');
  if (!container) return;

  // Slice last 5 added
  const recent = products.slice(-5).reverse();

  if (recent.length === 0) {
    container.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No products in inventory</td></tr>`;
    return;
  }

  container.innerHTML = recent.map(p => {
    let stockClass = 'badge-success';
    if (p.stock === 0) stockClass = 'badge-danger';
    else if (p.stock <= p.minStock) stockClass = 'badge-warning';

    return `
      <tr>
        <td>
          <div class="flex-gap-sm" style="font-weight: 600;">
            <div style="width: 28px; height: 28px; background: var(--primary-light); border-radius: 6px; display:flex; align-items:center; justify-content:center; font-size:0.75rem; font-weight:700;">
              ${p.name.charAt(0)}
            </div>
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:140px;">${p.name}</span>
          </div>
        </td>
        <td style="font-family:monospace; font-size:0.8rem;">${p.sku}</td>
        <td style="font-weight: 600;">${window.Utils.formatCurrency(p.sellingPrice)}</td>
        <td><span class="badge ${stockClass}">${p.stock} units</span></td>
      </tr>
    `;
  }).join('');
}

/**
 * Custom line chart drawn using Canvas 2D
 */
function drawMonthlySalesChart(orders) {
  const canvas = document.getElementById('monthlySalesChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  
  // Set dimensions with HDPI support
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;

  // Monthly breakdown sums for July (we simulate historical months leading to July)
  const dataPoints = [15000, 22000, 18500, 31000, 25000, 42000, 38500]; // Jan to Jul
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];

  // Apply actual dynamic values for July
  const currentMonthStr = '2026-07';
  const realJulySales = orders
    .filter(o => o.date.startsWith(currentMonthStr) && o.orderStatus !== 'Cancelled')
    .reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
  dataPoints[dataPoints.length - 1] = realJulySales; // Update July

  const maxVal = Math.max(...dataPoints) * 1.2;
  const minVal = 0;

  const padding = { top: 20, right: 20, bottom: 40, left: 55 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;

  // Clear Canvas
  ctx.clearRect(0, 0, width, height);

  // Draw Grid Lines and Labels
  const gridLines = 5;
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '11px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= gridLines; i++) {
    const val = minVal + (maxVal - minVal) * (i / gridLines);
    const y = padding.top + graphHeight - (i / gridLines) * graphHeight;
    
    // Grid line
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    // Value Label
    ctx.fillText('₹' + Math.round(val / 1000) + 'k', padding.left - 10, y);
  }

  // Calculate coordinates
  const coords = [];
  const stepX = graphWidth / (dataPoints.length - 1);
  for (let i = 0; i < dataPoints.length; i++) {
    const x = padding.left + i * stepX;
    const y = padding.top + graphHeight - ((dataPoints[i] - minVal) / (maxVal - minVal)) * graphHeight;
    coords.push({ x, y, val: dataPoints[i], label: labels[i] });
  }

  // Draw Area under curve (Gradient)
  const areaGradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + graphHeight);
  areaGradient.addColorStop(0, 'rgba(244, 180, 0, 0.3)');
  areaGradient.addColorStop(1, 'rgba(244, 180, 0, 0.0)');

  ctx.fillStyle = areaGradient;
  ctx.beginPath();
  ctx.moveTo(coords[0].x, padding.top + graphHeight);
  
  // Curve calculation (Bezier approximation)
  for (let i = 0; i < coords.length; i++) {
    if (i === 0) {
      ctx.lineTo(coords[0].x, coords[0].y);
    } else {
      const cpX1 = coords[i - 1].x + stepX / 3;
      const cpY1 = coords[i - 1].y;
      const cpX2 = coords[i].x - stepX / 3;
      const cpY2 = coords[i].y;
      ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, coords[i].x, coords[i].y);
    }
  }
  ctx.lineTo(coords[coords.length - 1].x, padding.top + graphHeight);
  ctx.closePath();
  ctx.fill();

  // Draw Line
  ctx.strokeStyle = '#F4B400';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  
  for (let i = 0; i < coords.length; i++) {
    if (i === 0) {
      ctx.moveTo(coords[0].x, coords[0].y);
    } else {
      const cpX1 = coords[i - 1].x + stepX / 3;
      const cpY1 = coords[i - 1].y;
      const cpX2 = coords[i].x - stepX / 3;
      const cpY2 = coords[i].y;
      ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, coords[i].x, coords[i].y);
    }
  }
  ctx.stroke();

  // Draw Points & Labels at bottom
  ctx.fillStyle = '#1F2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  coords.forEach((pt, index) => {
    // Draw Label text at bottom
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText(pt.label, pt.x, padding.top + graphHeight + 10);

    // Draw coordinate dots
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#F4B400';
    ctx.lineWidth = 3;
    ctx.stroke();
  });
}

/**
 * Custom Doughnut chart for Stock Status Breakdown
 */
function drawStockBreakdownChart(products) {
  const canvas = document.getElementById('stockBreakdownChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;

  // Breakdown classifications
  const healthy = products.filter(p => p.stock > p.minStock).length;
  const low = products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
  const out = products.filter(p => p.stock === 0).length;

  const total = healthy + low + out;
  if (total === 0) return;

  const segments = [
    { label: 'Healthy', value: healthy, color: '#10B981' },
    { label: 'Low Stock', value: low, color: '#F59E0B' },
    { label: 'Out of Stock', value: out, color: '#EF4444' }
  ];

  ctx.clearRect(0, 0, width, height);

  const centerX = width / 2.8;
  const centerY = height / 2;
  const radius = Math.min(centerX, centerY) * 0.75;
  const innerRadius = radius * 0.55;

  let startAngle = -Math.PI / 2;

  segments.forEach(seg => {
    if (seg.value === 0) return;
    const sliceAngle = (seg.value / total) * Math.PI * 2;

    // Draw outer segment slice
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
    ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
    ctx.closePath();
    
    ctx.fillStyle = seg.color;
    ctx.fill();

    startAngle += sliceAngle;
  });

  // Center hole matching background theme color
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
  const theme = window.KappaStorage.getSettings().theme;
  ctx.fillStyle = theme === 'dark' ? '#151B26' : '#FFFFFF';
  ctx.fill();

  // Draw Legend Sidebar inside Canvas
  const legendX = centerX + radius + 25;
  const startLegendY = centerY - (segments.length * 20) / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  segments.forEach((seg, idx) => {
    const y = startLegendY + idx * 24;
    
    // Draw indicator square
    ctx.fillStyle = seg.color;
    ctx.fillRect(legendX, y - 6, 12, 12);

    // Text Label
    ctx.fillStyle = theme === 'dark' ? '#F3F4F6' : '#1F2937';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.fillText(`${seg.value} ${seg.label}`, legendX + 20, y);
    
    // Percentage helper
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '10px Inter, sans-serif';
    const percent = Math.round((seg.value / total) * 100);
    ctx.fillText(`${percent}% share`, legendX + 20, y + 12);
  });
}
