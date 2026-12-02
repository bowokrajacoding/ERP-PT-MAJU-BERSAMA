// ============================================================================
// ERP Maju Bersama (ERP-MB) - Prototipe Interaktif
// Sesuai Bab III Laporan: 7 Peran, 7 Modul, Alur Terintegrasi MRP & Jurnal
// ============================================================================

const ROLES = [
  'Manajer / Direktur',
  'Staf Pemasaran',
  'Staf Pembelian',
  'Staf Gudang',
  'Staf Produksi',
  'Staf Keuangan',
  'Administrator Sistem'
];

// Tabel 3.3 Hak Akses Menu per Peran (K = Kelola/Input, L = Lihat saja, null = Tidak ada akses)
const ROLE_ACCESS = {
  'Administrator Sistem': {
    dasbor: 'L', pembelian: 'L', gudang: 'L', produksi: 'L', penjualan: 'L', keuangan: 'L', administrasi: 'K'
  },
  'Staf Pembelian': {
    dasbor: null, pembelian: 'K', gudang: 'L', produksi: 'L', penjualan: null, keuangan: null, administrasi: null
  },
  'Staf Gudang': {
    dasbor: null, pembelian: 'L', gudang: 'K', produksi: 'L', penjualan: 'L', keuangan: null, administrasi: null
  },
  'Staf Produksi': {
    dasbor: null, pembelian: null, gudang: 'L', produksi: 'K', penjualan: 'L', keuangan: null, administrasi: null
  },
  'Staf Pemasaran': {
    dasbor: null, pembelian: null, gudang: 'L', produksi: null, penjualan: 'K', keuangan: null, administrasi: null
  },
  'Staf Keuangan': {
    dasbor: null, pembelian: 'L', gudang: 'L', produksi: 'L', penjualan: 'L', keuangan: 'K', administrasi: null
  },
  'Manajer / Direktur': {
    dasbor: 'L', pembelian: 'L', gudang: 'L', produksi: 'L', penjualan: 'L', keuangan: 'L', administrasi: null
  }
};

const MODULES = [
  { id: 'dasbor', label: 'Dasbor', icon: '📊', subtitle: 'Ringkasan KPI, analisis CVP/BEP, dan jurnal terbaru' },
  { id: 'penjualan', label: 'Penjualan', icon: '🛒', subtitle: 'Pencatatan pesanan pelanggan, pengecekan stok, dan faktur' },
  { id: 'gudang', label: 'Gudang', icon: '📦', subtitle: 'Stok bahan baku dan barang jadi secara real-time' },
  { id: 'pembelian', label: 'Pembelian', icon: '🧾', subtitle: 'Purchase Order (PO) otomatis dari MRP dan penerimaan bahan' },
  { id: 'produksi', label: 'Produksi', icon: '⚙️', subtitle: 'Bill of Materials (BOM), perintah produksi MRP, dan penyelesaian' },
  { id: 'keuangan', label: 'Keuangan', icon: '💰', subtitle: 'Piutang usaha, utang pemasok, dan jurnal otomatis' },
  { id: 'administrasi', label: 'Administrasi', icon: '🛡️', subtitle: 'Pengguna, hak akses peran, data master, dan jejak audit' }
];

// Data Awal Sesuai Laporan (Bab II, Bab III 3.7, Lampiran B)
function createInitialState() {
  return {
    currentRole: 'Manajer / Direktur',
    activeModule: 'dasbor',
    seq: { order: 1, wo: 1, po: 1, inv: 1, jrn: 1 },
    products: [
      { id: 'P-01', name: 'Setrika listrik', price: 120000, costVar: 75000, tkOverhead: 30000, stock: 300, minStock: 50 },
      { id: 'P-02', name: 'Blender', price: 120000, costVar: 75000, tkOverhead: 20000, stock: 150, minStock: 50 }
    ],
    materials: [
      { id: 'M-01', name: 'Motor listrik', stock: 200, minStock: 50, price: 40000, unit: 'unit', supplier: 'PT Dinamo Nusantara' },
      { id: 'M-02', name: 'Plastik ABS', stock: 900, minStock: 200, price: 5000, unit: 'unit', supplier: 'CV Polimer Jaya' },
      { id: 'M-03', name: 'Elemen pemanas', stock: 400, minStock: 100, price: 35000, unit: 'unit', supplier: 'PT Elektro Mandiri' }
    ],
    bom: {
      'P-01': [
        { materialId: 'M-03', qty: 1 },
        { materialId: 'M-02', qty: 2 }
      ],
      'P-02': [
        { materialId: 'M-01', qty: 1 },
        { materialId: 'M-02', qty: 3 }
      ]
    },
    customers: [
      { id: 'C-01', name: 'Toko Elektronik Jaya', city: 'Palembang' },
      { id: 'C-02', name: 'CV Rumah Tangga Makmur', city: 'Jakarta' },
      { id: 'C-03', name: 'PT Sentosa Abadi', city: 'Bandung' }
    ],
    suppliers: [
      { id: 'S-01', name: 'PT Dinamo Nusantara', item: 'Motor listrik' },
      { id: 'S-02', name: 'CV Polimer Jaya', item: 'Plastik ABS' },
      { id: 'S-03', name: 'PT Elektro Mandiri', item: 'Elemen pemanas' }
    ],
    orders: [],
    workOrders: [],
    purchaseOrders: [],
    invoices: [],
    journals: [],
    auditLogs: [
      { time: nowStr(), actor: 'Sistem', action: 'Inisialisasi basis data contoh ERP-MB' }
    ]
  };
}

let state = createInitialState();

// ============================================================================
// Utilitas Format & Logging
// ============================================================================
function rp(amount) {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID');
}

function nowStr() {
  const d = new Date();
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function pad3(n) {
  return String(n).padStart(3, '0');
}

function addAudit(action) {
  state.auditLogs.unshift({
    time: nowStr(),
    actor: state.currentRole,
    action
  });
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 4200);
}

function getAccess(moduleId) {
  return ROLE_ACCESS[state.currentRole]?.[moduleId] || null;
}

function canManage(moduleId) {
  return getAccess(moduleId) === 'K';
}

// Staf Gudang dapat menekan "Terima barang" pada halaman Pembelian & Gudang (Tabel 3.4 & Black Box #5)
function canReceivePO() {
  return state.currentRole === 'Staf Gudang';
}

// ============================================================================
// Logika Bisnis Terintegrasi (Gambar 3.3 & Lampiran B)
// ============================================================================
function getMaterial(id) {
  return state.materials.find(m => m.id === id);
}

function getProduct(id) {
  return state.products.find(p => p.id === id);
}

function getCustomer(id) {
  return state.customers.find(c => c.id === id);
}

function addJournal(type, ref, debitAcc, creditAcc, amount, note) {
  const id = `JRN-${pad3(state.seq.jrn++)}`;
  state.journals.unshift({
    id,
    time: nowStr(),
    type,
    ref,
    debitAcc,
    creditAcc,
    amount,
    note
  });
}

function fulfillOrderAndInvoice(order) {
  const product = getProduct(order.productId);
  product.stock -= order.qty;
  order.status = 'Terkirim';

  const total = order.qty * product.price;
  const invId = `INV-${pad3(state.seq.inv++)}`;
  state.invoices.unshift({
    id: invId,
    orderId: order.id,
    customerName: order.customerName,
    productName: product.name,
    qty: order.qty,
    amount: total,
    status: 'Belum lunas'
  });

  addJournal(
    'Penjualan',
    invId,
    'Piutang Usaha',
    'Pendapatan Penjualan',
    total,
    `Faktur ${invId} (${product.name} ${order.qty} unit)`
  );
}

function checkWorkOrderMaterialsReady(wo) {
  const bomItems = state.bom[wo.productId] || [];
  for (const item of bomItems) {
    const mat = getMaterial(item.materialId);
    if (mat.stock < wo.qty * item.qty) {
      return false;
    }
  }
  return true;
}

function createSalesOrder(customerId, productId, rawQty) {
  const qty = Number(rawQty);
  if (!Number.isInteger(qty) || qty <= 0) {
    return { ok: false, error: 'Jumlah pesanan harus lebih dari 0 (bilangan bulat positif).' };
  }

  const product = getProduct(productId);
  const customer = getCustomer(customerId);
  const orderId = `SO-${pad3(state.seq.order++)}`;

  const order = {
    id: orderId,
    customerId,
    customerName: customer.name,
    productId,
    productName: product.name,
    qty,
    total: qty * product.price,
    status: 'Baru',
    time: nowStr()
  };

  state.orders.unshift(order);

  if (product.stock >= qty) {
    // Stok cukup: langsung kirim & terbitkan faktur + jurnal
    fulfillOrderAndInvoice(order);
    addAudit(`Membuat pesanan ${orderId} (${product.name} ${qty} unit) — Stok cukup, langsung Terkirim`);
    showToast(`Pesanan ${orderId} terkirim! Faktur & jurnal penjualan otomatis terbit.`, 'success');
  } else {
    // Stok kurang: hitung MRP dari BOM
    const shortage = qty - product.stock;
    const bomItems = state.bom[productId] || [];
    const createdPOs = [];

    for (const item of bomItems) {
      const mat = getMaterial(item.materialId);
      const needed = shortage * item.qty;
      if (mat.stock < needed) {
        const poQty = needed - mat.stock;
        const poId = `PO-${pad3(state.seq.po++)}`;
        const poTotal = poQty * mat.price;
        const po = {
          id: poId,
          materialId: mat.id,
          materialName: mat.name,
          supplier: mat.supplier,
          qty: poQty,
          unitPrice: mat.price,
          total: poTotal,
          status: 'Menunggu verifikasi',
          sourceRef: orderId
        };
        state.purchaseOrders.unshift(po);
        createdPOs.push(`${mat.name} ${poQty} unit`);
      }
    }

    const woId = `WO-${pad3(state.seq.wo++)}`;
    const woStatus = createdPOs.length > 0 ? 'Menunggu bahan' : 'Menunggu produksi';
    state.workOrders.unshift({
      id: woId,
      orderId,
      productId,
      productName: product.name,
      qty: shortage,
      status: woStatus,
      time: nowStr()
    });

    order.status = 'Menunggu produksi';
    addAudit(`Pesanan ${orderId} (${product.name} ${qty} unit) memicu ${woId} (${shortage} unit)` + (createdPOs.length ? ` & PO (${createdPOs.join(', ')})` : ''));

    if (createdPOs.length > 0) {
      showToast(`Stok kurang ${shortage} unit. ${woId} & PO otomatis dibuat (${createdPOs.join(', ')}).`, 'warning');
    } else {
      showToast(`Stok kurang ${shortage} unit. Perintah produksi ${woId} dibuat (bahan baku cukup).`, 'info');
    }
  }

  return { ok: true };
}

function verifyPurchaseOrder(poId) {
  const po = state.purchaseOrders.find(p => p.id === poId);
  if (!po || po.status !== 'Menunggu verifikasi') return;

  po.status = 'Menunggu penerimaan';
  addAudit(`Memverifikasi ${po.id} (${po.materialName} ${po.qty} unit)`);
  showToast(`${po.id} diverifikasi! Barang siap diterima oleh Staf Gudang.`, 'success');
}

function receivePurchaseOrder(poId) {
  const po = state.purchaseOrders.find(p => p.id === poId);
  if (!po || po.status !== 'Menunggu penerimaan') return;

  const mat = getMaterial(po.materialId);
  mat.stock += po.qty;
  po.status = 'Diterima';

  addJournal(
    'Penerimaan Bahan',
    po.id,
    'Persediaan Bahan Baku',
    'Utang Usaha',
    po.total,
    `Penerimaan ${po.materialName} ${po.qty} unit (${po.id})`
  );

  // Perbarui status perintah produksi yang tadinya menunggu bahan
  state.workOrders.forEach(wo => {
    if (wo.status === 'Menunggu bahan' && checkWorkOrderMaterialsReady(wo)) {
      wo.status = 'Siap produksi';
    }
  });

  addAudit(`Menerima barang ${po.id}: ${po.materialName} +${po.qty} unit`);
  showToast(`${po.id} diterima! Stok ${po.materialName} bertambah ${po.qty} unit & jurnal tercatat.`, 'success');
}

function completeWorkOrder(woId) {
  const wo = state.workOrders.find(w => w.id === woId);
  if (!wo || wo.status === 'Selesai') return;
  if (!checkWorkOrderMaterialsReady(wo)) {
    showToast('Bahan baku belum mencukupi untuk menyelesaikan produksi.', 'danger');
    return;
  }

  const product = getProduct(wo.productId);
  const bomItems = state.bom[wo.productId] || [];

  // Kurangi stok bahan baku sesuai BOM
  let materialCost = 0;
  for (const item of bomItems) {
    const mat = getMaterial(item.materialId);
    const used = wo.qty * item.qty;
    mat.stock -= used;
    materialCost += used * mat.price;
  }

  // Tambah stok barang jadi
  product.stock += wo.qty;
  wo.status = 'Selesai';

  // Biaya produksi = biaya bahan + tenaga kerja & overhead
  const productionCost = materialCost + (wo.qty * product.tkOverhead);
  addJournal(
    'Produksi',
    wo.id,
    'Persediaan Barang Jadi',
    'Persediaan Bahan & Biaya Produksi',
    productionCost,
    `Penyelesaian ${wo.id} (${product.name} ${wo.qty} unit)`
  );

  // Otomatis kirim pesanan terkait & terbitkan faktur jika stok barang jadi sudah mencukupi
  const order = state.orders.find(o => o.id === wo.orderId);
  if (order && order.status !== 'Terkirim' && product.stock >= order.qty) {
    fulfillOrderAndInvoice(order);
  }

  addAudit(`Menyelesaikan ${wo.id} (${product.name} ${wo.qty} unit); pesanan ${wo.orderId} terkirim`);
  showToast(`${wo.id} selesai! Pesanan ${wo.orderId} otomatis terkirim & faktur terbit.`, 'success');
}

// ============================================================================
// Render Navigasi & Header
// ============================================================================
function renderRoleSelector() {
  const select = document.getElementById('role-select');
  select.innerHTML = ROLES.map(r =>
    `<option value="${r}" ${r === state.currentRole ? 'selected' : ''}>${r}</option>`
  ).join('');
}

function renderSidebar() {
  const nav = document.getElementById('nav-menu');
  const allowedModules = MODULES.filter(m => getAccess(m.id) !== null);

  // Pastikan activeModule valid untuk peran saat ini
  if (!getAccess(state.activeModule)) {
    state.activeModule = allowedModules[0].id;
  }

  nav.innerHTML = allowedModules.map(m => {
    const access = getAccess(m.id);
    const activeClass = m.id === state.activeModule ? 'active' : '';
    const badgeLabel = access === 'K' ? 'Kelola' : 'Lihat';
    return `
      <button type="button" class="nav-item ${activeClass}" data-module="${m.id}">
        <span class="nav-item-left">
          <span>${m.icon}</span>
          <span>${m.label}</span>
        </span>
        <span class="nav-badge">${badgeLabel}</span>
      </button>
    `;
  }).join('');

  nav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeModule = btn.dataset.module;
      document.getElementById('sidebar').classList.remove('open');
      renderApp();
    });
  });
}

function renderTopbar() {
  const mod = MODULES.find(m => m.id === state.activeModule);
  document.getElementById('page-title').textContent = mod.label;
  document.getElementById('page-subtitle').textContent = mod.subtitle;

  const access = getAccess(state.activeModule);
  const pill = document.getElementById('access-pill');
  if (access === 'K') {
    pill.textContent = 'Akses: Kelola / Input (K)';
    pill.className = 'access-pill manage';
  } else {
    pill.textContent = 'Akses: Lihat Saja (L)';
    pill.className = 'access-pill';
  }
}

// ============================================================================
// Render Setiap Halaman Modul
// ============================================================================
function renderDasbor() {
  const totalSales = state.invoices.reduce((sum, i) => sum + i.amount, 0);
  const totalReceivable = state.invoices.filter(i => i.status === 'Belum lunas').reduce((sum, i) => sum + i.amount, 0);
  const criticalMaterials = state.materials.filter(m => m.stock < m.minStock);
  const pendingOrders = state.orders.filter(o => o.status !== 'Terkirim');

  const latestJournals = state.journals.slice(0, 5);

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Total Penjualan (Faktur)</span>
        <span class="kpi-value">${rp(totalSales)}</span>
        <span class="kpi-meta">${state.invoices.length} faktur diterbitkan</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Piutang Usaha</span>
        <span class="kpi-value">${rp(totalReceivable)}</span>
        <span class="kpi-meta">Menunggu pembayaran pelanggan</span>
      </div>
      <div class="kpi-card ${criticalMaterials.length > 0 ? 'alert-card' : ''}">
        <span class="kpi-label">Bahan Baku Kritis</span>
        <span class="kpi-value" id="kpi-critical-count">${criticalMaterials.length}</span>
        <span class="kpi-meta">${criticalMaterials.length > 0 ? criticalMaterials.map(m => m.name).join(', ') : 'Semua stok aman'}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Pesanan Menunggu</span>
        <span class="kpi-value">${pendingOrders.length}</span>
        <span class="kpi-meta">Dari total ${state.orders.length} pesanan</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Ringkasan Perencanaan Laba (CVP) &amp; Break Even Point</h2>
        <span class="badge badge-info">Data Kasus Bab II</span>
      </div>
      <div class="card-body">
        <div class="cvp-list">
          <div class="cvp-item">
            <div class="cvp-item-label">Contribution Margin (CM)</div>
            <div class="cvp-item-val">Rp45.000 / unit (37,5%)</div>
          </div>
          <div class="cvp-item">
            <div class="cvp-item-label">Break Even Point (BEP)</div>
            <div class="cvp-item-val">712 unit / Rp85.333.333</div>
          </div>
          <div class="cvp-item">
            <div class="cvp-item-label">Laba pada 1.000 Unit</div>
            <div class="cvp-item-val">Rp13.000.000 / bulan</div>
          </div>
          <div class="cvp-item">
            <div class="cvp-item-label">Target Laba Rp20.000.000</div>
            <div class="cvp-item-val">1.156 unit / bulan</div>
          </div>
        </div>
        <div style="margin-top: 16px;">
          <svg viewBox="0 0 700 180" style="width: 100%; max-height: 190px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
            <!-- Sumbu -->
            <line x1="55" y1="150" x2="660" y2="150" stroke="#94a3b8" stroke-width="1.5"/>
            <line x1="55" y1="20" x2="55" y2="150" stroke="#94a3b8" stroke-width="1.5"/>
            <!-- Garis Biaya Total (FC 32jt -> 1400 unit = 137jt) -->
            <line x1="55" y1="124" x2="640" y2="38" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5,4"/>
            <!-- Garis Pendapatan (0 -> 1400 unit = 168jt) -->
            <line x1="55" y1="150" x2="640" y2="18" stroke="#2563eb" stroke-width="2.5"/>
            <!-- Titik BEP (712 unit) -->
            <circle cx="352" cy="83" r="5.5" fill="#dc2626"/>
            <text x="362" y="76" font-size="11" font-weight="700" fill="#dc2626">BEP: 712 unit (Rp85,3 jt)</text>
            <!-- Titik 1000 unit -->
            <circle cx="473" cy="56" r="4.5" fill="#16a34a"/>
            <text x="482" y="100" font-size="11" font-weight="600" fill="#16a34a">1.000 unit · Laba Rp13 jt</text>
            <text x="60" y="166" font-size="10.5" fill="#64748b">0</text>
            <text x="342" y="166" font-size="10.5" fill="#64748b">712</text>
            <text x="460" y="166" font-size="10.5" fill="#64748b">1.000</text>
            <text x="615" y="166" font-size="10.5" fill="#64748b">1.400 unit</text>
          </svg>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Jurnal Otomatis Terbaru</h2>
      </div>
      <div class="table-wrap">
        ${renderJournalTable(latestJournals)}
      </div>
    </div>
  `;
}

function renderPenjualan() {
  const editable = canManage('penjualan');
  const formHtml = editable ? `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Buat Pesanan Pelanggan Baru</h2>
      </div>
      <div class="card-body">
        <form id="order-form" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label" for="order-customer">Pelanggan</label>
              <select id="order-customer" class="form-control">
                ${state.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="order-product">Produk</label>
              <select id="order-product" class="form-control">
                ${state.products.map(p => `<option value="${p.id}">${p.name} (Stok: ${p.stock} · ${rp(p.price)})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="order-qty">Jumlah (unit)</label>
              <input id="order-qty" type="number" class="form-control" min="1" value="100" required />
            </div>
            <div class="form-group">
              <button type="submit" class="btn btn-primary" id="btn-create-order">Buat Pesanan</button>
            </div>
          </div>
          <div id="order-error" class="form-error" style="display: none;"></div>
        </form>
      </div>
    </div>
  ` : `
    <div class="info-banner">Mode Lihat Saja (L): Anda dapat memantau daftar pesanan dan faktur, namun hanya <strong>Staf Pemasaran</strong> yang dapat membuat pesanan baru.</div>
  `;

  return `
    ${formHtml}
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Daftar Pesanan Penjualan</h2>
      </div>
      <div class="table-wrap">
        ${state.orders.length === 0 ? '<div class="empty-state">Belum ada pesanan penjualan.</div>' : `
          <table>
            <thead>
              <tr>
                <th>No. Pesanan</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th class="text-right">Jumlah</th>
                <th class="text-right">Total Nilai</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.orders.map(o => `
                <tr>
                  <td><strong>${o.id}</strong></td>
                  <td>${o.customerName}</td>
                  <td>${o.productName}</td>
                  <td class="text-right">${o.qty.toLocaleString('id-ID')}</td>
                  <td class="text-right">${rp(o.total)}</td>
                  <td><span class="badge ${o.status === 'Terkirim' ? 'badge-success' : 'badge-warning'}">${o.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Faktur Penjualan Terbit</h2>
      </div>
      <div class="table-wrap">
        ${state.invoices.length === 0 ? '<div class="empty-state">Belum ada faktur yang diterbitkan.</div>' : `
          <table>
            <thead>
              <tr>
                <th>No. Faktur</th>
                <th>Ref. Pesanan</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th class="text-right">Jumlah</th>
                <th class="text-right">Nominal</th>
              </tr>
            </thead>
            <tbody>
              ${state.invoices.map(i => `
                <tr>
                  <td><strong>${i.id}</strong></td>
                  <td>${i.orderId}</td>
                  <td>${i.customerName}</td>
                  <td>${i.productName}</td>
                  <td class="text-right">${i.qty.toLocaleString('id-ID')}</td>
                  <td class="text-right">${rp(i.amount)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;
}

function renderGudang() {
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Stok Bahan Baku (Real-Time)</h2>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Bahan Baku</th>
                <th class="text-right">Stok</th>
                <th class="text-right">Min. Stok</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.materials.map(m => {
                const isCritical = m.stock < m.minStock;
                return `
                  <tr>
                    <td>${m.id}</td>
                    <td><strong>${m.name}</strong></td>
                    <td class="text-right">${m.stock.toLocaleString('id-ID')} ${m.unit}</td>
                    <td class="text-right">${m.minStock.toLocaleString('id-ID')}</td>
                    <td><span class="badge ${isCritical ? 'badge-danger' : 'badge-success'}">${isCritical ? 'Kritis' : 'Normal'}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Stok Barang Jadi (Real-Time)</h2>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Produk</th>
                <th class="text-right">Stok</th>
                <th class="text-right">Harga Jual</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.products.map(p => {
                const isCritical = p.stock < p.minStock;
                return `
                  <tr>
                    <td>${p.id}</td>
                    <td><strong>${p.name}</strong></td>
                    <td class="text-right">${p.stock.toLocaleString('id-ID')} unit</td>
                    <td class="text-right">${rp(p.price)}</td>
                    <td><span class="badge ${isCritical ? 'badge-danger' : 'badge-success'}">${isCritical ? 'Kritis' : 'Normal'}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderPembelian() {
  const verifyAllowed = canManage('pembelian');
  const receiveAllowed = canReceivePO();
  const showActionCol = verifyAllowed || receiveAllowed;
  return `
    ${verifyAllowed ? `
      <div class="info-banner">Staf Pembelian hanya dapat memverifikasi PO yang dibuat otomatis oleh MRP sebelum barang diterima oleh <strong>Staf Gudang</strong>.</div>
    ` : (!receiveAllowed ? `
      <div class="info-banner">Mode Lihat Saja (L): Verifikasi PO dilakukan oleh <strong>Staf Pembelian</strong>, dan penerimaan barang dilakukan oleh <strong>Staf Gudang</strong>.</div>
    ` : '')}
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Daftar Purchase Order (PO) Bahan Baku</h2>
        <span class="badge badge-info">Otomatis dari MRP</span>
      </div>
      <div class="table-wrap">
        ${state.purchaseOrders.length === 0 ? '<div class="empty-state">Belum ada Purchase Order (PO). PO otomatis dibuat saat bahan baku kurang dalam proses MRP.</div>' : `
          <table>
            <thead>
              <tr>
                <th>No. PO</th>
                <th>Ref. Pesanan</th>
                <th>Pemasok</th>
                <th>Bahan Baku</th>
                <th class="text-right">Jumlah</th>
                <th class="text-right">Total Nilai</th>
                <th>Status</th>
                ${showActionCol ? '<th>Aksi</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${state.purchaseOrders.map(po => {
                const statusBadge = po.status === 'Diterima'
                  ? 'badge-success'
                  : (po.status === 'Menunggu penerimaan' ? 'badge-info' : 'badge-warning');
                let actionCell = '';
                if (verifyAllowed) {
                  actionCell = po.status === 'Menunggu verifikasi'
                    ? `<button type="button" class="btn btn-primary btn-sm btn-verify-po" data-po="${po.id}">Verifikasi PO</button>`
                    : '<span class="muted">Sudah diverifikasi</span>';
                } else if (receiveAllowed) {
                  if (po.status === 'Menunggu penerimaan') {
                    actionCell = `<button type="button" class="btn btn-success btn-sm btn-receive-po" data-po="${po.id}">Terima barang</button>`;
                  } else if (po.status === 'Menunggu verifikasi') {
                    actionCell = `<button type="button" class="btn btn-success btn-sm" disabled title="Harus diverifikasi Staf Pembelian terlebih dahulu">Terima barang</button>`;
                  } else {
                    actionCell = '<span class="muted">Sudah diterima</span>';
                  }
                }
                return `
                <tr>
                  <td><strong>${po.id}</strong></td>
                  <td>${po.sourceRef}</td>
                  <td>${po.supplier}</td>
                  <td>${po.materialName}</td>
                  <td class="text-right">${po.qty.toLocaleString('id-ID')}</td>
                  <td class="text-right">${rp(po.total)}</td>
                  <td><span class="badge ${statusBadge}">${po.status}</span></td>
                  ${showActionCol ? `<td>${actionCell}</td>` : ''}
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;
}

function renderProduksi() {
  const editable = canManage('produksi');
  return `
    ${!editable ? `
      <div class="info-banner">Mode Lihat Saja (L): Penyelesaian perintah produksi dilakukan oleh <strong>Staf Produksi</strong>.</div>
    ` : ''}
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Perintah Produksi (Hasil MRP)</h2>
      </div>
      <div class="table-wrap">
        ${state.workOrders.length === 0 ? '<div class="empty-state">Belum ada perintah produksi. Perintah produksi dibuat otomatis saat stok barang jadi kurang dari pesanan.</div>' : `
          <table>
            <thead>
              <tr>
                <th>No. Perintah</th>
                <th>Ref. Pesanan</th>
                <th>Produk</th>
                <th class="text-right">Jumlah Produksi</th>
                <th>Status</th>
                ${editable ? '<th>Aksi</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${state.workOrders.map(wo => {
                const ready = checkWorkOrderMaterialsReady(wo);
                const statusBadge = wo.status === 'Selesai'
                  ? 'badge-success'
                  : (wo.status === 'Menunggu bahan' ? 'badge-danger' : 'badge-info');
                return `
                  <tr>
                    <td><strong>${wo.id}</strong></td>
                    <td>${wo.orderId}</td>
                    <td>${wo.productName}</td>
                    <td class="text-right">${wo.qty.toLocaleString('id-ID')} unit</td>
                    <td><span class="badge ${statusBadge}">${wo.status}</span></td>
                    ${editable ? `
                      <td>
                        ${wo.status === 'Selesai'
                          ? '<span class="muted">Selesai</span>'
                          : `<button type="button" class="btn btn-primary btn-sm btn-complete-wo" data-wo="${wo.id}" ${ready ? '' : 'disabled'}>Selesaikan</button>`}
                      </td>
                    ` : ''}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Bill of Materials (BOM) per Produk</h2>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Produk</th>
              <th>Komponen Bahan Baku</th>
              <th class="text-right">Kebutuhan / Unit</th>
              <th class="text-right">Tenaga Kerja &amp; Overhead / Unit</th>
            </tr>
          </thead>
          <tbody>
            ${state.products.map(p => {
              const items = state.bom[p.id] || [];
              const compStr = items.map(i => `${getMaterial(i.materialId).name} (${i.qty} unit)`).join(', ');
              return `
                <tr>
                  <td><strong>${p.name}</strong></td>
                  <td>${compStr}</td>
                  <td class="text-right">${items.map(i => `${i.qty}×`).join(' + ')}</td>
                  <td class="text-right">${rp(p.tkOverhead)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderJournalTable(journals) {
  if (journals.length === 0) {
    return '<div class="empty-state">Belum ada jurnal otomatis yang tercatat.</div>';
  }
  return `
    <table>
      <thead>
        <tr>
          <th>No. Jurnal</th>
          <th>Jenis</th>
          <th>Referensi</th>
          <th>Akun Debit</th>
          <th>Akun Kredit</th>
          <th class="text-right">Nominal</th>
          <th>Keterangan</th>
        </tr>
      </thead>
      <tbody>
        ${journals.map(j => `
          <tr>
            <td><strong>${j.id}</strong></td>
            <td><span class="badge badge-neutral">${j.type}</span></td>
            <td>${j.ref}</td>
            <td>${j.debitAcc}</td>
            <td>${j.creditAcc}</td>
            <td class="text-right"><strong>${rp(j.amount)}</strong></td>
            <td>${j.note}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function renderKeuangan() {
  const totalPiutang = state.invoices.filter(i => i.status === 'Belum lunas').reduce((s, i) => s + i.amount, 0);
  const totalUtang = state.purchaseOrders.filter(p => p.status === 'Diterima').reduce((s, p) => s + p.total, 0);

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Total Piutang Usaha</span>
        <span class="kpi-value">${rp(totalPiutang)}</span>
        <span class="kpi-meta">${state.invoices.length} faktur penjualan</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Utang Pemasok</span>
        <span class="kpi-value">${rp(totalUtang)}</span>
        <span class="kpi-meta">Dari PO bahan baku yang diterima</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Jumlah Jurnal Otomatis</span>
        <span class="kpi-value">${state.journals.length}</span>
        <span class="kpi-meta">Terposting otomatis lintas modul</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Jurnal Umum Otomatis</h2>
      </div>
      <div class="table-wrap">
        ${renderJournalTable(state.journals)}
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Daftar Piutang Usaha</h2>
      </div>
      <div class="table-wrap">
        ${state.invoices.length === 0 ? '<div class="empty-state">Belum ada piutang usaha.</div>' : `
          <table>
            <thead>
              <tr>
                <th>No. Faktur</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th class="text-right">Nominal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.invoices.map(i => `
                <tr>
                  <td><strong>${i.id}</strong></td>
                  <td>${i.customerName}</td>
                  <td>${i.productName} (${i.qty} unit)</td>
                  <td class="text-right">${rp(i.amount)}</td>
                  <td><span class="badge badge-warning">${i.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;
}

function renderAdministrasi() {
  return `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Matriks Hak Akses Pengguna (Tabel 3.3)</h2>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Peran</th>
              <th>Dasbor</th>
              <th>Pembelian</th>
              <th>Gudang</th>
              <th>Produksi</th>
              <th>Penjualan</th>
              <th>Keuangan</th>
              <th>Administrasi</th>
            </tr>
          </thead>
          <tbody>
            ${ROLES.map(r => {
              const acc = ROLE_ACCESS[r];
              return `
                <tr>
                  <td><strong>${r}</strong></td>
                  ${MODULES.map(m => `<td>${acc[m.id] || '-'}</td>`).join('')}
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Jejak Audit Aktivitas (FR-19)</h2>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Peran</th>
              <th>Aktivitas</th>
            </tr>
          </thead>
          <tbody>
            ${state.auditLogs.slice(0, 20).map(log => `
              <tr>
                <td>${log.time}</td>
                <td><strong>${log.actor}</strong></td>
                <td>${log.action}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderContent() {
  const container = document.getElementById('main-content');
  switch (state.activeModule) {
    case 'dasbor':       container.innerHTML = renderDasbor(); break;
    case 'penjualan':    container.innerHTML = renderPenjualan(); break;
    case 'gudang':       container.innerHTML = renderGudang(); break;
    case 'pembelian':    container.innerHTML = renderPembelian(); break;
    case 'produksi':     container.innerHTML = renderProduksi(); break;
    case 'keuangan':     container.innerHTML = renderKeuangan(); break;
    case 'administrasi': container.innerHTML = renderAdministrasi(); break;
  }
  bindContentEvents();
}

function bindContentEvents() {
  const orderForm = document.getElementById('order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const customerId = document.getElementById('order-customer').value;
      const productId = document.getElementById('order-product').value;
      const qtyVal = document.getElementById('order-qty').value;
      const errBox = document.getElementById('order-error');

      const res = createSalesOrder(customerId, productId, qtyVal);
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }
      errBox.style.display = 'none';
      renderApp();
    });
  }

  document.querySelectorAll('.btn-verify-po').forEach(btn => {
    btn.addEventListener('click', () => {
      verifyPurchaseOrder(btn.dataset.po);
      renderApp();
    });
  });

  document.querySelectorAll('.btn-receive-po').forEach(btn => {
    btn.addEventListener('click', () => {
      receivePurchaseOrder(btn.dataset.po);
      renderApp();
    });
  });

  document.querySelectorAll('.btn-complete-wo').forEach(btn => {
    btn.addEventListener('click', () => {
      completeWorkOrder(btn.dataset.wo);
      renderApp();
    });
  });
}

function renderApp() {
  renderRoleSelector();
  renderSidebar();
  renderTopbar();
  renderContent();
}

// ============================================================================
// Event Global
// ============================================================================
document.getElementById('role-select').addEventListener('change', (e) => {
  state.currentRole = e.target.value;
  addAudit(`Berpindah peran ke ${state.currentRole}`);
  renderApp();
});

document.getElementById('btn-reset').addEventListener('click', () => {
  const currentRole = state.currentRole;
  state = createInitialState();
  state.currentRole = currentRole;
  showToast('Data demo berhasil direset ke kondisi awal laporan.', 'info');
  renderApp();
});

const modal = document.getElementById('guide-modal');
document.getElementById('btn-guide').addEventListener('click', () => modal.classList.remove('hidden'));
document.getElementById('btn-close-guide').addEventListener('click', () => modal.classList.add('hidden'));
document.getElementById('btn-ok-guide').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});

document.getElementById('btn-mobile-menu').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// Render perdana
renderApp();
