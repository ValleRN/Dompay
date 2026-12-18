/* ==========================================================================
   DOMPAY — UTILITIES, VALIDATION, RECEIPT & TOAST
   ========================================================================== */

function formatRupiah(num) {
  const value = Number(num) || 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "\u0026amp;")
    .replace(/</g, "\u0026lt;")
    .replace(/>/g, "\u0026gt;")
    .replace(/"/g, "\u0026quot;")
    .replace(/'/g, "\u0026#39;");
}

function validateBillId(category, rawId) {
  const id = String(rawId || "").trim();
  if (!id) return { ok: false, msg: "Nomor / ID pelanggan wajib diisi." };

  if (category === "seminar") {
    if (!/^[A-Za-z0-9]{8,14}$/.test(id)) {
      return { ok: false, msg: "Kode seminar/event harus 8–14 karakter alfanumerik." };
    }
    return { ok: true, value: id.toUpperCase() };
  }

  if (!/^\d{8,12}$/.test(id)) {
    return { ok: false, msg: "Nomor pelanggan harus 8–12 digit angka." };
  }
  return { ok: true, value: id };
}

function validateNim(rawNim) {
  const nim = String(rawNim || "").trim();
  if (!/^\d{12}$/.test(nim)) {
    return { ok: false, msg: "NIM harus tepat 12 digit angka (contoh: 202310001001)." };
  }
  return { ok: true, value: nim };
}

function validatePhone(rawPhone) {
  const phone = String(rawPhone || "").replace(/\D/g, "");
  if (!/^08\d{8,11}$/.test(phone)) {
    return { ok: false, msg: "Nomor HP harus 10–13 digit dan diawali 08." };
  }
  return { ok: true, value: phone };
}

function detectProviderByPhone(phone) {
  const clean = String(phone || "").replace(/\D/g, "");
  if (clean.length < 4) return null;
  const prefix = clean.slice(0, 4);
  return PROVIDERS.find((p) => p.prefixes.includes(prefix)) || null;
}

function generateTxCode() {
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DMP-${ymd}-${rand}`;
}

function formatNowLabel() {
  const now = new Date();
  const datePart = now.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  const timePart = now.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit"
  });
  return `${datePart} ${timePart}`;
}

function generateVaNumber(bank = "BCA") {
  const bankCode = { BCA: "3901", BNI: "8810", MANDIRI: "8950", BRI: "2621" }[bank] || "8888";
  const tail = String(Math.floor(100000000 + Math.random() * 900000000));
  return `${bankCode}${tail}`;
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const iconMap = {
    success: "fa-circle-check",
    error: "fa-circle-exclamation",
    info: "fa-circle-info"
  };

  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  el.setAttribute("role", "status");
  el.innerHTML = `<i class="fa-solid ${iconMap[type] || iconMap.info}" aria-hidden="true"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(el);

  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    el.style.transition = "all 0.2s ease";
    setTimeout(() => el.remove(), 220);
  }, 3200);
}

function printReceipt(tx) {
  const area = document.getElementById("printReceiptArea");
  if (!area || !tx) return;

  area.innerHTML = `
    <div class="receipt-print-card">
      <h2 style="margin:0 0 6px;text-align:center;">DOMPAY — BUKTI TRANSAKSI</h2>
      <p style="margin:0 0 14px;text-align:center;font-size:0.8rem;">Simulasi Client-Side (UAS)</p>
      <div class="receipt-print-row"><span>Kode Struk</span><strong>${escapeHtml(tx.code)}</strong></div>
      <div class="receipt-print-row"><span>Tanggal</span><span>${escapeHtml(tx.date)}</span></div>
      <div class="receipt-print-row"><span>Layanan</span><span>${escapeHtml(tx.title)}</span></div>
      <div class="receipt-print-row"><span>Tujuan</span><span>${escapeHtml(tx.target)}</span></div>
      <div class="receipt-print-row"><span>Metode</span><span>${escapeHtml(String(tx.method).toUpperCase())}</span></div>
      <div class="receipt-print-row"><span>Status</span><strong>${escapeHtml(tx.status)}</strong></div>
      <div class="receipt-print-row"><span>Total Bayar</span><strong>${formatRupiah(tx.total)}</strong></div>
    </div>
  `;
  window.print();
}

function downloadReceiptPdf(tx) {
  const jsPDF = window.jspdf && window.jspdf.jsPDF;
  if (!jsPDF) {
    showToast("jsPDF belum termuat, gunakan tombol Cetak (Print).", "info");
    return;
  }

  const doc = new jsPDF({ unit: "pt", format: [340, 460] });
  doc.setFont("courier", "bold");
  doc.setFontSize(14);
  doc.text("DOMPAY — STRUK TRANSAKSI", 28, 46);

  doc.setFont("courier", "normal");
  doc.setFontSize(10);
  const lines = [
    `Kode Struk : ${tx.code}`,
    `Tanggal     : ${tx.date}`,
    `Kategori    : ${tx.category.toUpperCase()}`,
    `Layanan     : ${tx.title}`,
    `Tujuan      : ${tx.target}`,
    `Metode      : ${String(tx.method).toUpperCase()}`,
    `Status      : ${tx.status}`,
    `------------------------------------`,
    `TOTAL BAYAR : ${formatRupiah(tx.total)}`
  ];

  let y = 84;
  lines.forEach((line) => {
    doc.text(line, 28, y);
    y += 24;
  });

  doc.save(`${tx.code}.pdf`);
  showToast(`Struk ${tx.code}.pdf berhasil diunduh.`, "success");
}