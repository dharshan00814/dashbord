/**
 * KAPPA ERP - Reports Controller
 * Processes data aggregations, draws report canvases, and generates CSV spreadsheets.
 */

let activeReport = 'sales';
let products = [];
let orders = [];

document.addEventListener('DOMContentLoaded', () => {
  products = window.KappaStorage.getProducts();
  orders = window.KappaStorage.getOrders();

  // Load default report
  switchReport('sales');
});

/**
 * Tab switcher
 */
function switchReport(reportName) {
  activeReport = reportName;

  // Sync tab UI classes
  const tabs = ['sales', 'inventory', 'profit', 'stock'];
  tabs.forEach(t => {
    const btn = document.getElementById(`rep-tab-${t}`);
    if (btn) {
      if (t === reportName) {
        btn.className = 'btn btn-primary';
      } else {
        btn.className = 'btn btn-secondary';
      }
    }
  });

  // Re-generate metrics and charts
  generateReportData();
}

/**
 * Central aggregator
 */
function generateReportData() {
  // Reload storage arrays to get live figures
  products = window.KappaStorage.getProducts();
  orders = window.KappaStorage.getOrders();

  if (activeReport === 'sales') {
    generateSalesReport();
  } else if (activeReport === 'inventory') {
    generateInventoryReport();
  } else if (activeReport === 'profit') {
    generateProfitReport();
  } else if (activeReport === 'stock') {
    generateStockPerformanceReport();
  }
}

/**
 * 1. Sales Report Builder
 */
function generateSalesReport() {
  document.getElementById('report-chart-title').textContent = 'Sales Revenue Performance';
  document.getElementById('report-table-title').textContent = 'Sales Ledger Summary';

  // Completed orders
  const validOrders = orders.filter(o => o.orderStatus !== 'Cancelled');
  const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const aov = validOrders.length > 0 ? (revenue / validOrders.length) : 0;

  // KPIs
  const kpiGrid = document.getElementById('report-kpis-grid');
  kpiGrid.innerHTML = `
    <div class="card metric-card">
      <div class="metric-title">Gross Sales Revenue</div>
      <div class="metric-value">${window.Utils.formatCurrency(revenue)}</div>
      <div class="metric-footer"><span class="trend-up">Completed Bills</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Average Order Value (AOV)</div>
      <div class="metric-value">${window.Utils.formatCurrency(aov)}</div>
      <div class="metric-footer"><span style="color:var(--text-muted);">Per invoice average</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Billing Volume</div>
      <div class="metric-value">${validOrders.length} Invoices</div>
      <div class="metric-footer"><span class="badge badge-success">Completed</span></div>
    </div>
  `;

  // Headers
  document.getElementById('report-table-header').innerHTML = `
    <tr>
      <th>Order ID</th>
      <th>Billing Date</th>
      <th>Customer Name</th>
      <th>Subtotal</th>
      <th>Discount</th>
      <th>GST Tax</th>
      <th style="text-align:right;">Final Total</th>
    </tr>
  `;

  // Sort valid orders descending
  const sorted = [...validOrders].sort((a,b) => new Date(b.date) - new Date(a.date));

  // Rows
  document.getElementById('report-table-body').innerHTML = sorted.map(o => `
    <tr>
      <td style="font-weight:700;">#${o.id.replace('ord-', '')}</td>
      <td style="font-size:0.8rem; color:var(--text-muted);">${window.Utils.formatDate(o.date).split(',')[0]}</td>
      <td style="font-weight:600;">${o.customerName}</td>
      <td>${window.Utils.formatCurrency(o.subtotal)}</td>
      <td style="color:var(--danger);">${window.Utils.formatCurrency(o.discount)}</td>
      <td>${window.Utils.formatCurrency(o.tax)}</td>
      <td style="text-align:right; font-weight:700;">${window.Utils.formatCurrency(o.total)}</td>
    </tr>
  `).join('');

  // Plot Chart: Sales over time dates
  const chartLabels = sorted.slice(0, 7).reverse().map(o => '#' + o.id.replace('ord-',''));
  const chartData = sorted.slice(0, 7).reverse().map(o => o.total);
  drawCanvasChart('bar', chartLabels, chartData, 'Revenue (₹)', '#F4B400');
}

/**
 * 2. Inventory Report Builder
 */
function generateInventoryReport() {
  document.getElementById('report-chart-title').textContent = 'Inventory Level Shares';
  document.getElementById('report-table-title').textContent = 'Asset Stock Value';

  const assetCost = products.reduce((sum, p) => sum + (p.purchasePrice * p.stock), 0);
  const assetRetail = products.reduce((sum, p) => sum + (p.sellingPrice * p.stock), 0);
  const potentialProfit = assetRetail - assetCost;

  // KPIs
  const kpiGrid = document.getElementById('report-kpis-grid');
  kpiGrid.innerHTML = `
    <div class="card metric-card">
      <div class="metric-title">Asset Cost Value (COGS Valuation)</div>
      <div class="metric-value" style="color:var(--text-dark);">${window.Utils.formatCurrency(assetCost)}</div>
      <div class="metric-footer"><span style="color:var(--text-muted);">Stock Qty * Purchase Price</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Retail Asset Value (Retail Value)</div>
      <div class="metric-value">${window.Utils.formatCurrency(assetRetail)}</div>
      <div class="metric-footer"><span class="trend-up">Selling Price Valuation</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Potential Profits</div>
      <div class="metric-value" style="color:var(--success);">${window.Utils.formatCurrency(potentialProfit)}</div>
      <div class="metric-footer"><span class="badge badge-success">Markup Margin</span></div>
    </div>
  `;

  // Headers
  document.getElementById('report-table-header').innerHTML = `
    <tr>
      <th>Product Code</th>
      <th>Product Description</th>
      <th>Supplier</th>
      <th style="text-align:center;">Stock Qty</th>
      <th>Cost Price</th>
      <th>Selling Price</th>
      <th style="text-align:right;">Asset Cost Value</th>
    </tr>
  `;

  // Rows
  document.getElementById('report-table-body').innerHTML = products.map(p => {
    const val = p.purchasePrice * p.stock;
    return `
      <tr>
        <td style="font-family:monospace; font-size:0.8rem; font-weight:600;">${p.sku}</td>
        <td>
          <div style="font-weight:600; color:var(--text-dark);">${p.name}</div>
          <div style="font-size:0.75rem; color:var(--text-muted); font-weight:500;">${p.gender} / ${p.category}</div>
        </td>
        <td style="font-size:0.85rem; color:var(--text-muted);">${p.supplier}</td>
        <td style="text-align:center; font-weight:700;">${p.stock} units</td>
        <td>${window.Utils.formatCurrency(p.purchasePrice)}</td>
        <td>${window.Utils.formatCurrency(p.sellingPrice)}</td>
        <td style="text-align:right; font-weight:700;">${window.Utils.formatCurrency(val)}</td>
      </tr>
    `;
  }).join('');

  // Plot Chart: Category Stock quantities
  // Group stock count by category
  const catSums = {};
  products.forEach(p => {
    catSums[p.category] = (catSums[p.category] || 0) + p.stock;
  });
  const labels = Object.keys(catSums);
  const data = Object.values(catSums);

  drawCanvasChart('bar', labels, data, 'Stock Quantity', '#3B82F6');
}

/**
 * 3. Profit Report Builder
 */
function generateProfitReport() {
  document.getElementById('report-chart-title').textContent = 'Profit Margin Matrix';
  document.getElementById('report-table-title').textContent = 'Profits Summary Ledger';

  const validOrders = orders.filter(o => o.orderStatus !== 'Cancelled');
  
  let totalRevenue = 0;
  let totalCOGS = 0;

  // Rows builder
  const profitRows = validOrders.map(o => {
    totalRevenue += o.total;
    
    // Calculate cost price for this specific order
    let orderCost = 0;
    o.items.forEach(cItem => {
      // Find cost price from inventory. If product is deleted, fall back to a standard cost factor (e.g. 40% of selling)
      const p = products.find(prod => prod.id === cItem.productId);
      const unitCost = p ? p.purchasePrice : (cItem.price * 0.45);
      orderCost += (unitCost * cItem.qty);
    });

    totalCOGS += orderCost;
    
    const profit = o.total - orderCost;
    const marginPct = o.total > 0 ? ((profit / o.total) * 100) : 0;

    return {
      id: o.id,
      date: o.date,
      customer: o.customerName,
      revenue: o.total,
      cost: orderCost,
      profit: profit,
      margin: marginPct
    };
  });

  const netProfit = totalRevenue - totalCOGS;
  const netMarginPct = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100) : 0;

  // KPIs
  const kpiGrid = document.getElementById('report-kpis-grid');
  kpiGrid.innerHTML = `
    <div class="card metric-card">
      <div class="metric-title">Gross Revenue (Invoiced)</div>
      <div class="metric-value">${window.Utils.formatCurrency(totalRevenue)}</div>
      <div class="metric-footer"><span style="color:var(--text-muted);">Un-voided Total</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Cost of Goods Sold (COGS)</div>
      <div class="metric-value" style="color:var(--text-muted);">${window.Utils.formatCurrency(totalCOGS)}</div>
      <div class="metric-footer"><span style="color:var(--text-muted);">Acquisition costs asset flow</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Net Profit Margin</div>
      <div class="metric-value" style="color:var(--success);">${window.Utils.formatCurrency(netProfit)}</div>
      <div class="metric-footer"><span class="trend-up">${netMarginPct.toFixed(1)}% Gross Margin</span></div>
    </div>
  `;

  // Headers
  document.getElementById('report-table-header').innerHTML = `
    <tr>
      <th>Order ID</th>
      <th>Date</th>
      <th>Revenue (Sales)</th>
      <th>Product Costs (COGS)</th>
      <th>Gross Profit</th>
      <th style="text-align:right;">Profit Margin (%)</th>
    </tr>
  `;

  // Rows
  document.getElementById('report-table-body').innerHTML = profitRows.map(r => `
    <tr>
      <td style="font-weight:700;">#${r.id.replace('ord-', '')}</td>
      <td style="font-size:0.8rem; color:var(--text-muted);">${window.Utils.formatDate(r.date).split(',')[0]}</td>
      <td style="font-weight:600;">${window.Utils.formatCurrency(r.revenue)}</td>
      <td>${window.Utils.formatCurrency(r.cost)}</td>
      <td style="color:var(--success); font-weight:600;">${window.Utils.formatCurrency(r.profit)}</td>
      <td style="text-align:right; font-weight:700; color: #1F2937;">${r.margin.toFixed(1)}%</td>
    </tr>
  `).join('');

  // Plot Chart
  const labels = profitRows.slice(0, 7).reverse().map(r => '#' + r.id.replace('ord-', ''));
  const data = profitRows.slice(0, 7).reverse().map(r => r.profit);
  drawCanvasChart('line', labels, data, 'Profit Margin (₹)', '#10B981');
}

/**
 * 4. Stock Performance Report (Top sold products & categories)
 */
function generateStockPerformanceReport() {
  document.getElementById('report-chart-title').textContent = 'Top Selling Product Volumes';
  document.getElementById('report-table-title').textContent = 'Product Performance Ranking';

  const validOrders = orders.filter(o => o.orderStatus !== 'Cancelled');
  
  // Group sold quantities by product ID
  const salesMap = {};
  validOrders.forEach(o => {
    o.items.forEach(cItem => {
      if (!salesMap[cItem.productId]) {
        salesMap[cItem.productId] = {
          name: cItem.name,
          sku: cItem.sku,
          unitsSold: 0,
          revenue: 0
        };
      }
      salesMap[cItem.productId].unitsSold += cItem.qty;
      salesMap[cItem.productId].revenue += (cItem.price * cItem.qty);
    });
  });

  // Convert to array and sort descending by units sold
  const sortedSales = Object.values(salesMap).sort((a,b) => b.unitsSold - a.unitsSold);

  // Top Category solver
  const catSales = {};
  products.forEach(p => {
    // initialize
    catSales[p.category] = 0;
  });
  validOrders.forEach(o => {
    o.items.forEach(cItem => {
      const p = products.find(prod => prod.id === cItem.productId);
      if (p) {
        catSales[p.category] = (catSales[p.category] || 0) + cItem.qty;
      }
    });
  });

  let topCategory = 'N/A';
  let maxCatSales = 0;
  Object.keys(catSales).forEach(cat => {
    if (catSales[cat] > maxCatSales) {
      maxCatSales = catSales[cat];
      topCategory = cat;
    }
  });

  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const topProduct = sortedSales[0] ? sortedSales[0].name : 'N/A';

  // KPIs
  const kpiGrid = document.getElementById('report-kpis-grid');
  kpiGrid.innerHTML = `
    <div class="card metric-card">
      <div class="metric-title">Top Selling Product</div>
      <div class="metric-value" style="font-size:1.15rem; font-weight:700; height:36px; display:flex; align-items:center;">${topProduct}</div>
      <div class="metric-footer"><span class="trend-up">${sortedSales[0] ? sortedSales[0].unitsSold : 0} units sold</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Top Sold Category</div>
      <div class="metric-value">${topCategory}</div>
      <div class="metric-footer"><span style="color:var(--text-muted);">${maxCatSales} garments sold</span></div>
    </div>
    <div class="card metric-card">
      <div class="metric-title">Critical Out of Stock</div>
      <div class="metric-value" style="color:var(--danger);">${outOfStockCount} SKUs</div>
      <div class="metric-footer"><span class="badge badge-danger">Reorder Required</span></div>
    </div>
  `;

  // Headers
  document.getElementById('report-table-header').innerHTML = `
    <tr>
      <th style="width: 50px; text-align:center;">Rank</th>
      <th>Product Details</th>
      <th>SKU Code</th>
      <th style="text-align:center;">Units Sold</th>
      <th style="text-align:right;">Generated Sales Revenue</th>
    </tr>
  `;

  // Rows
  document.getElementById('report-table-body').innerHTML = sortedSales.map((s, idx) => `
    <tr>
      <td style="text-align:center; font-weight:700; color:var(--primary-hover);">#${idx + 1}</td>
      <td style="font-weight:600; color:var(--text-dark);">${s.name}</td>
      <td style="font-family:monospace; font-size:0.8rem;">${s.sku}</td>
      <td style="text-align:center; font-weight:700;">${s.unitsSold} units</td>
      <td style="text-align:right; font-weight:700; color: #1F2937;">${window.Utils.formatCurrency(s.revenue)}</td>
    </tr>
  `).join('');

  // Plot Chart
  const labels = sortedSales.slice(0, 5).map(s => s.sku);
  const data = sortedSales.slice(0, 5).map(s => s.unitsSold);
  drawCanvasChart('bar', labels, data, 'Units Sold', '#B27F00');
}

/**
 * Shared Canvas 2D Chart Renderer
 */
function drawCanvasChart(type, labels, data, title, color) {
  const canvas = document.getElementById('reportCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;

  ctx.clearRect(0, 0, width, height);

  if (labels.length === 0) {
    ctx.fillStyle = '#6B7280';
    ctx.font = '14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No data available for visual plotting', width / 2, height / 2);
    return;
  }

  const padding = { top: 20, right: 20, bottom: 40, left: 55 };
  const graphW = width - padding.left - padding.right;
  const graphH = height - padding.top - padding.bottom;

  const maxVal = Math.max(...data) * 1.15 || 10;
  const stepX = graphW / (labels.length - 0.5);

  // Draw Grid Lines & Labels
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '10px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  const gridCount = 4;
  for (let i = 0; i <= gridCount; i++) {
    const val = (maxVal / gridCount) * i;
    const y = padding.top + graphH - (i / gridCount) * graphH;
    
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    // label text formatting
    const printVal = val >= 1000 ? (val / 1000).toFixed(1) + 'k' : Math.round(val);
    ctx.fillText(printVal, padding.left - 8, y);
  }

  // Draw Data
  if (type === 'bar') {
    // Draw Bar charts
    const barWidth = stepX * 0.6;
    
    data.forEach((val, idx) => {
      const x = padding.left + idx * stepX + (stepX - barWidth) / 2;
      const valH = (val / maxVal) * graphH;
      const y = padding.top + graphH - valH;

      ctx.fillStyle = color;
      
      // Rounded top rectangles
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, barWidth, valH, [6, 6, 0, 0]);
      } else {
        ctx.rect(x, y, barWidth, valH);
      }
      ctx.fill();

      // Bottom label
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[idx], x + barWidth / 2, padding.top + graphH + 12);
    });
  } else {
    // Draw Line charts
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    const coords = data.map((val, idx) => {
      const x = padding.left + idx * stepX + stepX / 2;
      const y = padding.top + graphH - (val / maxVal) * graphH;
      return { x, y };
    });

    ctx.beginPath();
    coords.forEach((c, idx) => {
      if (idx === 0) ctx.moveTo(c.x, c.y);
      else ctx.lineTo(c.x, c.y);
    });
    ctx.stroke();

    // Draw area gradient
    const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + graphH);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
    ctx.fillStyle = grad;
    
    ctx.beginPath();
    ctx.moveTo(coords[0].x, padding.top + graphH);
    coords.forEach(c => ctx.lineTo(c.x, c.y));
    ctx.lineTo(coords[coords.length - 1].x, padding.top + graphH);
    ctx.closePath();
    ctx.fill();

    // dots & text
    coords.forEach((c, idx) => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[idx], c.x, padding.top + graphH + 12);
    });
  }
}

/**
 * CSV Generation Exporter tool (runs local downloads)
 */
function exportActiveReportToCSV() {
  const table = document.getElementById('report-data-table');
  if (!table) return;

  const rows = table.querySelectorAll('tr');
  if (rows.length === 0) {
    window.Utils.showToast('No report data to export.', 'warning');
    return;
  }

  let csvContent = '';

  rows.forEach(row => {
    const cols = row.querySelectorAll('th, td');
    const rowData = [];
    
    cols.forEach(col => {
      // Escape commas and clean typography signs like Currency ₹
      let text = col.textContent.replace(/"/g, '""').trim();
      if (text.includes(',')) {
        text = `"${text}"`;
      }
      rowData.push(text);
    });
    
    csvContent += rowData.join(',') + '\r\n';
  });

  // Download blob trigger
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `KAPPA_Report_${activeReport}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.Utils.showToast('CSV Report downloaded successfully.');
}

// Global Binders
window.switchReport = switchReport;
window.exportActiveReportToCSV = exportActiveReportToCSV;
