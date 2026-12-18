/* ==========================================================================
   DOMPAY — MAIN APPLICATION LOGIC (SPA, DOM, CHECKOUT, CHART)
   ========================================================================== */

let state = loadState();
let currentBillCat = "pln";
let currentBillInquiry = null;
let currentSppData = null;
let currentSppNim = "";
let selectedProviderId = PROVIDERS[0].id;
let pulsaMode = "pulsa";
let selectedNominal = PULSA_NOMINALS[1];
let selectedPackage = null;
let currentCheckoutMethod = "va";
let qrisTimerInterval = null;
let spendingChartInstance = null;

const GENERAL_BILL_CATEGORIES = ["pln", "pdam", "internet", "seminar"];

const VIEW_META = {
  dashboard: { title: "Dashboard", subtitle: "Pusat kendali tagihan rutin, SPP kuliah, dan top-up instan." },
  bills: { title: "Bayar Tagihan", subtitle: "Cek & bayar PLN, PDAM, Internet, dan Seminar/Event." },
  spp: { title: "Biaya Kuliah / SPP", subtitle: "Multi-cicilan per NIM (12 digit) & cek kode tagihan." },
  pulsa: { title: "Pulsa & Paket Data", subtitle: "Auto-detect prefix nomor HP & 6 provider Indonesia." },
  history: { title: "Riwayat Transaksi", subtitle: "Tersimpan otomatis di localStorage + statistik pengeluaran." },
  help: { title: "Bantuan & FAQ", subtitle: "Panduan pengujian simulasi Dompay." }
};

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(state.theme);
  bindNavigation();
  bindTopbarActions();
  bindBillsSection();
  bindSppSection();
  bindPulsaSection();
  bindHistorySection();
  bindModal();
  renderAll();
});

/* ---------------- Helper Status & Sinkronisasi ---------------- */
function getBillKey(category, target) {
  return `${category}:${String(target || "").trim().toUpperCase()}`;
}

function isGeneralBillCategory(category) {
  return GENERAL_BILL_CATEGORIES.includes(category);
}

function isBillPaid(category, target) {
  if (!isGeneralBillCategory(category)) return false;
  return Boolean(state.paidBillsMap?.[getBillKey(category, target)]);
}

function isInvoicePaid(inv) {
  if (!inv) return false;
  if (state.paidInvoiceMap[inv.code]) return true;
  if (inv.nim && inv.itemId) {
    return Boolean(state.paidSppMap[`${inv.nim}:${inv.itemId}`]);
  }
  return false;
}

/* ---------------- Theme & Navigation ---------------- */
function applyTheme(theme) {
  const safeTheme = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", safeTheme);
  const btn = document.getElementById("btnThemeToggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(safeTheme === "dark"));
    btn.innerHTML = `<i class="fa-solid ${safeTheme === "dark" ? "fa-sun" : "fa-moon"}" aria-hidden="true"></i>`;
  }
}

function switchView(viewName) {
  if (!VIEW_META[viewName]) return;

  document.querySelectorAll(".nav-item").forEach((tab) => {
    const active = tab.dataset.view === viewName;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll(".view-section").forEach((sec) => {
    const active = sec.id === `view-${viewName}`;
    sec.hidden = !active;
    sec.classList.toggle("is-active", active);
  });

  document.getElementById("pageTitle").textContent = VIEW_META[viewName].title;
  document.getElementById("pageSubtitle").textContent = VIEW_META[viewName].subtitle;

  const sidebar = document.querySelector(".sidebar");
  sidebar?.classList.remove("is-open");
  document.getElementById("btnMobileMenu")?.setAttribute("aria-expanded", "false");

  if (viewName === "history") {
    renderHistory();
    renderSpendingChart();
  }
}

function bindNavigation() {
  document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-jump-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jumpView));
  });

  document.querySelectorAll(".quick-card[data-quick]").forEach((card) => {
    card.addEventListener("click", () => {
      const [section, sub] = card.dataset.quick.split(":");
      if (section === "bills") {
        switchView("bills");
        setBillCategory(sub);
      } else if (section === "spp") {
        switchView("spp");
        document.getElementById("sppNimInput").value = state.user.nim || "202310001001";
        loadSppByNim(document.getElementById("sppNimInput").value);
      } else if (section === "pulsa") {
        switchView("pulsa");
      }
    });
  });

  const menuBtn = document.getElementById("btnMobileMenu");
  menuBtn?.addEventListener("click", () => {
    const sidebar = document.querySelector(".sidebar");
    const open = sidebar.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
}

function bindTopbarActions() {
  document.getElementById("btnThemeToggle")?.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState(state);
    applyTheme(state.theme);
    renderSpendingChart();
  });

  document.getElementById("btnOpenTopup")?.addEventListener("click", openTopupModal);
  document.getElementById("btnProfileModal")?.addEventListener("click", openProfileModal);

  document.getElementById("btnResetDemo")?.addEventListener("click", () => {
    state = resetDemoState();
    applyTheme(state.theme);
    currentBillInquiry = null;
    currentSppData = null;
    currentSppNim = "";
    renderAll();
    showToast("Data simulasi Dompay berhasil di-reset.", "info");
  });
}

/* ---------------- Render Global & Dashboard ---------------- */
function renderAll() {
  renderWalletAndKpi();
  renderProfileBadge();
  renderSavedBillers();
  renderRecentActivity();
  renderHistory();
  renderSpendingChart();
}

function renderWalletAndKpi() {
  const formatted = formatRupiah(state.balance);
  document.getElementById("sidebarBalance").textContent = formatted;
  document.getElementById("kpiBalance").textContent = formatted;
  document.getElementById("kpiTxCount").textContent = String(state.transactions.length);

  const spend = state.transactions
    .filter((t) => t.category !== "topup")
    .reduce((acc, t) => acc + (Number(t.total) || 0), 0);
  document.getElementById("kpiMonthSpend").textContent = formatRupiah(spend);
}

function renderProfileBadge() {
  const name = state.user.name || "Mahasiswa UAS";
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "DP";

  document.getElementById("userAvatar").textContent = initials;
  document.getElementById("userName").textContent = name;
  document.getElementById("userNimBadge").textContent = `NIM ${state.user.nim} • Verified`;
}

function renderSavedBillers() {
  const list = document.getElementById("savedBillersList");
  const count = document.getElementById("savedBillersCount");
  count.textContent = `${state.savedBillers.length} tersimpan`;

  if (!state.savedBillers.length) {
    list.innerHTML = `<p class="empty-inline">Belum ada nomor favorit tersimpan.</p>`;
    return;
  }

  list.innerHTML = state.savedBillers
    .map(
      (item, idx) => `
      <div class="list-row">
        <div>
          <strong>${escapeHtml(item.label || item.id)}</strong>
          <div class="field-help" style="margin:0">${escapeHtml(item.category.toUpperCase())} • ${escapeHtml(item.id)}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-sm btn-outline" data-use-biller="${idx}">Pakai</button>
          <button type="button" class="btn btn-sm btn-ghost" data-del-biller="${idx}" aria-label="Hapus favorit">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>`
    )
    .join("");

  list.querySelectorAll("[data-use-biller]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const b = state.savedBillers[Number(btn.dataset.useBiller)];
      if (!b) return;
      switchView("bills");
      setBillCategory(b.category);
      document.getElementById("billCustomerId").value = b.id;
      runBillInquiry(b.category, b.id);
    });
  });

  list.querySelectorAll("[data-del-biller]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.savedBillers.splice(Number(btn.dataset.delBiller), 1);
      saveState(state);
      renderSavedBillers();
      showToast("Nomor favorit dihapus.", "info");
    });
  });
}

function renderRecentActivity() {
  const list = document.getElementById("recentActivityList");
  const recent = state.transactions.slice(0, 4);
  if (!recent.length) {
    list.innerHTML = `<p class="empty-inline">Belum ada transaksi.</p>`;
    return;
  }

  list.innerHTML = recent
    .map(
      (tx) => `
      <div class="list-row">
        <div>
          <strong>${escapeHtml(tx.title)}</strong>
          <div class="field-help" style="margin:0">${escapeHtml(tx.code)} • ${escapeHtml(tx.date)}</div>
        </div>
        <button type="button" class="btn btn-sm btn-ghost" data-receipt-code="${escapeHtml(tx.code)}">
          ${formatRupiah(tx.total)}
        </button>
      </div>`
    )
    .join("");

  list.querySelectorAll("[data-receipt-code]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tx = state.transactions.find((t) => t.code === btn.dataset.receiptCode);
      if (tx) openReceiptModal(tx);
    });
  });
}

/* ---------------- 2. Tagihan Umum ---------------- */
function bindBillsSection() {
  document.querySelectorAll("[data-bill-cat]").forEach((tab) => {
    tab.addEventListener("click", () => setBillCategory(tab.dataset.billCat));
  });

  const input = document.getElementById("billCustomerId");
  input.addEventListener("input", () => {
    const res = validateBillId(currentBillCat, input.value);
    setFieldValidation(input, document.getElementById("billIdError"), input.value ? res : { ok: true, msg: "" });
  });

  document.getElementById("billInquiryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    runBillInquiry(currentBillCat, input.value);
  });

  document.getElementById("btnSaveBiller").addEventListener("click", () => {
    const res = validateBillId(currentBillCat, input.value);
    if (!res.ok) {
      setFieldValidation(input, document.getElementById("billIdError"), res);
      return;
    }
    const exists = state.savedBillers.some((b) => b.category === currentBillCat && b.id === res.value);
    if (exists) {
      showToast("ID pelanggan sudah ada di favorit.", "info");
      return;
    }
    state.savedBillers.unshift({
      category: currentBillCat,
      id: res.value,
      label: `${currentBillCat.toUpperCase()} ${res.value.slice(-4)}`
    });
    saveState(state);
    renderSavedBillers();
    showToast("ID pelanggan disimpan ke favorit.", "success");
  });

  setBillCategory("pln");
}

function setBillCategory(cat) {
  currentBillCat = BILL_DATA[cat] ? cat : "pln";
  document.querySelectorAll("[data-bill-cat]").forEach((tab) => {
    const active = tab.dataset.billCat === currentBillCat;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  const labels = {
    pln: ["Cek Tagihan Listrik (PLN)", "8–12 digit angka"],
    pdam: ["Cek Tagihan PDAM", "8–12 digit angka"],
    internet: ["Cek Tagihan Internet & TV", "8–12 digit angka"],
    seminar: ["Cek Tiket Seminar / Event", "8–14 alfanumerik"]
  };
  document.getElementById("billFormTitle").textContent = labels[currentBillCat][0];
  document.getElementById("billRuleBadge").textContent = labels[currentBillCat][1];

  const chips = document.getElementById("billSampleChips");
  const keys = Object.keys(BILL_DATA[currentBillCat] || {});
  chips.innerHTML = keys
    .map((k) => `<button type="button" class="sample-chip" data-sample-id="${escapeHtml(k)}">${escapeHtml(k)}</button>`)
    .join("");

  chips.querySelectorAll("[data-sample-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("billCustomerId").value = btn.dataset.sampleId;
      runBillInquiry(currentBillCat, btn.dataset.sampleId);
    });
  });

  document.getElementById("billIdError").textContent = "";
  document.getElementById("billCustomerId").classList.remove("is-invalid");
}

function runBillInquiry(cat, rawId) {
  const input = document.getElementById("billCustomerId");
  const errEl = document.getElementById("billIdError");
  const check = validateBillId(cat, rawId);
  setFieldValidation(input, errEl, check);
  if (!check.ok) return;

  const loading = document.getElementById("billInquiryLoading");
  const empty = document.getElementById("billEmptyState");
  const detail = document.getElementById("billDetailContent");

  empty.hidden = true;
  detail.hidden = true;
  loading.hidden = false;

  setTimeout(() => {
    loading.hidden = true;
    const record = BILL_DATA[cat]?.[check.value];
    if (!record) {
      empty.hidden = false;
      document.getElementById("billStatusBadge").textContent = "Tidak ditemukan";
      showToast("ID pelanggan tidak ditemukan di data simulasi.", "error");
      return;
    }

    const isPaid = isBillPaid(cat, check.value);
    const total = record.amount + record.fine + record.adminFee;
    currentBillInquiry = {
      category: cat,
      target: check.value,
      title: `${cat.toUpperCase()} • ${record.name}`,
      amount: record.amount,
      fine: record.fine,
      adminFee: record.adminFee,
      total,
      meta: record
    };

    document.getElementById("billStatusBadge").textContent = isPaid ? "Lunas" : "Tagihan Aktif";
    detail.hidden = false;
    detail.innerHTML = `
      <div class="receipt-box" style="margin-bottom:14px;">
        <div class="receipt-row"><span>Status</span><span class="pill-status ${isPaid ? "pill-status--paid" : "pill-status--unpaid"}">${isPaid ? "Lunas" : "Belum Lunas"}</span></div>
        <div class="receipt-row"><span>Pelanggan</span><strong>${escapeHtml(record.name)}</strong></div>
        <div class="receipt-row"><span>ID / Ref</span><span>${escapeHtml(check.value)}</span></div>
        <div class="receipt-row"><span>Alamat</span><span>${escapeHtml(record.address)}</span></div>
        <div class="receipt-row"><span>Periode</span><span>${escapeHtml(record.period)}</span></div>
        <div class="receipt-row"><span>Jatuh Tempo</span><span>${escapeHtml(record.dueDate)}</span></div>
        <div class="receipt-row"><span>Tagihan Pokok</span><span>${formatRupiah(record.amount)}</span></div>
        <div class="receipt-row"><span>Denda</span><span>${formatRupiah(record.fine)}</span></div>
        <div class="receipt-row"><span>Biaya Admin</span><span>${formatRupiah(record.adminFee)}</span></div>
        <div class="receipt-row"><strong>Total Bayar</strong><strong style="color:var(--accent-bright)">${formatRupiah(total)}</strong></div>
      </div>
      ${
        isPaid
          ? `
            <div class="method-box" style="text-align:center;">
              <strong>Tagihan ini sudah lunas dan tidak dapat dibayar lagi.</strong>
              <div class="field-help">Lihat bukti pembayaran di menu Riwayat Transaksi.</div>
            </div>
          `
          : `
            ${renderPaymentMethodSelector("billMethodBox")}
            <button type="button" class="btn btn-primary btn-block" id="btnPayBill">
              Bayar Sekarang (${formatRupiah(total)})
            </button>
          `
      }
    `;

    if (!isPaid) {
      bindPaymentMethodSelector("billMethodBox", () => openCheckoutModal(currentBillInquiry));
    }
  }, 550);
}

/* ---------------- 3. Biaya Kuliah / SPP ---------------- */
function bindSppSection() {
  const sampleBox = document.getElementById("sppSampleChips");
  const nims = Object.keys(BILL_DATA.spp);
  sampleBox.innerHTML = nims
    .map((nim) => `<button type="button" class="sample-chip" data-nim="${escapeHtml(nim)}">NIM ${escapeHtml(nim)}</button>`)
    .join("");

  sampleBox.querySelectorAll("[data-nim]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("sppNimInput").value = btn.dataset.nim;
      loadSppByNim(btn.dataset.nim);
    });
  });

  document.getElementById("sppNimForm").addEventListener("submit", (e) => {
    e.preventDefault();
    loadSppByNim(document.getElementById("sppNimInput").value);
  });

  document.getElementById("sppSelectAll").addEventListener("change", (e) => {
    const checked = e.target.checked;
    document.querySelectorAll(".spp-item-check:not(:disabled)").forEach((cb) => {
      cb.checked = checked;
    });
    updateSppSummary();
  });

  document.getElementById("sppInvoiceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const code = document.getElementById("sppInvoiceInput").value.trim();
    const errEl = document.getElementById("sppInvoiceError");
    const box = document.getElementById("sppInvoiceResult");

    if (!/^\d{8,18}$/.test(code)) {
      errEl.textContent = "Masukkan kode tagihan angka (contoh: 986248962486438).";
      box.hidden = true;
      return;
    }
    errEl.textContent = "";
    const inv = BILL_DATA.sppInvoices[code];
    if (!inv) {
      box.hidden = false;
      box.innerHTML = `<p class="field-error">Kode tagihan ${escapeHtml(code)} tidak ditemukan.</p>`;
      return;
    }

    const isPaid = isInvoicePaid(inv);
    box.hidden = false;
    box.innerHTML = `
      <div class="method-box">
        <strong>${escapeHtml(inv.code)}</strong> | ${escapeHtml(inv.desc)} | ${escapeHtml(inv.semester)} |
        <span class="pill-status ${isPaid ? "pill-status--paid" : "pill-status--unpaid"}">${isPaid ? "Lunas" : "Belum Lunas"}</span>
        <div style="margin-top:8px;">Mahasiswa: <strong>${escapeHtml(inv.studentName)}</strong> (${escapeHtml(inv.nim)}) — ${formatRupiah(inv.amount)}</div>
        ${
          !isPaid
            ? `
              <div style="margin-top:12px;">
                ${renderPaymentMethodSelector("sppInvoiceMethodBox")}
                <button type="button" class="btn btn-sm btn-primary" id="btnPayInvoice">
                  Bayar Tagihan Ini (${formatRupiah(inv.amount)})
                </button>
              </div>
            `
            : ""
        }
      </div>
    `;

    const payload = {
      category: "spp",
      target: inv.code,
      title: `SPP • ${inv.desc} (${inv.semester})`,
      total: inv.amount,
      invoiceCode: inv.code,
      sppNim: inv.nim,
      sppItemIds: inv.itemId ? [inv.itemId] : []
    };

    if (!isPaid) {
      bindPaymentMethodSelector("sppInvoiceMethodBox", () => openCheckoutModal(payload));
    }
  });
}

function loadSppByNim(rawNim) {
  const input = document.getElementById("sppNimInput");
  const errEl = document.getElementById("sppNimError");
  const check = validateNim(rawNim);
  setFieldValidation(input, errEl, check);
  if (!check.ok) return;

  const loading = document.getElementById("sppLoading");
  const banner = document.getElementById("sppStudentBanner");
  const wrap = document.getElementById("sppTableWrap");

  loading.hidden = false;
  banner.hidden = true;
  wrap.hidden = true;

  setTimeout(() => {
    loading.hidden = true;
    const data = BILL_DATA.spp[check.value];
    if (!data) {
      showToast("NIM tidak ditemukan di data simulasi.", "error");
      return;
    }

    currentSppNim = check.value;
    currentSppData = data;

    banner.hidden = false;
    banner.className = "method-box";
    banner.innerHTML = `<strong>${escapeHtml(data.studentName)}</strong> • NIM <code>${escapeHtml(check.value)}</code> • ${escapeHtml(data.prodi)}`;

    const tbody = document.getElementById("sppTableBody");
    tbody.innerHTML = data.items
      .map((item) => {
        const key = `${check.value}:${item.id}`;
        const paid = item.status === "paid" || Boolean(state.paidSppMap[key]);
        return `
          <tr>
            <td>
              <input
                type="checkbox"
                class="spp-item-check"
                data-item-id="${item.id}"
                data-amount="${item.amount}"
                ${paid ? "disabled" : ""}
              />
            </td>
            <td>${item.id}</td>
            <td>${escapeHtml(item.desc)}</td>
            <td>${formatRupiah(item.amount)}</td>
            <td><span class="pill-status ${paid ? "pill-status--paid" : "pill-status--unpaid"}">${paid ? "Lunas" : "Belum Lunas"}</span></td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll(".spp-item-check").forEach((cb) => {
      cb.addEventListener("change", updateSppSummary);
    });

    document.getElementById("sppSelectAll").checked = false;
    wrap.hidden = false;
    updateSppSummary();
  }, 500);
}

function updateSppSummary() {
  const checked = Array.from(document.querySelectorAll(".spp-item-check:checked"));
  const box = document.getElementById("sppSummaryContent");
  document.getElementById("sppSelectedCount").textContent = `${checked.length} item dipilih`;

  if (!checked.length) {
    box.innerHTML = `<p class="empty-inline">Pilih satu atau lebih cicilan berstatus <strong>Belum Lunas</strong>.</p>`;
    return;
  }

  const ids = checked.map((c) => Number(c.dataset.itemId));
  const total = checked.reduce((sum, c) => sum + Number(c.dataset.amount), 0);

  box.innerHTML = `
    <div class="receipt-box" style="margin-bottom:12px;">
      <div class="receipt-row"><span>NIM</span><strong>${escapeHtml(currentSppNim)}</strong></div>
      <div class="receipt-row"><span>Jumlah Cicilan</span><span>${ids.length} item</span></div>
      <div class="receipt-row"><strong>Total Bayar</strong><strong style="color:var(--accent-bright)">${formatRupiah(total)}</strong></div>
    </div>
    ${renderPaymentMethodSelector("sppNimMethodBox")}
    <button type="button" class="btn btn-primary btn-block" id="btnPaySelectedSpp">
      Bayar Cicilan Terpilih (${formatRupiah(total)})
    </button>
  `;

  const payload = {
    category: "spp",
    target: currentSppNim,
    title: `SPP ${currentSppData.studentName} (${ids.length} cicilan)`,
    total,
    sppNim: currentSppNim,
    sppItemIds: ids
  };

  bindPaymentMethodSelector("sppNimMethodBox", () => openCheckoutModal(payload));
}

/* ---------------- 4. Pulsa & Paket Data ---------------- */
function bindPulsaSection() {
  const grid = document.getElementById("providerGrid");
  grid.innerHTML = PROVIDERS.map(
    (p) => `
      <button type="button" class="provider-card ${p.id === selectedProviderId ? "is-selected" : ""}" data-provider="${p.id}">
        <span class="provider-dot" style="background:${p.color}"></span>
        <span>${escapeHtml(p.name)}</span>
      </button>
    `
  ).join("");

  grid.querySelectorAll("[data-provider]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedProviderId = btn.dataset.provider;
      grid.querySelectorAll(".provider-card").forEach((c) => c.classList.toggle("is-selected", c.dataset.provider === selectedProviderId));
    });
  });

  const phoneInput = document.getElementById("pulsaPhone");
  phoneInput.addEventListener("input", () => {
    const detected = detectProviderByPhone(phoneInput.value);
    const badge = document.getElementById("detectedProviderBadge");
    if (detected) {
      selectedProviderId = detected.id;
      badge.textContent = `Terdeteksi: ${detected.name}`;
      grid.querySelectorAll(".provider-card").forEach((c) => c.classList.toggle("is-selected", c.dataset.provider === detected.id));
    } else {
      badge.textContent = "Auto-detect prefix";
    }
  });

  document.querySelectorAll("[data-pulsa-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pulsaMode = btn.dataset.pulsaMode;
      document.querySelectorAll("[data-pulsa-mode]").forEach((b) => b.classList.toggle("is-active", b.dataset.pulsaMode === pulsaMode));
      document.getElementById("pulsaNominalSection").hidden = pulsaMode !== "pulsa";
      document.getElementById("dataPackageSection").hidden = pulsaMode !== "data";
    });
  });

  const nomGrid = document.getElementById("nominalGrid");
  nomGrid.innerHTML = PULSA_NOMINALS.map(
    (n, idx) => `
      <button type="button" class="choice-tile ${idx === 1 ? "is-selected" : ""}" data-nom-idx="${idx}">
        <strong>${formatRupiah(n.amount)}</strong>
        <small>Harga ${formatRupiah(n.price)}</small>
      </button>
    `
  ).join("");

  nomGrid.querySelectorAll("[data-nom-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedNominal = PULSA_NOMINALS[Number(btn.dataset.nomIdx)];
      document.getElementById("customNominal").value = "";
      nomGrid.querySelectorAll(".choice-tile").forEach((t) => t.classList.remove("is-selected"));
      btn.classList.add("is-selected");
    });
  });

  const pkgGrid = document.getElementById("packageGrid");
  pkgGrid.innerHTML = DATA_PACKAGES.map(
    (pkg) => `
      <button type="button" class="choice-tile" data-pkg-id="${pkg.id}">
        <strong>${escapeHtml(pkg.label)}</strong>
        <small>${escapeHtml(pkg.desc)} • ${formatRupiah(pkg.price)}</small>
      </button>
    `
  ).join("");

  selectedPackage = DATA_PACKAGES[0];
  pkgGrid.firstElementChild?.classList.add("is-selected");

  pkgGrid.querySelectorAll("[data-pkg-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedPackage = DATA_PACKAGES.find((p) => p.id === btn.dataset.pkgId);
      pkgGrid.querySelectorAll(".choice-tile").forEach((t) => t.classList.remove("is-selected"));
      btn.classList.add("is-selected");
    });
  });

  document.getElementById("pulsaForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const check = validatePhone(phoneInput.value);
    setFieldValidation(phoneInput, document.getElementById("pulsaPhoneError"), check);
    if (!check.ok) return;

    const provider = PROVIDERS.find((p) => p.id === selectedProviderId) || PROVIDERS[0];
    let title = "";
    let total = 0;

    if (pulsaMode === "pulsa") {
      const customVal = Number(document.getElementById("customNominal").value);
      if (customVal >= 10000 && customVal <= 1000000) {
        title = `Pulsa ${provider.name} ${formatRupiah(customVal)}`;
        total = customVal + 1000;
      } else {
        title = `Pulsa ${provider.name} ${formatRupiah(selectedNominal.amount)}`;
        total = selectedNominal.price;
      }
    } else {
      title = `Data ${provider.name} (${selectedPackage.label})`;
      total = selectedPackage.price;
    }

    const payload = { category: "pulsa", target: check.value, title, total };
    const panel = document.getElementById("pulsaPreviewContent");
    panel.className = "";
    panel.innerHTML = `
      <div class="receipt-box" style="margin-bottom:14px;">
        <div class="receipt-row"><span>Provider</span><strong>${escapeHtml(provider.name)}</strong></div>
        <div class="receipt-row"><span>Nomor HP</span><span>${escapeHtml(check.value)}</span></div>
        <div class="receipt-row"><span>Produk</span><span>${escapeHtml(title)}</span></div>
        <div class="receipt-row"><strong>Total Bayar</strong><strong style="color:var(--accent-bright)">${formatRupiah(total)}</strong></div>
      </div>
      ${renderPaymentMethodSelector("pulsaMethodBox")}
      <button type="button" class="btn btn-primary btn-block" id="btnPayPulsa">Bayar Sekarang (${formatRupiah(total)})</button>
    `;
    bindPaymentMethodSelector("pulsaMethodBox", () => openCheckoutModal(payload));
  });
}

/* ---------------- Payment Methods Helper ---------------- */
function renderPaymentMethodSelector(containerId) {
  return `
    <div id="${containerId}">
      <div class="method-grid">
        ${PAYMENT_METHODS.map(
          (m) => `
            <button type="button" class="method-card ${m.id === currentCheckoutMethod ? "is-selected" : ""}" data-method="${m.id}">
              <strong><i class="fa-solid ${m.icon}"></i> ${escapeHtml(m.label)}</strong>
              <small style="display:block;color:var(--text-muted)">${escapeHtml(m.desc)}</small>
            </button>
          `
        ).join("")}
      </div>
      <div class="method-box" data-method-detail></div>
    </div>
  `;
}

function bindPaymentMethodSelector(containerId, onPayClick) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;

  const updateDetail = () => {
    const box = wrap.querySelector("[data-method-detail]");
    if (currentCheckoutMethod === "va") {
      const va = generateVaNumber("BCA");
      box.innerHTML = `<strong>Virtual Account BCA (Simulasi):</strong> <code>${va}</code><div class="field-help">Transfer sesuai nominal sebelum batas waktu.</div>`;
    } else if (currentCheckoutMethod === "qris") {
      const qrBoxId = `${containerId}_qr`;
      box.innerHTML = `<div class="qris-wrap"><div id="${qrBoxId}"></div><small>Scan QRIS simulasi (berlaku 5 menit)</small></div>`;
      const qrEl = document.getElementById(qrBoxId);
      if (window.QRCode && qrEl) {
        new QRCode(qrEl, { text: `DOMPAY-QRIS-${Date.now()}`, width: 112, height: 112 });
      }
    } else {
      box.innerHTML = `<strong>Kode Teller:</strong> <code>TLR-${Math.floor(100000 + Math.random() * 900000)}</code><div class="field-help">${escapeHtml(TELLER_LOCATIONS[0])}</div>`;
    }
  };

  wrap.querySelectorAll("[data-method]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentCheckoutMethod = btn.dataset.method;
      wrap.querySelectorAll("[data-method]").forEach((b) => b.classList.toggle("is-selected", b.dataset.method === currentCheckoutMethod));
      updateDetail();
    });
  });

  updateDetail();

  const host = wrap.closest("#billDetailContent, #pulsaPreviewContent, #sppInvoiceResult, #sppSummaryContent") || wrap.parentElement;
  const payBtn = host?.querySelector(".btn-primary");
  if (payBtn && onPayClick) {
    payBtn.onclick = onPayClick;
  }
}

/* ---------------- Modal & Checkout Flow ---------------- */
function bindModal() {
  const modal = document.getElementById("appModal");
  document.getElementById("btnCloseModal").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}

function openModal(title, bodyHtml, footerHtml = "") {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("modalFooter").innerHTML = footerHtml;
  document.getElementById("appModal").hidden = false;
}

function closeModal() {
  if (qrisTimerInterval) {
    clearInterval(qrisTimerInterval);
    qrisTimerInterval = null;
  }
  document.getElementById("appModal").hidden = true;
}

function openCheckoutModal(payload) {
  if (isGeneralBillCategory(payload.category) && isBillPaid(payload.category, payload.target)) {
    showToast("Tagihan ini sudah lunas dan tidak dapat dibayar lagi.", "info");
    return;
  }

  const currentBalance = Number(state.balance) || 0;
  const requiredTotal = Number(payload.total) || 0;

  if (currentBalance < requiredTotal) {
    const shortfall = requiredTotal - currentBalance;
    openModal(
      "Saldo Tidak Cukup",
      `
        <div class="method-box" style="border-color:var(--danger);">
          <p style="margin:0 0 8px;">Saldo Dompay kamu saat ini <strong>${formatRupiah(currentBalance)}</strong>, sedangkan total pembayaran <strong>${formatRupiah(requiredTotal)}</strong>.</p>
          <p class="field-help" style="margin:0;color:var(--danger);">Kekurangan saldo: <strong>${formatRupiah(shortfall)}</strong>.</p>
        </div>
      `,
      `
        <button type="button" class="btn btn-ghost" onclick="closeModal()">Tutup</button>
        <button type="button" class="btn btn-primary" id="btnModalTopup">Top-Up Saldo</button>
      `
    );
    document.getElementById("btnModalTopup")?.addEventListener("click", () => {
      closeModal();
      openTopupModal();
    });
    return;
  }

  const vaCode = generateVaNumber("MANDIRI");
  const tellerCode = `TLR-${Math.floor(100000 + Math.random() * 900000)}`;

  let methodHtml = "";
  if (currentCheckoutMethod === "va") {
    methodHtml = `<div class="method-box"><strong>VA Mandiri:</strong> <code>${vaCode}</code><p class="field-help">Instruksi: m-Banking → Transfer → Virtual Account → Masukkan nomor di atas.</p></div>`;
  } else if (currentCheckoutMethod === "qris") {
    methodHtml = `<div class="method-box qris-wrap"><div id="modalQrBox"></div><strong id="qrisCountdown">05:00</strong><small>QRIS Dompay Simulasi</small></div>`;
  } else {
    methodHtml = `<div class="method-box"><strong>Kode Bayar Teller:</strong> <code>${tellerCode}</code><ul>${TELLER_LOCATIONS.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul></div>`;
  }

  openModal(
    "Konfirmasi Pembayaran",
    `
      <div class="receipt-box" style="margin-bottom:12px;">
        <div class="receipt-row"><span>Layanan</span><strong>${escapeHtml(payload.title)}</strong></div>
        <div class="receipt-row"><span>Tujuan</span><span>${escapeHtml(payload.target)}</span></div>
        <div class="receipt-row"><span>Metode</span><span>${escapeHtml(currentCheckoutMethod.toUpperCase())}</span></div>
        <div class="receipt-row"><strong>Total</strong><strong style="color:var(--accent-bright)">${formatRupiah(requiredTotal)}</strong></div>
      </div>
      ${methodHtml}
      <div id="checkoutLoading" class="loading-box" hidden>
        <div class="spinner"></div>
        <p>Memproses pembayaran...</p>
      </div>
    `,
    `
      <button type="button" class="btn btn-ghost" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" id="btnConfirmPay">Konfirmasi & Bayar</button>
    `
  );

  if (currentCheckoutMethod === "qris") {
    const qrBox = document.getElementById("modalQrBox");
    if (window.QRCode && qrBox) {
      new QRCode(qrBox, { text: `DOMPAY|${payload.target}|${requiredTotal}`, width: 148, height: 148 });
    }
    let sec = 300;
    qrisTimerInterval = setInterval(() => {
      sec -= 1;
      const el = document.getElementById("qrisCountdown");
      if (!el || sec < 0) return clearInterval(qrisTimerInterval);
      const m = String(Math.floor(sec / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      el.textContent = `${m}:${s}`;
    }, 1000);
  }

  document.getElementById("btnConfirmPay").addEventListener("click", () => {
    const btn = document.getElementById("btnConfirmPay");
    btn.disabled = true;
    document.getElementById("checkoutLoading").hidden = false;

    setTimeout(() => {
      if ((Number(state.balance) || 0) < requiredTotal) {
        btn.disabled = false;
        document.getElementById("checkoutLoading").hidden = true;
        showToast("Saldo tidak mencukupi untuk menyelesaikan pembayaran.", "error");
        return;
      }

      const tx = {
        code: generateTxCode(),
        date: formatNowLabel(),
        category: payload.category,
        target: payload.target,
        title: payload.title,
        method: currentCheckoutMethod,
        total: requiredTotal,
        status: "Sukses"
      };

      state.balance = Number(state.balance) - requiredTotal;
      state.transactions.unshift(tx);

      if (isGeneralBillCategory(payload.category)) {
        state.paidBillsMap[getBillKey(payload.category, payload.target)] = true;
      }

      if (payload.sppNim && Array.isArray(payload.sppItemIds)) {
        payload.sppItemIds.forEach((id) => {
          state.paidSppMap[`${payload.sppNim}:${id}`] = true;
        });
      }
      if (payload.invoiceCode) {
        state.paidInvoiceMap[payload.invoiceCode] = true;
      }

      saveState(state);
      renderAll();

      const billInput = document.getElementById("billCustomerId");
      if (
        isGeneralBillCategory(payload.category) &&
        currentBillCat === payload.category &&
        billInput &&
        billInput.value.trim().toUpperCase() === String(payload.target).toUpperCase()
      ) {
        runBillInquiry(currentBillCat, payload.target);
      }

      if (currentSppNim && (!payload.sppNim || currentSppNim === payload.sppNim)) {
        loadSppByNim(currentSppNim);
      }

      const invInput = document.getElementById("sppInvoiceInput");
      if (payload.invoiceCode && invInput && invInput.value.trim() === payload.invoiceCode) {
        document.getElementById("sppInvoiceForm")?.dispatchEvent(new Event("submit"));
      }

      openReceiptModal(tx);
      showToast(`Pembayaran ${tx.code} berhasil!`, "success");
    }, 900);
  });
}

function openReceiptModal(tx) {
  openModal(
    "Bukti Pembayaran / Struk",
    `
      <div class="receipt-box">
        <div class="receipt-row"><span>Kode Struk</span><strong>${escapeHtml(tx.code)}</strong></div>
        <div class="receipt-row"><span>Tanggal</span><span>${escapeHtml(tx.date)}</span></div>
        <div class="receipt-row"><span>Layanan</span><span>${escapeHtml(tx.title)}</span></div>
        <div class="receipt-row"><span>Tujuan</span><span>${escapeHtml(tx.target)}</span></div>
        <div class="receipt-row"><span>Metode</span><span>${escapeHtml(String(tx.method).toUpperCase())}</span></div>
        <div class="receipt-row"><span>Status</span><strong style="color:var(--accent-bright)">${escapeHtml(tx.status)}</strong></div>
        <div class="receipt-row"><strong>Total Bayar</strong><strong>${formatRupiah(tx.total)}</strong></div>
      </div>
    `,
    `
      <button type="button" class="btn btn-outline" id="btnDownloadPdf">Unduh PDF</button>
      <button type="button" class="btn btn-ghost" id="btnPrintReceipt">Cetak (Print)</button>
      <button type="button" class="btn btn-primary" onclick="closeModal()">Selesai</button>
    `
  );

  document.getElementById("btnPrintReceipt").addEventListener("click", () => printReceipt(tx));
  document.getElementById("btnDownloadPdf").addEventListener("click", () => downloadReceiptPdf(tx));
}

function openTopupModal() {
  openModal(
    "Top-Up Saldo Dompay (Simulasi)",
    `
      <div class="form-group">
        <label for="topupAmount">Nominal Top-Up (Rp)</label>
        <input type="number" id="topupAmount" min="10000" step="10000" value="500000" />
      </div>
    `,
    `
      <button type="button" class="btn btn-ghost" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" id="btnSaveTopup">Tambah Saldo</button>
    `
  );

  document.getElementById("btnSaveTopup").addEventListener("click", () => {
    const val = Number(document.getElementById("topupAmount").value);
    if (!val || val < 10000) return showToast("Minimal top-up Rp10.000.", "error");
    state.balance = (Number(state.balance) || 0) + val;
    state.transactions.unshift({
      code: generateTxCode(),
      date: formatNowLabel(),
      category: "topup",
      target: state.user.nim,
      title: "Top-Up Saldo Dompay",
      method: "saldo",
      total: val,
      status: "Sukses"
    });
    saveState(state);
    renderAll();
    closeModal();
    showToast(`Saldo bertambah ${formatRupiah(val)}.`, "success");
  });
}

function openProfileModal() {
  openModal(
    "Profil Pengguna Simulasi",
    `
      <div class="form-group">
        <label for="profName">Nama</label>
        <input type="text" id="profName" value="${escapeHtml(state.user.name)}" />
      </div>
      <div class="form-group">
        <label for="profNim">NIM</label>
        <input type="text" id="profNim" value="${escapeHtml(state.user.nim)}" />
      </div>
    `,
    `
      <button type="button" class="btn btn-ghost" onclick="closeModal()">Tutup</button>
      <button type="button" class="btn btn-primary" id="btnSaveProfile">Simpan</button>
    `
  );

  document.getElementById("btnSaveProfile").addEventListener("click", () => {
    state.user.name = document.getElementById("profName").value.trim() || "Mahasiswa UAS";
    state.user.nim = document.getElementById("profNim").value.trim() || "202310001001";
    saveState(state);
    renderProfileBadge();
    closeModal();
    showToast("Profil diperbarui.", "success");
  });
}

/* ---------------- 5. Riwayat & Chart.js ---------------- */
function bindHistorySection() {
  ["historySearch", "historyCategoryFilter", "historyMethodFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderHistory);
    document.getElementById(id).addEventListener("change", renderHistory);
  });
}

function renderHistory() {
  const q = (document.getElementById("historySearch")?.value || "").toLowerCase().trim();
  const cat = document.getElementById("historyCategoryFilter")?.value || "all";
  const method = document.getElementById("historyMethodFilter")?.value || "all";

  const rows = state.transactions.filter((tx) => {
    const matchCat = cat === "all" || tx.category === cat;
    const matchMethod = method === "all" || tx.method === method;
    const matchQ =
      !q ||
      tx.code.toLowerCase().includes(q) ||
      tx.title.toLowerCase().includes(q) ||
      tx.target.toLowerCase().includes(q);
    return matchCat && matchMethod && matchQ;
  });

  document.getElementById("historyCountLabel").textContent = `${rows.length} transaksi`;
  const tbody = document.getElementById("historyTableBody");

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Tidak ada transaksi yang cocok.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (tx) => `
        <tr>
          <td><code>${escapeHtml(tx.code)}</code></td>
          <td>${escapeHtml(tx.date)}</td>
          <td><strong>${escapeHtml(tx.title)}</strong><div class="field-help" style="margin:0">${escapeHtml(tx.target)}</div></td>
          <td>${escapeHtml(String(tx.method).toUpperCase())}</td>
          <td>${formatRupiah(tx.total)}</td>
          <td><span class="pill-status pill-status--success">${escapeHtml(tx.status)}</span></td>
          <td><button type="button" class="btn btn-sm btn-outline" data-view-receipt="${escapeHtml(tx.code)}">Struk</button></td>
        </tr>
      `
    )
    .join("");

  tbody.querySelectorAll("[data-view-receipt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tx = state.transactions.find((t) => t.code === btn.dataset.viewReceipt);
      if (tx) openReceiptModal(tx);
    });
  });
}

function renderSpendingChart() {
  const canvas = document.getElementById("spendingChart");
  if (!canvas || typeof Chart === "undefined") return;

  const totals = {};
  state.transactions
    .filter((t) => t.category !== "topup")
    .forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + Number(t.total || 0);
    });

  const labels = Object.keys(totals);
  const values = Object.values(totals);

  if (spendingChartInstance) spendingChartInstance.destroy();

  spendingChartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: labels.length ? labels.map((l) => l.toUpperCase()) : ["Belum ada pengeluaran"],
      datasets: [
        {
          data: values.length ? values : [1],
          backgroundColor: ["#10b981", "#38bdf8", "#f59e0b", "#a78bfa", "#fb7185", "#2dd4bf"],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } }
    }
  });
}

function setFieldValidation(inputEl, errEl, result) {
  inputEl.classList.toggle("is-invalid", !result.ok);
  errEl.textContent = result.ok ? "" : result.msg;
}