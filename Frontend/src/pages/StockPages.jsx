import { useState, useEffect } from "react";
import { productsApi } from "../services/api.js";
import { Btn, Table, PageHeader, EmptyState, useToast, Toast, formatCurrency, Card, SearchBar } from "../components/UI.jsx";

// ── STOCK COUNT (الجرد) ────────────────────────────────────────
export function StockCount() {
  const [products, setProducts] = useState([]);
  const [counted, setCounted] = useState({});
  const [search, setSearch] = useState("");
  const [barcodeSearch, setBarcodeSearch] = useState("");
  const [barcodeResult, setBarcodeResult] = useState(null);
  const [barcodeQty, setBarcodeQty] = useState("");
  const [tab, setTab] = useState("manual");
  const [loading, setLoading] = useState(true);
  const [toastMsg, showToast] = useToast();

  useEffect(() => {
    productsApi.getAll().then(r => {
      setProducts(r.data);
      const init = {};
      r.data.forEach(p => { init[p.id] = p.stock; });
      setCounted(init);
    }).finally(() => setLoading(false));
  }, []);

  const saveAll = async () => {
    try {
      await Promise.all(
        products.map(p => productsApi.updateStock(p.id, Number(counted[p.id] ?? p.stock)))
      );
      setProducts(prev => prev.map(p => ({ ...p, stock: Number(counted[p.id] ?? p.stock) })));
      showToast("✅ تم حفظ الجرد وتحديث المخزون!");
    } catch { showToast("❌ خطأ في الحفظ!"); }
  };

  const searchBarcode = () => {
    const found = products.find(p => p.barcode === barcodeSearch || p.name.includes(barcodeSearch));
    setBarcodeResult(found || null);
    if (!found) showToast("❌ المنتج غير موجود!");
    setBarcodeQty("");
  };

  const saveBarcodeQty = async () => {
    if (!barcodeResult || !barcodeQty) return;
    await productsApi.updateStock(barcodeResult.id, Number(barcodeQty));
    setProducts(prev => prev.map(p => p.id === barcodeResult.id ? { ...p, stock: Number(barcodeQty) } : p));
    setCounted(prev => ({ ...prev, [barcodeResult.id]: Number(barcodeQty) }));
    showToast(`✅ تم تحديث ${barcodeResult.name}: ${barcodeQty}`);
    setBarcodeSearch(""); setBarcodeResult(null); setBarcodeQty("");
  };

  const filtered = products.filter(p => !search || p.name.includes(search) || p.barcode?.includes(search));

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <Btn onClick={saveAll} color="#16a34a">💾 حفظ الجرد</Btn>
        <div>
          <h1 style={{ margin: 0, fontWeight: 900, fontSize: 26 }}>الجرد</h1>
          <p style={{ color: "#64748b", margin: "4px 0 0" }}>مراجعة وتحديث أرصدة المخزون</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 20, background: "#fff", borderRadius: 14, padding: 6, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", width: "fit-content" }}>
        {[{ id: "manual", label: "جرد يدوي", icon: "📋" }, { id: "barcode", label: "جرد بالباركود", icon: "📱" }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ background: tab === t.id ? "#2563eb" : "transparent", color: tab === t.id ? "#fff" : "#64748b", border: "none", borderRadius: 10, padding: "9px 18px", fontWeight: 700, cursor: "pointer", fontSize: 13, fontFamily: "inherit", display: "flex", gap: 8, alignItems: "center" }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "manual" && (
        <>
          <SearchBar value={search} onChange={setSearch} placeholder="ابحث بالاسم أو الباركود..." />
          <Table headers={["المنتج", "الفئة", "المخزون الحالي", "الكمية المحسوبة", "الفرق"]}>
            {filtered.map(p => {
              const c = Number(counted[p.id] ?? p.stock);
              const diff = c - p.stock;
              return (
                <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9", background: diff !== 0 ? (diff > 0 ? "#f0fdf4" : "#fff5f5") : "#fff" }}>
                  <td style={{ padding: "12px 18px", fontWeight: 700 }}>{p.emoji} {p.name}</td>
                  <td style={{ padding: "12px 18px", color: "#64748b", fontSize: 13 }}>{p.category}</td>
                  <td style={{ padding: "12px 18px", fontWeight: 700, color: "#64748b", textAlign: "center" }}>{p.stock}</td>
                  <td style={{ padding: "12px 18px" }}>
                    <input type="number" value={counted[p.id] ?? p.stock}
                      onChange={e => setCounted(prev => ({ ...prev, [p.id]: e.target.value }))}
                      style={{ width: 80, border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "6px 10px", fontSize: 14, textAlign: "center", outline: "none", fontFamily: "inherit" }} />
                  </td>
                  <td style={{ padding: "12px 18px", textAlign: "center" }}>
                    {diff !== 0 ? (
                      <span style={{ color: diff > 0 ? "#16a34a" : "#dc2626", fontWeight: 700, fontSize: 14 }}>
                        {diff > 0 ? "+" : ""}{diff}
                      </span>
                    ) : <span style={{ color: "#94a3b8" }}>—</span>}
                  </td>
                </tr>
              );
            })}
          </Table>
        </>
      )}

      {tab === "barcode" && (
        <Card>
          <h3 style={{ margin: "0 0 20px", fontWeight: 800 }}>📱 جرد بالباركود أو الاسم</h3>
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <Btn onClick={searchBarcode} color="#2563eb">🔍 بحث</Btn>
            <input value={barcodeSearch} onChange={e => setBarcodeSearch(e.target.value)}
              onKeyDown={e => e.key === "Enter" && searchBarcode()}
              placeholder="أدخل الباركود أو اسم المنتج..."
              style={{ flex: 1, border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 16px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }} />
          </div>
          {barcodeResult && (
            <div style={{ background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontWeight: 700, color: "#16a34a", fontSize: 18 }}>{barcodeResult.emoji} {barcodeResult.name}</span>
                <span style={{ color: "#64748b" }}>المخزون الحالي: <strong>{barcodeResult.stock}</strong></span>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <Btn onClick={saveBarcodeQty} color="#16a34a">✅ تحديث</Btn>
                <input type="number" value={barcodeQty} onChange={e => setBarcodeQty(e.target.value)}
                  placeholder="الكمية الجديدة"
                  style={{ flex: 1, border: "1.5px solid #bbf7d0", borderRadius: 10, padding: "10px 16px", fontSize: 14, outline: "none", fontFamily: "inherit" }} />
                <span style={{ alignSelf: "center", color: "#64748b" }}>الكمية المحسوبة</span>
              </div>
            </div>
          )}
        </Card>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── INVENTORY ──────────────────────────────────────────────────
export function Inventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    productsApi.getAll().then(r => setProducts(r.data)).finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const threshold = new Date(); threshold.setDate(threshold.getDate() + 30);

  const getStatus = (p) => {
    if (p.stock === 0) return "نفد";
    if (p.stock < p.minStock) return "منخفض";
    if (p.expiryDate && new Date(p.expiryDate) < threshold) return "قارب الانتهاء";
    return "طبيعي";
  };

  const statusStyle = { "نفد": ["#fee2e2", "#dc2626"], "منخفض": ["#fef3c7", "#d97706"], "قارب الانتهاء": ["#ffe4e6", "#be185d"], "طبيعي": ["#dcfce7", "#16a34a"] };

  const filtered = products.filter(p => {
    if (filter === "all") return true;
    return getStatus(p) === filter;
  });

  const totalValue = products.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
  const lowCount = products.filter(p => p.stock < p.minStock).length;
  const zeroCount = products.filter(p => p.stock === 0).length;
  const expiringCount = products.filter(p => p.expiryDate && new Date(p.expiryDate) < threshold).length;

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="إدارة المخزون" subtitle={`${products.length} صنف في المخزون`} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {[["قيمة المخزون الإجمالية", formatCurrency(totalValue), "#2563eb", "💰"], ["منتجات منخفضة", lowCount, "#f59e0b", "⚠️"], ["نفد المخزون", zeroCount, "#ef4444", "🚫"], ["قاربت الانتهاء", expiringCount, "#be185d", "📅"]].map(([t, v, c, i]) => (
          <div key={t} style={{ background: "#fff", borderRadius: 16, padding: "18px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 12, width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 900, fontSize: 20, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {[["all", "الكل"], ["طبيعي", "طبيعي ✅"], ["منخفض", "منخفض ⚠️"], ["نفد", "نفد 🚫"], ["قارب الانتهاء", "قارب الانتهاء 📅"]].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)}
            style={{ background: filter === v ? "#2563eb" : "#f1f5f9", color: filter === v ? "#fff" : "#64748b", border: "none", borderRadius: 10, padding: "7px 16px", fontWeight: 700, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>{l}</button>
        ))}
      </div>

      <Table headers={["المنتج", "الفئة", "المخزون", "الحد الأدنى", "سعر الشراء", "القيمة الإجمالية", "الانتهاء", "الحالة"]}>
        {filtered.map(p => {
          const status = getStatus(p);
          const [bg, color] = statusStyle[status] || ["#f1f5f9", "#64748b"];
          return (
            <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "12px 18px", fontWeight: 700 }}>{p.emoji} {p.name}</td>
              <td style={{ padding: "12px 18px", color: "#64748b", fontSize: 13 }}>{p.category}</td>
              <td style={{ padding: "12px 18px", fontWeight: 700, textAlign: "center", color: p.stock === 0 ? "#dc2626" : p.stock < p.minStock ? "#d97706" : "#16a34a" }}>{p.stock}</td>
              <td style={{ padding: "12px 18px", textAlign: "center", color: "#64748b" }}>{p.minStock}</td>
              <td style={{ padding: "12px 18px", color: "#64748b" }}>{formatCurrency(p.purchasePrice)}</td>
              <td style={{ padding: "12px 18px", fontWeight: 700 }}>{formatCurrency(p.stock * p.purchasePrice)}</td>
              <td style={{ padding: "12px 18px", fontSize: 12 }}>
                {p.expiryDate ? (
                  <span style={{ color: new Date(p.expiryDate) < threshold ? "#be185d" : "#64748b" }}>
                    {p.expiryDate.split("T")[0]}
                  </span>
                ) : "-"}
              </td>
              <td style={{ padding: "12px 18px" }}>
                <span style={{ background: bg, color, borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>{status}</span>
              </td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}
