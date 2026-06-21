(function () {
"use strict";
const {
  useState,
  useEffect,
  useRef,
  useMemo
} = React;
const {
  Camera,
  Upload,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calculator,
  Receipt,
  X,
  Loader2,
  Flower2,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  Sparkles
} = window.Icons;

// ---------- Helpers ----------
const formatIDR = n => {
  if (n === "" || n === null || n === undefined || isNaN(n)) return "Rp 0";
  return "Rp " + Number(n).toLocaleString("id-ID");
};
const todayStr = () => {
  const d = new Date();
  return d.toISOString().slice(0, 10);
};
const formatDateLabel = iso => {
  const d = new Date(iso);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const CATEGORY_IN = ["Penjualan Bunga", "Penjualan Rangkaian", "Jasa Dekorasi", "Lainnya"];
const CATEGORY_OUT = ["Bahan Baku (Bunga)", "Packaging", "Transportasi", "Sewa Toko", "Gaji/Upah", "Listrik & Air", "Lainnya"];

// Kategori pengeluaran yang dianggap "komponen bahan baku" untuk kalkulator HPP.
// Item dengan kategori ini (dan punya data jumlah satuan) akan muncul sebagai pilihan
// bahan baku di tab HPP, alih-alih dihitung sebagai biaya overhead.
const MATERIAL_CATEGORIES = ["Bahan Baku (Bunga)", "Packaging"];

// ---------- Seed sample data (first run only) ----------
const seedTransactions = () => [{
  id: uid(),
  type: "in",
  category: "Penjualan Rangkaian",
  amount: 350000,
  note: "Buket wisuda - mawar pink",
  date: todayStr(),
  source: "manual"
}, {
  id: uid(),
  type: "out",
  category: "Bahan Baku (Bunga)",
  amount: 10000,
  note: "Beli mawar merah",
  date: todayStr(),
  source: "manual",
  unitQty: 5,
  unitLabel: "tangkai"
}, {
  id: uid(),
  type: "out",
  category: "Bahan Baku (Bunga)",
  amount: 15000,
  note: "Beli baby breath",
  date: todayStr(),
  source: "manual",
  unitQty: 3,
  unitLabel: "ikat"
}, {
  id: uid(),
  type: "out",
  category: "Packaging",
  amount: 25000,
  note: "Box buket + pita satin",
  date: todayStr(),
  source: "manual",
  unitQty: 5,
  unitLabel: "pcs"
}];

// ---------- Main App ----------
function App() {
  const [tab, setTab] = useState("dashboard");
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("florit_transactions_v1");
      return saved ? JSON.parse(saved) : seedTransactions();
    } catch {
      return seedTransactions();
    }
  });
  const [toast, setToast] = useState(null);
  useEffect(() => {
    try {
      localStorage.setItem("florit_transactions_v1", JSON.stringify(transactions));
    } catch {}
  }, [transactions]);
  const showToast = (msg, kind = "ok") => {
    setToast({
      msg,
      kind,
      id: uid()
    });
    setTimeout(() => setToast(null), 3200);
  };
  const addTransaction = tx => {
    setTransactions(prev => [{
      ...tx,
      id: uid()
    }, ...prev]);
  };
  const deleteTransaction = id => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };
  const totals = useMemo(() => {
    const masuk = transactions.filter(t => t.type === "in").reduce((s, t) => s + Number(t.amount || 0), 0);
    const keluar = transactions.filter(t => t.type === "out").reduce((s, t) => s + Number(t.amount || 0), 0);
    return {
      masuk,
      keluar,
      laba: masuk - keluar
    };
  }, [transactions]);
  return /*#__PURE__*/React.createElement("div", {
    style: styles.appShell
  }, /*#__PURE__*/React.createElement("style", null, globalCss), /*#__PURE__*/React.createElement(Header, null), /*#__PURE__*/React.createElement("main", {
    style: styles.main
  }, tab === "dashboard" && /*#__PURE__*/React.createElement(Dashboard, {
    totals: totals,
    transactions: transactions,
    onDelete: deleteTransaction
  }), tab === "catat" && /*#__PURE__*/React.createElement(CatatTransaksi, {
    onAdd: addTransaction,
    showToast: showToast
  }), tab === "scan" && /*#__PURE__*/React.createElement(ScanStruk, {
    onAdd: addTransaction,
    showToast: showToast
  }), tab === "hpp" && /*#__PURE__*/React.createElement(KalkulatorHPP, {
    transactions: transactions
  }), tab === "riwayat" && /*#__PURE__*/React.createElement(Riwayat, {
    transactions: transactions,
    onDelete: deleteTransaction
  })), /*#__PURE__*/React.createElement(BottomNav, {
    tab: tab,
    setTab: setTab
  }), toast && /*#__PURE__*/React.createElement(Toast, {
    data: toast
  }));
}

// ---------- Header ----------
function Header() {
  return /*#__PURE__*/React.createElement("header", {
    style: styles.header
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.headerInner
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.brandMark
  }, /*#__PURE__*/React.createElement(Flower2, {
    size: 22,
    color: "#FAF7F2",
    strokeWidth: 1.6
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: styles.brandName
  }, "Florit"), /*#__PURE__*/React.createElement("div", {
    style: styles.brandSub
  }, "buku kas toko bunga"))));
}

// ---------- Toast ----------
function Toast({
  data
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.toast,
      borderLeftColor: data.kind === "err" ? "#C1693C" : "#5C7A5C"
    }
  }, /*#__PURE__*/React.createElement(Sparkles, {
    size: 16,
    color: data.kind === "err" ? "#C1693C" : "#5C7A5C"
  }), /*#__PURE__*/React.createElement("span", null, data.msg));
}

// ---------- Bottom Nav ----------
function BottomNav({
  tab,
  setTab
}) {
  const items = [{
    id: "dashboard",
    label: "Ringkasan",
    icon: Wallet
  }, {
    id: "catat",
    label: "Catat",
    icon: Plus
  }, {
    id: "scan",
    label: "Scan",
    icon: Camera
  }, {
    id: "hpp",
    label: "HPP",
    icon: Calculator
  }, {
    id: "riwayat",
    label: "Riwayat",
    icon: Receipt
  }];
  return /*#__PURE__*/React.createElement("nav", {
    style: styles.bottomNav
  }, items.map(it => {
    const Icon = it.icon;
    const active = tab === it.id;
    return /*#__PURE__*/React.createElement("button", {
      key: it.id,
      onClick: () => setTab(it.id),
      style: {
        ...styles.navBtn,
        color: active ? "#2D4A3A" : "#9A9387"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        ...styles.navIconWrap,
        background: active ? "#EAF0E5" : "transparent"
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      size: 20,
      strokeWidth: active ? 2.1 : 1.7
    })), /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: active ? 700 : 500
      }
    }, it.label));
  }));
}

// ---------- Dashboard ----------
function Dashboard({
  totals,
  transactions,
  onDelete
}) {
  const recent = transactions.slice(0, 4);
  const isProfit = totals.laba >= 0;
  return /*#__PURE__*/React.createElement("div", {
    style: styles.page
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.heroCard,
      background: isProfit ? "#2D4A3A" : "#5A2E22"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.heroLabel
  }, isProfit ? "Laba bersih" : "Rugi bersih"), /*#__PURE__*/React.createElement("div", {
    style: styles.heroNumber
  }, formatIDR(Math.abs(totals.laba))), /*#__PURE__*/React.createElement("div", {
    style: styles.heroSub
  }, isProfit ? /*#__PURE__*/React.createElement(TrendingUp, {
    size: 14
  }) : /*#__PURE__*/React.createElement(TrendingDown, {
    size: 14
  }), /*#__PURE__*/React.createElement("span", null, "Total seluruh transaksi tercatat")), /*#__PURE__*/React.createElement(PetalDecor, null)), /*#__PURE__*/React.createElement("div", {
    style: styles.statRow
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.statCard
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.statIconWrap,
      background: "#FBEDF0"
    }
  }, /*#__PURE__*/React.createElement(ArrowUpRight, {
    size: 16,
    color: "#B85C73"
  })), /*#__PURE__*/React.createElement("div", {
    style: styles.statLabel
  }, "Pemasukan"), /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.statValue,
      color: "#B85C73"
    }
  }, formatIDR(totals.masuk))), /*#__PURE__*/React.createElement("div", {
    style: styles.statCard
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.statIconWrap,
      background: "#F6E8DD"
    }
  }, /*#__PURE__*/React.createElement(ArrowDownRight, {
    size: 16,
    color: "#C1693C"
  })), /*#__PURE__*/React.createElement("div", {
    style: styles.statLabel
  }, "Pengeluaran"), /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.statValue,
      color: "#C1693C"
    }
  }, formatIDR(totals.keluar)))), /*#__PURE__*/React.createElement("div", {
    style: styles.sectionHead
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.sectionTitle
  }, "Transaksi terbaru")), recent.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    text: "Belum ada transaksi. Mulai catat pemasukan atau pengeluaran pertamamu."
  }) : /*#__PURE__*/React.createElement("div", {
    style: styles.txList
  }, recent.map(t => /*#__PURE__*/React.createElement(TxRow, {
    key: t.id,
    tx: t,
    onDelete: onDelete
  }))));
}
function PetalDecor() {
  return /*#__PURE__*/React.createElement("svg", {
    width: "90",
    height: "90",
    viewBox: "0 0 90 90",
    style: styles.petalDecor
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "45",
    cy: "45",
    r: "44",
    fill: "none",
    stroke: "#FAF7F2",
    strokeOpacity: "0.14",
    strokeWidth: "1"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "45",
    cy: "45",
    r: "30",
    fill: "none",
    stroke: "#FAF7F2",
    strokeOpacity: "0.14",
    strokeWidth: "1"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "45",
    cy: "45",
    r: "6",
    fill: "#C9A66B",
    opacity: "0.5"
  }));
}

// ---------- Empty state ----------
function EmptyState({
  text
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: styles.emptyState
  }, /*#__PURE__*/React.createElement(Flower2, {
    size: 28,
    color: "#C7BBA8",
    strokeWidth: 1.4
  }), /*#__PURE__*/React.createElement("p", {
    style: styles.emptyText
  }, text));
}

// ---------- Transaction Row ----------
function TxRow({
  tx,
  onDelete
}) {
  const isIn = tx.type === "in";
  return /*#__PURE__*/React.createElement("div", {
    style: styles.txCard
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.txTagNotch
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.txIconWrap,
      background: isIn ? "#FBEDF0" : "#F6E8DD"
    }
  }, isIn ? /*#__PURE__*/React.createElement(ArrowUpRight, {
    size: 16,
    color: "#B85C73"
  }) : /*#__PURE__*/React.createElement(ArrowDownRight, {
    size: 16,
    color: "#C1693C"
  })), /*#__PURE__*/React.createElement("div", {
    style: styles.txBody
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.txCategory
  }, tx.category), tx.note && /*#__PURE__*/React.createElement("div", {
    style: styles.txNote
  }, tx.note), /*#__PURE__*/React.createElement("div", {
    style: styles.txMeta
  }, formatDateLabel(tx.date), tx.unitQty ? /*#__PURE__*/React.createElement("span", {
    style: styles.unitPill
  }, tx.unitQty, " ", tx.unitLabel) : null, tx.usedQty ? /*#__PURE__*/React.createElement("span", {
    style: styles.unitPill
  }, "terpakai ", tx.usedQty, " ", tx.unitLabel) : null, tx.source === "ai" && /*#__PURE__*/React.createElement("span", {
    style: styles.aiPill
  }, "📷 OCR scan"))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.txAmount,
      color: isIn ? "#B85C73" : "#C1693C"
    }
  }, isIn ? "+" : "−", formatIDR(tx.amount)), /*#__PURE__*/React.createElement("button", {
    onClick: () => onDelete(tx.id),
    style: styles.deleteBtn,
    "aria-label": "Hapus transaksi"
  }, /*#__PURE__*/React.createElement(Trash2, {
    size: 14
  }))));
}

// ---------- Catat Transaksi ----------
const UNIT_OPTIONS = ["tangkai", "pcs", "ikat", "meter", "lembar", "gulung"];
function CatatTransaksi({
  onAdd,
  showToast
}) {
  const [type, setType] = useState("in");
  const [category, setCategory] = useState(CATEGORY_IN[0]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayStr());
  const [unitQty, setUnitQty] = useState("");
  const [unitLabel, setUnitLabel] = useState(UNIT_OPTIONS[0]);
  const cats = type === "in" ? CATEGORY_IN : CATEGORY_OUT;
  const isBahanBaku = type === "out" && MATERIAL_CATEGORIES.includes(category);
  useEffect(() => {
    setCategory(type === "in" ? CATEGORY_IN[0] : CATEGORY_OUT[0]);
  }, [type]);
  const unitPrice = isBahanBaku && Number(unitQty) > 0 ? Number(amount) / Number(unitQty) : null;
  const submit = () => {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      showToast("Masukkan jumlah yang valid", "err");
      return;
    }
    const extra = isBahanBaku && Number(unitQty) > 0 ? {
      unitQty: Number(unitQty),
      unitLabel
    } : {};
    onAdd({
      type,
      category,
      amount: amt,
      note,
      date,
      source: "manual",
      ...extra
    });
    setAmount("");
    setNote("");
    setUnitQty("");
    showToast(type === "in" ? "Pemasukan tercatat" : "Pengeluaran tercatat");
  };
  return /*#__PURE__*/React.createElement("div", {
    style: styles.page
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.sectionHead
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.sectionTitle
  }, "Catat transaksi")), /*#__PURE__*/React.createElement("div", {
    style: styles.toggleRow
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setType("in"),
    style: {
      ...styles.toggleBtn,
      ...(type === "in" ? styles.toggleBtnActiveIn : {})
    }
  }, "Pemasukan"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setType("out"),
    style: {
      ...styles.toggleBtn,
      ...(type === "out" ? styles.toggleBtnActiveOut : {})
    }
  }, "Pengeluaran")), /*#__PURE__*/React.createElement("div", {
    style: styles.formCard
  }, /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Jumlah"), /*#__PURE__*/React.createElement("div", {
    style: styles.amountInputWrap
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.amountPrefix
  }, "Rp"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    inputMode: "numeric",
    value: amount,
    onChange: e => setAmount(e.target.value),
    placeholder: "0",
    style: styles.amountInput
  })), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Kategori"), /*#__PURE__*/React.createElement("select", {
    value: category,
    onChange: e => setCategory(e.target.value),
    style: styles.select
  }, cats.map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }, c))), isBahanBaku && /*#__PURE__*/React.createElement("div", {
    style: styles.unitBox
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.unitBoxLabel
  }, /*#__PURE__*/React.createElement(Sparkles, {
    size: 13,
    color: "#A6843D"
  }), "Catat jumlah satuan supaya bisa dipakai di kalkulator HPP"), /*#__PURE__*/React.createElement("div", {
    style: styles.hppItemRow
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    inputMode: "numeric",
    value: unitQty,
    onChange: e => setUnitQty(e.target.value),
    placeholder: "Jumlah, cth: 5",
    style: {
      ...styles.textInput,
      flex: 1,
      marginBottom: 0
    }
  }), /*#__PURE__*/React.createElement("select", {
    value: unitLabel,
    onChange: e => setUnitLabel(e.target.value),
    style: {
      ...styles.select,
      flex: 1,
      padding: "12px 10px"
    }
  }, UNIT_OPTIONS.map(u => /*#__PURE__*/React.createElement("option", {
    key: u,
    value: u
  }, u)))), unitPrice !== null && /*#__PURE__*/React.createElement("div", {
    style: styles.unitPriceHint
  }, "≈ ", formatIDR(Math.round(unitPrice)), " / ", unitLabel)), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Catatan (opsional)"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: note,
    onChange: e => setNote(e.target.value),
    placeholder: "cth: Buket anniversary - bunga matahari",
    style: styles.textInput
  }), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Tanggal"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: date,
    onChange: e => setDate(e.target.value),
    style: styles.textInput
  }), /*#__PURE__*/React.createElement("button", {
    onClick: submit,
    style: {
      ...styles.primaryBtn,
      background: type === "in" ? "#B85C73" : "#C1693C"
    }
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 17
  }), "Simpan ", type === "in" ? "pemasukan" : "pengeluaran")));
}

// ---------- Scan Struk (AI) ----------
function ScanStruk({
  onAdd,
  showToast
}) {
  const [image, setImage] = useState(null); // base64
  const [mediaType, setMediaType] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // parsed AI result, editable
  const [error, setError] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };
  const openCamera = async () => {
    setCameraError(null);
    setError(null);
    setResult(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Kamera tidak tersedia di browser ini. Gunakan tombol Upload gambar sebagai gantinya.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment"
        },
        audio: false
      });
      streamRef.current = stream;
      setCameraOpen(true);
      // videoRef may not be mounted yet on first render; attach once available
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 0);
    } catch (err) {
      stopCamera();
      if (err?.name === "NotAllowedError") {
        setCameraError("Akses kamera ditolak. Izinkan akses kamera di browser, atau gunakan Upload gambar.");
      } else if (err?.name === "NotFoundError") {
        setCameraError("Tidak ada kamera yang terdeteksi di perangkat ini.");
      } else {
        setCameraError("Tidak bisa membuka kamera. Coba gunakan Upload gambar.");
      }
    }
  };
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 720;
    const h = video.videoHeight || 960;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const base64 = dataUrl.split(",")[1];
    stopCamera();
    setMediaType("image/jpeg");
    setImage(base64);
    analyzeImage(base64, "image/jpeg");
  };
  const handleFile = file => {
    if (!file) return;
    setError(null);
    setResult(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = dataUrl.split(",")[1];
      setMediaType(file.type || "image/jpeg");
      setImage(base64);
      analyzeImage(base64, file.type || "image/jpeg");
    };
    reader.readAsDataURL(file);
  };
  const analyzeImage = async (base64, mtype) => {
    setLoading(true);
    setError(null);
    try {
      if (!window.Tesseract) {
        throw new Error("OCR belum siap, coba lagi sebentar.");
      }
      const imageDataUrl = `data:${mtype};base64,${base64}`;
      const ocrResult = await window.Tesseract.recognize(imageDataUrl, "ind+eng", {
        // logger: (m) => console.log(m), // uncomment for debugging progress
      });
      const text = ocrResult?.data?.text || "";
      const parsed = parseReceiptText(text);
      if (!parsed.amount) {
        setError("Tidak berhasil menemukan nominal dari foto ini. Coba foto lebih jelas (cahaya cukup, tidak miring), atau isi manual di bawah.");
        // Still let them proceed manually with whatever we could read
        setResult({
          type: parsed.type,
          amount: "",
          category: parsed.type === "out" ? CATEGORY_OUT[0] : CATEGORY_IN[0],
          note: parsed.note || "",
          date: todayStr(),
          confidence: "low"
        });
      } else {
        setResult({
          type: parsed.type,
          amount: parsed.amount,
          category: parsed.type === "out" ? CATEGORY_OUT[0] : CATEGORY_IN[0],
          note: parsed.note || "",
          date: todayStr(),
          confidence: parsed.confidence
        });
      }
    } catch (e) {
      setError("Gagal membaca gambar. Coba lagi atau isi manual.");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Heuristic receipt text parser (no AI, pattern-based only) ----------
  function parseReceiptText(rawText) {
    const text = rawText || "";
    const lowerText = text.toLowerCase();

    // 1. Try to find amount near keywords like "total", "jumlah", "bayar", "grand total"
    const keywordLines = text.split("\n").filter(line => /total|jumlah|bayar|sub\s*total|grand/i.test(line));
    const numberPattern = /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,})/gi;
    let bestAmount = null;
    let confidence = "low";

    // Prefer numbers found on lines with keywords
    for (const line of keywordLines) {
      const matches = [...line.matchAll(numberPattern)];
      if (matches.length > 0) {
        const nums = matches.map(m => normalizeNumber(m[1]));
        const candidate = Math.max(...nums);
        if (candidate >= 500) {
          bestAmount = candidate;
          confidence = "medium";
          break;
        }
      }
    }

    // Fallback: scan whole text, pick the largest plausible number
    if (!bestAmount) {
      const allMatches = [...text.matchAll(numberPattern)];
      const nums = allMatches.map(m => normalizeNumber(m[1])).filter(n => n >= 500 && n <= 50000000);
      if (nums.length > 0) {
        bestAmount = Math.max(...nums);
        confidence = "low";
      }
    }

    // 2. Guess transaction type from keywords
    const outHints = ["beli", "belanja", "pembelian", "pemasok", "supplier", "toko", "invoice"];
    const inHints = ["terima", "lunas", "pembayaran diterima", "dp", "down payment"];
    let type = "out"; // default assumption: most scanned receipts are purchases/expenses
    if (inHints.some(h => lowerText.includes(h))) type = "in";
    if (outHints.some(h => lowerText.includes(h))) type = "out";

    // 3. Try to grab a short note from the first non-empty meaningful line (often the store/header name)
    const firstLine = text.split("\n").map(l => l.trim()).filter(l => l.length >= 3 && !/^\d+$/.test(l))[0];
    const note = firstLine ? firstLine.slice(0, 40) : "";
    return {
      amount: bestAmount,
      type,
      note,
      confidence
    };
  }
  function normalizeNumber(str) {
    // Handles formats like "50.000", "50,000", "50000"
    const cleaned = str.replace(/[^\d.,]/g, "");
    // If it has both . and , assume . or , as thousand separator depending on pattern
    const digitsOnly = cleaned.replace(/[.,]/g, "");
    return Number(digitsOnly) || 0;
  }
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);
  const confirmSave = () => {
    if (!result || !result.amount) {
      showToast("Lengkapi jumlah sebelum menyimpan", "err");
      return;
    }
    const extra = Number(result.unitQty) > 0 ? {
      unitQty: Number(result.unitQty),
      unitLabel: result.unitLabel || UNIT_OPTIONS[0]
    } : {
      unitQty: undefined,
      unitLabel: undefined
    };
    onAdd({
      ...result,
      amount: Number(result.amount),
      source: "ai",
      ...extra
    });
    showToast("Transaksi dari hasil scan tersimpan");
    reset();
  };
  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setCameraError(null);
    stopCamera();
  };
  return /*#__PURE__*/React.createElement("div", {
    style: styles.page
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.sectionHead
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.sectionTitle
  }, "Scan struk / nota")), !image && !cameraOpen && /*#__PURE__*/React.createElement("div", {
    style: styles.scanZone
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.scanIconRing
  }, /*#__PURE__*/React.createElement(Camera, {
    size: 28,
    color: "#2D4A3A",
    strokeWidth: 1.5
  })), /*#__PURE__*/React.createElement("p", {
    style: styles.scanHint
  }, "Foto atau upload struk belanja bahan, nota penjualan, atau bukti transfer. Sistem akan coba membaca nominalnya otomatis (mohon tetap periksa hasilnya)."), cameraError && /*#__PURE__*/React.createElement("div", {
    style: {
      ...styles.errorBox,
      width: "100%",
      marginBottom: 14,
      marginTop: 0
    }
  }, cameraError), /*#__PURE__*/React.createElement("div", {
    style: styles.scanBtnRow
  }, /*#__PURE__*/React.createElement("button", {
    style: styles.scanBtn,
    onClick: openCamera
  }, /*#__PURE__*/React.createElement(Camera, {
    size: 17
  }), " Ambil foto"), /*#__PURE__*/React.createElement("button", {
    style: {
      ...styles.scanBtn,
      background: "#FAF7F2",
      color: "#2D4A3A",
      border: "1.5px solid #2D4A3A"
    },
    onClick: () => fileInputRef.current?.click()
  }, /*#__PURE__*/React.createElement(Upload, {
    size: 17
  }), " Upload gambar")), /*#__PURE__*/React.createElement("input", {
    ref: fileInputRef,
    type: "file",
    accept: "image/*",
    style: {
      display: "none"
    },
    onChange: e => handleFile(e.target.files?.[0])
  })), cameraOpen && /*#__PURE__*/React.createElement("div", {
    style: styles.cameraWrap
  }, /*#__PURE__*/React.createElement("video", {
    ref: videoRef,
    autoPlay: true,
    playsInline: true,
    muted: true,
    style: styles.cameraVideo
  }), /*#__PURE__*/React.createElement("canvas", {
    ref: canvasRef,
    style: {
      display: "none"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: styles.cameraControls
  }, /*#__PURE__*/React.createElement("button", {
    onClick: stopCamera,
    style: styles.cameraCancelBtn,
    "aria-label": "Batal"
  }, /*#__PURE__*/React.createElement(X, {
    size: 20
  })), /*#__PURE__*/React.createElement("button", {
    onClick: capturePhoto,
    style: styles.cameraShutterBtn,
    "aria-label": "Jepret foto"
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.cameraShutterInner
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 44
    }
  }))), image && /*#__PURE__*/React.createElement("div", {
    style: styles.formCard
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.previewRow
  }, /*#__PURE__*/React.createElement("img", {
    src: `data:${mediaType};base64,${image}`,
    alt: "preview struk",
    style: styles.previewImg
  }), /*#__PURE__*/React.createElement("button", {
    onClick: reset,
    style: styles.closePreviewBtn
  }, /*#__PURE__*/React.createElement(X, {
    size: 16
  }))), loading && /*#__PURE__*/React.createElement("div", {
    style: styles.loadingRow
  }, /*#__PURE__*/React.createElement(Loader2, {
    size: 18,
    className: "spin"
  }), /*#__PURE__*/React.createElement("span", null, "Membaca teks dari foto (OCR)...")), error && !loading && /*#__PURE__*/React.createElement("div", {
    style: styles.errorBox
  }, error), result && !loading && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: styles.confidenceBadge
  }, /*#__PURE__*/React.createElement(Sparkles, {
    size: 13
  }), "Hasil tebakan otomatis — wajib periksa & lengkapi sebelum simpan"), /*#__PURE__*/React.createElement("div", {
    style: styles.toggleRow
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setResult({
      ...result,
      type: "in"
    }),
    style: {
      ...styles.toggleBtn,
      ...(result.type === "in" ? styles.toggleBtnActiveIn : {})
    }
  }, "Pemasukan"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setResult({
      ...result,
      type: "out"
    }),
    style: {
      ...styles.toggleBtn,
      ...(result.type === "out" ? styles.toggleBtnActiveOut : {})
    }
  }, "Pengeluaran")), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Jumlah"), /*#__PURE__*/React.createElement("div", {
    style: styles.amountInputWrap
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.amountPrefix
  }, "Rp"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: result.amount,
    onChange: e => setResult({
      ...result,
      amount: e.target.value
    }),
    style: styles.amountInput
  })), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Kategori"), /*#__PURE__*/React.createElement("select", {
    value: result.category,
    onChange: e => setResult({
      ...result,
      category: e.target.value
    }),
    style: styles.select
  }, (result.type === "in" ? CATEGORY_IN : CATEGORY_OUT).map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }, c))), result.type === "out" && MATERIAL_CATEGORIES.includes(result.category) && /*#__PURE__*/React.createElement("div", {
    style: styles.unitBox
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.unitBoxLabel
  }, /*#__PURE__*/React.createElement(Sparkles, {
    size: 13,
    color: "#A6843D"
  }), "Isi jumlah satuan supaya bisa dipakai di kalkulator HPP (opsional)"), /*#__PURE__*/React.createElement("div", {
    style: styles.hppItemRow
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    inputMode: "numeric",
    value: result.unitQty || "",
    onChange: e => setResult({
      ...result,
      unitQty: e.target.value
    }),
    placeholder: "Jumlah, cth: 5",
    style: {
      ...styles.textInput,
      flex: 1,
      marginBottom: 0
    }
  }), /*#__PURE__*/React.createElement("select", {
    value: result.unitLabel || UNIT_OPTIONS[0],
    onChange: e => setResult({
      ...result,
      unitLabel: e.target.value
    }),
    style: {
      ...styles.select,
      flex: 1,
      padding: "12px 10px"
    }
  }, UNIT_OPTIONS.map(u => /*#__PURE__*/React.createElement("option", {
    key: u,
    value: u
  }, u)))), Number(result.unitQty) > 0 && /*#__PURE__*/React.createElement("div", {
    style: styles.unitPriceHint
  }, "≈ ", formatIDR(Math.round(Number(result.amount) / Number(result.unitQty))), " / ", result.unitLabel || UNIT_OPTIONS[0])), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Catatan"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: result.note,
    onChange: e => setResult({
      ...result,
      note: e.target.value
    }),
    style: styles.textInput
  }), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Tanggal"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: result.date,
    onChange: e => setResult({
      ...result,
      date: e.target.value
    }),
    style: styles.textInput
  }), /*#__PURE__*/React.createElement("button", {
    onClick: confirmSave,
    style: {
      ...styles.primaryBtn,
      background: result.type === "in" ? "#B85C73" : "#C1693C"
    }
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 17
  }), "Simpan transaksi ini")), error && !loading && /*#__PURE__*/React.createElement("button", {
    onClick: reset,
    style: styles.secondaryBtn
  }, "Coba foto lain")));
}

// ---------- Kalkulator HPP ----------
function KalkulatorHPP({
  transactions
}) {
  // Komponen bahan baku yang tersedia: pengeluaran dengan kategori termasuk MATERIAL_CATEGORIES
  // (Bahan Baku Bunga & Packaging) yang punya data satuan (unitQty) — Packaging dihitung sebagai
  // komponen bahan baku, bukan biaya overhead.
  const availableMaterials = useMemo(() => {
    return transactions.filter(t => t.type === "out" && MATERIAL_CATEGORIES.includes(t.category) && t.unitQty > 0).map(t => ({
      id: t.id,
      label: t.note ? t.note : t.category,
      category: t.category,
      unitPrice: Number(t.amount) / Number(t.unitQty),
      unitLabel: t.unitLabel || "satuan",
      totalUnit: Number(t.unitQty),
      date: t.date
    }));
  }, [transactions]);

  // Baris pakai-bahan: { rowId, materialId, usedQty }
  const [rows, setRows] = useState([]);
  const [laborCost, setLaborCost] = useState(20000);
  const [overheadCost, setOverheadCost] = useState(10000);
  const [bufferPct, setBufferPct] = useState(0);
  const [marginPct, setMarginPct] = useState(40);
  const addRow = () => {
    if (availableMaterials.length === 0) return;
    setRows(prev => [...prev, {
      rowId: uid(),
      materialId: availableMaterials[0].id,
      usedQty: ""
    }]);
  };
  const updateRow = (rowId, field, val) => setRows(prev => prev.map(r => r.rowId === rowId ? {
    ...r,
    [field]: val
  } : r));
  const removeRow = rowId => setRows(prev => prev.filter(r => r.rowId !== rowId));
  const rowsWithCalc = rows.map(r => {
    const mat = availableMaterials.find(m => m.id === r.materialId);
    const used = Number(r.usedQty || 0);
    const subtotal = mat ? mat.unitPrice * used : 0;
    return {
      ...r,
      mat,
      used,
      subtotal
    };
  });
  const materialTotal = rowsWithCalc.reduce((s, r) => s + r.subtotal, 0);
  const bufferAmount = materialTotal * Number(bufferPct || 0) / 100;
  const materialTotalWithBuffer = materialTotal + bufferAmount;
  const hpp = materialTotalWithBuffer + Number(laborCost || 0) + Number(overheadCost || 0);
  const margin = Number(marginPct || 0);
  const hargaJual = hpp + hpp * margin / 100;
  const profitPerItem = hargaJual - hpp;
  return /*#__PURE__*/React.createElement("div", {
    style: styles.page
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.sectionHead
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.sectionTitle
  }, "Kalkulator HPP → harga jual")), /*#__PURE__*/React.createElement("div", {
    style: styles.formCard
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.label
  }, "Komponen bahan baku"), availableMaterials.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: styles.hppEmptyHint
  }, "Belum ada bahan baku atau packaging tercatat dengan jumlah satuan. Catat dulu pembelian bahan (cth: mawar 5 tangkai = Rp10.000) di menu ", /*#__PURE__*/React.createElement("strong", null, "Catat"), ", kategori \"Bahan Baku (Bunga)\" atau \"Packaging\", lalu isi jumlah satuannya.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: styles.hppTableHead
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 2
    }
  }, "Bahan baku"), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      textAlign: "center"
    }
  }, "Dipakai"), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      textAlign: "right"
    }
  }, "Subtotal"), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 24
    }
  })), rowsWithCalc.map(r => /*#__PURE__*/React.createElement("div", {
    key: r.rowId,
    style: styles.hppMaterialRow
  }, /*#__PURE__*/React.createElement("select", {
    value: r.materialId,
    onChange: e => updateRow(r.rowId, "materialId", e.target.value),
    style: {
      ...styles.select,
      flex: 2,
      padding: "10px 10px",
      fontSize: 13
    }
  }, availableMaterials.map(m => /*#__PURE__*/React.createElement("option", {
    key: m.id,
    value: m.id
  }, m.category === "Packaging" ? "📦 " : "🌸 ", m.label, " (", formatIDR(Math.round(m.unitPrice)), "/", m.unitLabel, ")"))), /*#__PURE__*/React.createElement("input", {
    type: "number",
    inputMode: "numeric",
    value: r.usedQty,
    onChange: e => updateRow(r.rowId, "usedQty", e.target.value),
    placeholder: "0",
    style: {
      ...styles.textInput,
      flex: 1,
      marginBottom: 0,
      textAlign: "center",
      padding: "10px 6px"
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: styles.hppSubtotalCell
  }, formatIDR(Math.round(r.subtotal))), /*#__PURE__*/React.createElement("button", {
    onClick: () => removeRow(r.rowId),
    style: styles.removeItemBtn,
    "aria-label": "Hapus baris"
  }, /*#__PURE__*/React.createElement(X, {
    size: 15
  })))), /*#__PURE__*/React.createElement("button", {
    onClick: addRow,
    style: styles.addItemBtn
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 15
  }), " Tambah bahan dari pengeluaran"), /*#__PURE__*/React.createElement("div", {
    style: styles.hppBufferBox
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.hppBufferLabel
  }, "Buffer kenaikan harga bahan baku", /*#__PURE__*/React.createElement("span", {
    style: styles.hppBufferSub
  }, "antisipasi kalau harga naik suatu waktu")), /*#__PURE__*/React.createElement("div", {
    style: styles.hppBufferInputWrap
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: bufferPct,
    onChange: e => setBufferPct(e.target.value),
    style: styles.hppBufferInput
  }), /*#__PURE__*/React.createElement("span", {
    style: styles.hppBufferPercent
  }, "%"))), bufferAmount > 0 && /*#__PURE__*/React.createElement("div", {
    style: styles.unitPriceHint
  }, "+ ", formatIDR(Math.round(bufferAmount)), " buffer → total bahan baku ", formatIDR(Math.round(materialTotalWithBuffer)))), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Biaya tenaga kerja / jasa rangkai"), /*#__PURE__*/React.createElement("div", {
    style: styles.amountInputWrap
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.amountPrefix
  }, "Rp"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: laborCost,
    onChange: e => setLaborCost(e.target.value),
    style: styles.amountInput
  })), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Biaya overhead (listrik, sewa tempat kerja, dll)"), /*#__PURE__*/React.createElement("div", {
    style: styles.amountInputWrap
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.amountPrefix
  }, "Rp"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: overheadCost,
    onChange: e => setOverheadCost(e.target.value),
    style: styles.amountInput
  })), /*#__PURE__*/React.createElement("label", {
    style: styles.label
  }, "Margin keuntungan yang diinginkan (%)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: marginPct,
    onChange: e => setMarginPct(e.target.value),
    style: styles.textInput
  })), /*#__PURE__*/React.createElement("div", {
    style: styles.hppResultCard
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.hppResultRow
  }, /*#__PURE__*/React.createElement("span", null, "Bahan baku", bufferAmount > 0 ? " (+ buffer)" : ""), /*#__PURE__*/React.createElement("span", null, formatIDR(Math.round(materialTotalWithBuffer)))), /*#__PURE__*/React.createElement("div", {
    style: styles.hppResultRow
  }, /*#__PURE__*/React.createElement("span", null, "Tenaga kerja + overhead"), /*#__PURE__*/React.createElement("span", null, formatIDR(Number(laborCost || 0) + Number(overheadCost || 0)))), /*#__PURE__*/React.createElement("div", {
    style: styles.hppDivider
  }), /*#__PURE__*/React.createElement("div", {
    style: styles.hppResultRow
  }, /*#__PURE__*/React.createElement("span", null, "Total HPP"), /*#__PURE__*/React.createElement("strong", null, formatIDR(hpp))), /*#__PURE__*/React.createElement("div", {
    style: styles.hppDivider
  }), /*#__PURE__*/React.createElement("div", {
    style: styles.hppResultRowBig
  }, /*#__PURE__*/React.createElement("span", null, "Estimasi harga jual"), /*#__PURE__*/React.createElement("strong", null, formatIDR(Math.round(hargaJual)))), /*#__PURE__*/React.createElement("div", {
    style: styles.hppResultRow
  }, /*#__PURE__*/React.createElement("span", null, "Keuntungan per item"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#5C7A5C",
      fontWeight: 700
    }
  }, formatIDR(Math.round(profitPerItem))))));
}

// ---------- Riwayat ----------
function Riwayat({
  transactions,
  onDelete
}) {
  const [filter, setFilter] = useState("all");
  const filtered = transactions.filter(t => filter === "all" ? true : t.type === filter);
  return /*#__PURE__*/React.createElement("div", {
    style: styles.page
  }, /*#__PURE__*/React.createElement("div", {
    style: styles.sectionHead
  }, /*#__PURE__*/React.createElement("span", {
    style: styles.sectionTitle
  }, "Riwayat transaksi")), /*#__PURE__*/React.createElement("div", {
    style: styles.filterRow
  }, [{
    id: "all",
    label: "Semua"
  }, {
    id: "in",
    label: "Pemasukan"
  }, {
    id: "out",
    label: "Pengeluaran"
  }].map(f => /*#__PURE__*/React.createElement("button", {
    key: f.id,
    onClick: () => setFilter(f.id),
    style: {
      ...styles.filterChip,
      ...(filter === f.id ? styles.filterChipActive : {})
    }
  }, f.label))), filtered.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    text: "Tidak ada transaksi pada filter ini."
  }) : /*#__PURE__*/React.createElement("div", {
    style: styles.txList
  }, filtered.map(t => /*#__PURE__*/React.createElement(TxRow, {
    key: t.id,
    tx: t,
    onDelete: onDelete
  }))));
}

// ---------- Styles ----------
const styles = {
  appShell: {
    minHeight: "100vh",
    background: "#FAF7F2",
    fontFamily: "'Inter', system-ui, sans-serif",
    color: "#2B2620",
    display: "flex",
    flexDirection: "column",
    maxWidth: 480,
    margin: "0 auto",
    position: "relative"
  },
  header: {
    background: "#2D4A3A",
    padding: "20px 20px 18px",
    position: "sticky",
    top: 0,
    zIndex: 10
  },
  headerInner: {
    display: "flex",
    alignItems: "center",
    gap: 12
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: "50%",
    background: "#3E5E4B",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #4D6F58"
  },
  brandName: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 21,
    color: "#FAF7F2",
    letterSpacing: "0.3px",
    lineHeight: 1.1
  },
  brandSub: {
    fontSize: 11.5,
    color: "#C9A66B",
    letterSpacing: "0.4px",
    marginTop: 2
  },
  main: {
    flex: 1,
    paddingBottom: 100
  },
  page: {
    padding: "20px 18px 8px"
  },
  heroCard: {
    borderRadius: 18,
    padding: "22px 20px",
    color: "#FAF7F2",
    position: "relative",
    overflow: "hidden",
    marginBottom: 16
  },
  heroLabel: {
    fontSize: 12.5,
    opacity: 0.75,
    letterSpacing: "0.3px",
    marginBottom: 6
  },
  heroNumber: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 34,
    fontWeight: 700,
    letterSpacing: "0.2px"
  },
  heroSub: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 12,
    opacity: 0.7,
    marginTop: 8
  },
  petalDecor: {
    position: "absolute",
    right: -10,
    top: -10,
    pointerEvents: "none"
  },
  statRow: {
    display: "flex",
    gap: 12,
    marginBottom: 22
  },
  statCard: {
    flex: 1,
    background: "#FFFFFF",
    borderRadius: 14,
    padding: "14px 14px",
    border: "1px solid #EFE9DE"
  },
  statIconWrap: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8
  },
  statLabel: {
    fontSize: 11.5,
    color: "#9A9387",
    marginBottom: 3
  },
  statValue: {
    fontSize: 16.5,
    fontWeight: 700
  },
  sectionHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12
  },
  sectionTitle: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 18,
    color: "#2D4A3A",
    fontWeight: 700
  },
  txList: {
    display: "flex",
    flexDirection: "column",
    gap: 10
  },
  txCard: {
    background: "#FFFFFF",
    border: "1px solid #EFE9DE",
    borderRadius: 14,
    padding: "13px 14px",
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    position: "relative"
  },
  txTagNotch: {
    position: "absolute",
    left: -1,
    top: "50%",
    transform: "translateY(-50%)",
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#FAF7F2",
    border: "1px solid #EFE9DE"
  },
  txIconWrap: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2
  },
  txBody: {
    flex: 1,
    minWidth: 0
  },
  txCategory: {
    fontSize: 14,
    fontWeight: 700,
    color: "#2B2620"
  },
  txNote: {
    fontSize: 12.5,
    color: "#7C7568",
    marginTop: 1
  },
  txMeta: {
    fontSize: 11,
    color: "#AFA999",
    marginTop: 4,
    display: "flex",
    alignItems: "center",
    gap: 6
  },
  aiPill: {
    background: "#EAF0E5",
    color: "#5C7A5C",
    fontSize: 10,
    padding: "1px 6px",
    borderRadius: 8,
    fontWeight: 700
  },
  txAmount: {
    fontSize: 14.5,
    fontWeight: 700
  },
  deleteBtn: {
    marginTop: 6,
    background: "none",
    border: "none",
    color: "#C7BBA8",
    cursor: "pointer",
    padding: 4
  },
  emptyState: {
    background: "#FFFFFF",
    border: "1px dashed #DDD4C4",
    borderRadius: 14,
    padding: "30px 20px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10
  },
  emptyText: {
    fontSize: 13,
    color: "#9A9387",
    margin: 0,
    lineHeight: 1.5
  },
  toggleRow: {
    display: "flex",
    gap: 10,
    marginBottom: 16
  },
  toggleBtn: {
    flex: 1,
    padding: "11px 0",
    borderRadius: 12,
    border: "1.5px solid #EFE9DE",
    background: "#FFFFFF",
    color: "#9A9387",
    fontWeight: 700,
    fontSize: 13.5,
    cursor: "pointer"
  },
  toggleBtnActiveIn: {
    background: "#FBEDF0",
    borderColor: "#D88C9A",
    color: "#B85C73"
  },
  toggleBtnActiveOut: {
    background: "#F6E8DD",
    borderColor: "#D89A6D",
    color: "#C1693C"
  },
  formCard: {
    background: "#FFFFFF",
    borderRadius: 16,
    padding: "18px 16px",
    border: "1px solid #EFE9DE"
  },
  label: {
    display: "block",
    fontSize: 12,
    color: "#7C7568",
    fontWeight: 600,
    marginBottom: 6,
    marginTop: 14
  },
  amountInputWrap: {
    display: "flex",
    alignItems: "center",
    border: "1.5px solid #EFE9DE",
    borderRadius: 12,
    padding: "0 14px",
    background: "#FCFAF6"
  },
  amountPrefix: {
    color: "#9A9387",
    fontWeight: 700,
    fontSize: 15,
    marginRight: 6
  },
  amountInput: {
    flex: 1,
    border: "none",
    background: "transparent",
    outline: "none",
    padding: "13px 0",
    fontSize: 17,
    fontWeight: 700,
    color: "#2B2620"
  },
  select: {
    width: "100%",
    border: "1.5px solid #EFE9DE",
    borderRadius: 12,
    padding: "12px 14px",
    fontSize: 14,
    background: "#FCFAF6",
    color: "#2B2620",
    outline: "none"
  },
  textInput: {
    width: "100%",
    border: "1.5px solid #EFE9DE",
    borderRadius: 12,
    padding: "12px 14px",
    fontSize: 14,
    background: "#FCFAF6",
    color: "#2B2620",
    outline: "none",
    boxSizing: "border-box",
    marginBottom: 0
  },
  primaryBtn: {
    width: "100%",
    marginTop: 20,
    padding: "14px 0",
    borderRadius: 13,
    border: "none",
    color: "#FFFFFF",
    fontWeight: 700,
    fontSize: 14.5,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  secondaryBtn: {
    width: "100%",
    marginTop: 10,
    padding: "12px 0",
    borderRadius: 13,
    border: "1.5px solid #EFE9DE",
    background: "transparent",
    color: "#7C7568",
    fontWeight: 600,
    fontSize: 13.5,
    cursor: "pointer"
  },
  scanZone: {
    background: "#FFFFFF",
    border: "1.5px dashed #C9A66B",
    borderRadius: 18,
    padding: "34px 22px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center"
  },
  cameraWrap: {
    position: "relative",
    borderRadius: 18,
    overflow: "hidden",
    background: "#15201A",
    aspectRatio: "3 / 4"
  },
  cameraVideo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block"
  },
  cameraControls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "18px 22px 22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "linear-gradient(to top, rgba(0,0,0,0.55), transparent)"
  },
  cameraCancelBtn: {
    width: 44,
    height: 44,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.18)",
    color: "#FAF7F2",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer"
  },
  cameraShutterBtn: {
    width: 66,
    height: 66,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.22)",
    border: "3px solid #FAF7F2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer"
  },
  cameraShutterInner: {
    width: 50,
    height: 50,
    borderRadius: "50%",
    background: "#FAF7F2"
  },
  scanIconRing: {
    width: 62,
    height: 62,
    borderRadius: "50%",
    background: "#EAF0E5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14
  },
  scanHint: {
    fontSize: 13,
    color: "#7C7568",
    lineHeight: 1.55,
    margin: "0 0 20px",
    maxWidth: 280
  },
  scanBtnRow: {
    display: "flex",
    gap: 10,
    width: "100%"
  },
  scanBtn: {
    flex: 1,
    padding: "12px 0",
    borderRadius: 12,
    border: "none",
    background: "#2D4A3A",
    color: "#FAF7F2",
    fontWeight: 700,
    fontSize: 13,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    cursor: "pointer"
  },
  previewRow: {
    position: "relative",
    marginBottom: 4
  },
  previewImg: {
    width: "100%",
    maxHeight: 220,
    objectFit: "cover",
    borderRadius: 12,
    display: "block"
  },
  closePreviewBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: "50%",
    background: "rgba(43,38,32,0.65)",
    color: "#fff",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer"
  },
  loadingRow: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    padding: "16px 4px",
    fontSize: 13.5,
    color: "#7C7568"
  },
  errorBox: {
    background: "#FCEFE9",
    color: "#A6502E",
    fontSize: 12.5,
    padding: "12px 13px",
    borderRadius: 10,
    marginTop: 12,
    lineHeight: 1.5
  },
  confidenceBadge: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "#FBF6E9",
    color: "#A6843D",
    fontSize: 11.5,
    fontWeight: 700,
    padding: "7px 11px",
    borderRadius: 9,
    marginTop: 14,
    marginBottom: 4
  },
  hppItemRow: {
    display: "flex",
    gap: 8,
    alignItems: "center",
    marginBottom: 9
  },
  unitBox: {
    background: "#FBF6E9",
    border: "1px solid #EDE0BE",
    borderRadius: 12,
    padding: "12px 12px 4px",
    marginTop: 10
  },
  unitBoxLabel: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 11.5,
    color: "#A6843D",
    fontWeight: 600,
    marginBottom: 9,
    lineHeight: 1.4
  },
  unitPriceHint: {
    fontSize: 12,
    color: "#7C9B6E",
    fontWeight: 700,
    marginTop: 8,
    marginBottom: 4
  },
  unitPill: {
    background: "#F6E8DD",
    color: "#A6692F",
    fontSize: 10,
    padding: "1px 6px",
    borderRadius: 8,
    fontWeight: 700
  },
  hppEmptyHint: {
    fontSize: 12.5,
    color: "#7C7568",
    background: "#FCFAF6",
    border: "1px dashed #DDD4C4",
    borderRadius: 12,
    padding: "14px 14px",
    lineHeight: 1.6
  },
  hppTableHead: {
    display: "flex",
    gap: 8,
    fontSize: 10.5,
    color: "#AFA999",
    fontWeight: 700,
    letterSpacing: "0.3px",
    textTransform: "uppercase",
    padding: "0 2px",
    marginBottom: 6
  },
  hppMaterialRow: {
    display: "flex",
    gap: 8,
    alignItems: "center",
    marginBottom: 8
  },
  hppSubtotalCell: {
    flex: 1,
    textAlign: "right",
    fontSize: 12.5,
    fontWeight: 700,
    color: "#2D4A3A"
  },
  hppBufferBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    background: "#EAF0E5",
    borderRadius: 12,
    padding: "12px 14px",
    marginTop: 14
  },
  hppBufferLabel: {
    fontSize: 12.5,
    fontWeight: 700,
    color: "#2D4A3A",
    display: "flex",
    flexDirection: "column",
    gap: 2
  },
  hppBufferSub: {
    fontSize: 10.5,
    fontWeight: 500,
    color: "#6E8A6E"
  },
  hppBufferInputWrap: {
    display: "flex",
    alignItems: "center",
    background: "#FFFFFF",
    borderRadius: 10,
    border: "1.5px solid #C9DAC0",
    padding: "0 10px",
    flexShrink: 0
  },
  hppBufferInput: {
    width: 44,
    border: "none",
    background: "transparent",
    outline: "none",
    padding: "9px 0",
    fontSize: 15,
    fontWeight: 700,
    color: "#2D4A3A",
    textAlign: "right"
  },
  hppBufferPercent: {
    color: "#6E8A6E",
    fontWeight: 700,
    fontSize: 13,
    marginLeft: 3
  },
  removeItemBtn: {
    background: "none",
    border: "none",
    color: "#C7BBA8",
    cursor: "pointer",
    flexShrink: 0
  },
  addItemBtn: {
    background: "none",
    border: "none",
    color: "#5C7A5C",
    fontWeight: 700,
    fontSize: 13,
    display: "flex",
    alignItems: "center",
    gap: 6,
    cursor: "pointer",
    padding: "4px 0"
  },
  hppResultCard: {
    background: "#2D4A3A",
    borderRadius: 16,
    padding: "18px 18px",
    marginTop: 16,
    color: "#FAF7F2"
  },
  hppResultRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 13.5,
    padding: "6px 0",
    opacity: 0.9
  },
  hppResultRowBig: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 18,
    fontWeight: 700,
    padding: "8px 0",
    fontFamily: "'Playfair Display', Georgia, serif"
  },
  hppDivider: {
    height: 1,
    background: "rgba(250,247,242,0.18)",
    margin: "6px 0"
  },
  filterRow: {
    display: "flex",
    gap: 8,
    marginBottom: 14
  },
  filterChip: {
    padding: "7px 14px",
    borderRadius: 18,
    border: "1.5px solid #EFE9DE",
    background: "#FFFFFF",
    color: "#9A9387",
    fontSize: 12.5,
    fontWeight: 600,
    cursor: "pointer"
  },
  filterChipActive: {
    background: "#2D4A3A",
    borderColor: "#2D4A3A",
    color: "#FAF7F2"
  },
  bottomNav: {
    position: "fixed",
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "100%",
    maxWidth: 480,
    background: "#FFFFFF",
    borderTop: "1px solid #EFE9DE",
    display: "flex",
    justifyContent: "space-around",
    padding: "9px 6px 14px",
    zIndex: 20
  },
  navBtn: {
    background: "none",
    border: "none",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
    fontSize: 10.5,
    cursor: "pointer",
    padding: "4px 6px"
  },
  navIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  toast: {
    position: "fixed",
    bottom: 90,
    left: "50%",
    transform: "translateX(-50%)",
    background: "#2B2620",
    color: "#FAF7F2",
    padding: "11px 16px",
    borderRadius: 11,
    fontSize: 12.5,
    display: "flex",
    alignItems: "center",
    gap: 8,
    borderLeft: "3px solid #5C7A5C",
    zIndex: 30,
    maxWidth: 380,
    boxShadow: "0 6px 18px rgba(0,0,0,0.18)"
  }
};
const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600;700&display=swap');
  * { box-sizing: border-box; }
  input::placeholder { color: #C7BBA8; }
  select { appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1L6 6L11 1' stroke='%239A9387' stroke-width='1.5' fill='none'/></svg>"); background-repeat: no-repeat; background-position: right 14px center; }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid #C9A66B; outline-offset: 1px; }
  @media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
`;

// ---------- Mount ----------
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App));
})();
