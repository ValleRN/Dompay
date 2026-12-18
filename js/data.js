/* ==========================================================================
   DOMPAY — DATASET SIMULASI (CLIENT-SIDE)
   ========================================================================== */

const BILL_DATA = {
  pln: {
    "512340019988": {
      name: "Raka Pratama",
      address: "Jl. Melati No. 14, Tangerang",
      period: "Desember 2026",
      dueDate: "20 Des 2026",
      amount: 245000,
      fine: 0,
      adminFee: 2500
    },
    "512340028811": {
      name: "Siti Rahmawati",
      address: "Perum Griya Asri Blok C2, Bekasi",
      period: "Desember 2026",
      dueDate: "18 Des 2026",
      amount: 410000,
      fine: 15000,
      adminFee: 2500
    },
    "512340037744": {
      name: "Budi Santoso",
      address: "Jl. Sudirman No. 88, Jakarta Selatan",
      period: "Desember 2026",
      dueDate: "25 Des 2026",
      amount: 185000,
      fine: 0,
      adminFee: 2500
    },
    "512340046622": {
      name: "Nadia Kusuma",
      address: "Jl. Kenanga Raya No. 7, Depok",
      period: "Desember 2026",
      dueDate: "22 Des 2026",
      amount: 630000,
      fine: 25000,
      adminFee: 2500
    },
    "512340055599": {
      name: "Dimas Anggara",
      address: "Jl. Merdeka No. 102, Bandung",
      period: "Desember 2026",
      dueDate: "28 Des 2026",
      amount: 315000,
      fine: 0,
      adminFee: 2500
    }
  },

  pdam: {
    "88011223344": {
      name: "Hendra Wijaya",
      address: "Jl. Cisadane No. 9, Kota Tangerang",
      period: "Desember 2026",
      dueDate: "20 Des 2026",
      amount: 118000,
      fine: 0,
      adminFee: 2500
    },
    "88011224455": {
      name: "Aulia Safitri",
      address: "Jl. Kaliurang Km 5, Sleman",
      period: "Desember 2026",
      dueDate: "19 Des 2026",
      amount: 164000,
      fine: 10000,
      adminFee: 2500
    },
    "88011225566": {
      name: "Fajar Nugroho",
      address: "Komp. Harapan Indah Blok A5, Bekasi",
      period: "Desember 2026",
      dueDate: "24 Des 2026",
      amount: 92000,
      fine: 0,
      adminFee: 2500
    }
  },

  internet: {
    "122400991100": {
      name: "Raka Pratama",
      address: "Jl. Melati No. 14 (Paket 100 Mbps)",
      period: "Desember 2026",
      dueDate: "20 Des 2026",
      amount: 385000,
      fine: 0,
      adminFee: 2500
    },
    "122400992211": {
      name: "Maya Putri",
      address: "Jl. Diponegoro No. 31 (Paket 50 Mbps)",
      period: "Desember 2026",
      dueDate: "21 Des 2026",
      amount: 299000,
      fine: 0,
      adminFee: 2500
    },
    "122400993322": {
      name: "Studio Kreatif Nusantara",
      address: "Jl. Gatot Subroto Kav. 12 (Paket 300 Mbps)",
      period: "Desember 2026",
      dueDate: "27 Des 2026",
      amount: 790000,
      fine: 30000,
      adminFee: 2500
    }
  },

  seminar: {
    "SEM2026AI01": {
      name: "Peserta Umum — Summit AI & Cloud",
      address: "Aula Utama Kampus (Hybrid Pass)",
      period: "Batch 1",
      dueDate: "30 Des 2026",
      amount: 150000,
      fine: 0,
      adminFee: 0
    },
    "EVT2026WEB09": {
      name: "Workshop Frontend Modern",
      address: "Auditorium Lt. 3",
      period: "Early Bird",
      dueDate: "26 Des 2026",
      amount: 85000,
      fine: 0,
      adminFee: 0
    }
  },

  spp: {
    "202310001001": {
      studentName: "Raka Pratama",
      prodi: "Teknik Informatika • Semester 7",
      items: [
        { id: 1, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 1500000, status: "paid" },
        { id: 2, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 1500000, status: "paid" },
        { id: 3, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 1500000, status: "unpaid" },
        { id: 4, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 1500000, status: "unpaid" },
        { id: 5, desc: "Biaya Praktikum Jaringan & Cloud", amount: 650000, status: "unpaid" },
        { id: 6, desc: "Dana Kemahasiswaan & Perpustakaan", amount: 250000, status: "paid" },
        { id: 7, desc: "Ujian Tengah Semester (UTS)", amount: 300000, status: "unpaid" },
        { id: 8, desc: "Ujian Akhir Semester (UAS)", amount: 300000, status: "unpaid" }
      ]
    },
    "202310001002": {
      studentName: "Nadia Kusuma",
      prodi: "Sistem Informasi • Semester 5",
      items: [
        { id: 1, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 1350000, status: "paid" },
        { id: 2, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 1350000, status: "unpaid" },
        { id: 3, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 1350000, status: "unpaid" },
        { id: 4, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 1350000, status: "unpaid" },
        { id: 5, desc: "Biaya Lab Basis Data", amount: 500000, status: "unpaid" },
        { id: 6, desc: "Biaya KRS & Administrasi", amount: 200000, status: "paid" }
      ]
    },
    "202310001003": {
      studentName: "Dimas Anggara",
      prodi: "Teknik Komputer • Semester 3",
      items: [
        { id: 1, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 1400000, status: "paid" },
        { id: 2, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 1400000, status: "paid" },
        { id: 3, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 1400000, status: "unpaid" },
        { id: 4, desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 1400000, status: "unpaid" },
        { id: 5, desc: "Kit Mikrokontroler & Praktikum", amount: 750000, status: "unpaid" },
        { id: 6, desc: "Asuransi & Kegiatan Kampus", amount: 225000, status: "unpaid" },
        { id: 7, desc: "Biaya Ujian Semester", amount: 300000, status: "unpaid" }
      ]
    }
  },

  sppInvoices: {
    "986248962486438": {
      code: "986248962486438",
      nim: "202310001001",
      itemId: 7, // Ujian Tengah Semester (UTS)
      studentName: "Raka Pratama",
      desc: "Tagihan UTS",
      semester: "Semester 20261",
      amount: 300000,
      status: "unpaid"
    },
    "986248962486999": {
      code: "986248962486999",
      nim: "202310001002",
      itemId: 5, // Biaya Lab Basis Data
      studentName: "Nadia Kusuma",
      desc: "Tagihan Lab Basis Data",
      semester: "Semester 20261",
      amount: 500000,
      status: "unpaid"
    }
  }
};

const PROVIDERS = [
  { id: "telkomsel", name: "Telkomsel", color: "#ef4444", prefixes: ["0811", "0812", "0813", "0821", "0822", "0852", "0853"] },
  { id: "indosat", name: "Indosat Ooredoo", color: "#eab308", prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"] },
  { id: "xl", name: "XL Axiata", color: "#3b82f6", prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"] },
  { id: "axis", name: "Axis", color: "#a855f7", prefixes: ["0831", "0832", "0833", "0838"] },
  { id: "tri", name: "Tri (3)", color: "#ec4899", prefixes: ["0895", "0896", "0897", "0898", "0899"] },
  { id: "smartfren", name: "Smartfren", color: "#f97316", prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"] }
];

const PULSA_NOMINALS = [
  { amount: 10000, price: 11500 },
  { amount: 25000, price: 26000 },
  { amount: 50000, price: 50500 },
  { amount: 100000, price: 99500 },
  { amount: 200000, price: 198000 }
];

const DATA_PACKAGES = [
  { id: "d1", label: "5 GB • 30 Hari", desc: "Kuota utama + TikTok", price: 35000 },
  { id: "d2", label: "15 GB • 30 Hari", desc: "Kuota utama + YouTube", price: 68000 },
  { id: "d3", label: "30 GB • 30 Hari", desc: "Unlimited app malam", price: 98000 },
  { id: "d4", label: "60 GB • 30 Hari", desc: "Paket keluarga hemat", price: 145000 }
];

const PAYMENT_METHODS = [
  { id: "va", label: "Virtual Account", icon: "fa-building-columns", desc: "BCA, BNI, Mandiri, BRI" },
  { id: "qris", label: "QRIS Instan", icon: "fa-qrcode", desc: "Scan & countdown 5 menit" },
  { id: "teller", label: "Teller / Kasir", icon: "fa-store", desc: "Kode bayar & gerai mitra" }
];

const TELLER_LOCATIONS = [
  "Gerai Dompay Hub — Lippo Karawaci Lt. 1",
  "Minimarket Mitra 24 Jam — Jl. Raya Legok No. 45",
  "Kantor Kas Kampus — Gedung Rektorat Lt. Dasar"
];