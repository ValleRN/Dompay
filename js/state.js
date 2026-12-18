/* ==========================================================================
   DOMPAY — STATE MANAGEMENT & LOCALSTORAGE
   ========================================================================== */

const STORAGE_KEY = "dompay_state_v1";

const DEFAULT_STATE = {
  theme: "dark",
  balance: 3500000,
  user: {
    name: "Mahasiswa UAS",
    nim: "202310001001",
    email: "mahasiswa.uas@kampus.ac.id"
  },
  savedBillers: [
    { category: "pln", id: "512340019988", label: "PLN Rumah Utama" },
    { category: "internet", id: "122400991100", label: "Fiber 100 Mbps" }
  ],
  paidBillsMap: {}, // key: `${category}:${target}` -> true
  paidSppMap: {}, // key: `${nim}:${itemId}` -> true
  paidInvoiceMap: {}, // key: invoiceCode -> true
  transactions: [
    {
      code: "DMP-20261215-8821",
      date: "15 Des 2026 14:20",
      category: "pln",
      target: "512340037744",
      title: "Listrik PLN • Budi Santoso",
      method: "qris",
      total: 187500,
      status: "Sukses"
    },
    {
      code: "DMP-20261216-4410",
      date: "16 Des 2026 09:05",
      category: "pulsa",
      target: "081234567890",
      title: "Pulsa Telkomsel 50.000",
      method: "va",
      total: 50500,
      status: "Sukses"
    }
  ]
};

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...cloneDefaultState(),
      ...parsed,
      user: { ...DEFAULT_STATE.user, ...(parsed.user || {}) },
      savedBillers: Array.isArray(parsed.savedBillers) ? parsed.savedBillers : DEFAULT_STATE.savedBillers,
      paidBillsMap: parsed.paidBillsMap && typeof parsed.paidBillsMap === "object" ? parsed.paidBillsMap : {},
      paidSppMap: parsed.paidSppMap && typeof parsed.paidSppMap === "object" ? parsed.paidSppMap : {},
      paidInvoiceMap: parsed.paidInvoiceMap && typeof parsed.paidInvoiceMap === "object" ? parsed.paidInvoiceMap : {},
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : DEFAULT_STATE.transactions
    };
  } catch (err) {
    console.warn("State korup, kembali ke default:", err);
    return cloneDefaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Gagal menyimpan ke localStorage:", err);
  }
}

function resetDemoState() {
  const fresh = cloneDefaultState();
  saveState(fresh);
  return fresh;
}