import { useState, useEffect } from "react";
import { purchasesApi, suppliersApi } from "../services/api.js";
import { expensesApi } from "../services/api.js";
import { shiftsApi, invoicesApi } from "../services/api.js";
import { Modal, Input, Select, Btn, SearchBar, Table, Badge, PageHeader, EmptyState, useToast, Toast, formatCurrency, Card } from "../components/UI.jsx";

// ── PURCHASES ─────────────────────────────────────────────────
export function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [toastMsg, showToast] = useToast();
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0], supplierId: "", supplierName: "", invoiceNumber: "", paymentMethod: "نقدي", notes: "" });
  const [items, setItems] = useState([{ productName: "", category: "ألبان", barcode: "", qty: 1, unitsPerCarton: 1, purchasePrice: "", salePrice: "", minStock: 5, expiryDate: "", emoji: "📦" }]);

  const categories = ["ألبان", "مخبوزات", "مشروبات", "عناية شخصية", "منظفات", "معلبات", "أخرى"];

  useEffect(() => {
    Promise.all([purchasesApi.getAll(), suppliersApi.getAll()])
      .then(([p, s]) => { setPurchases(p.data); setSuppliers(s.data); });
  }, []);

  const addRow = () => setItems(prev => [...prev, { productName: "", category: "ألبان", barcode: "", qty: 1, unitsPerCarton: 1, purchasePrice: "", salePrice: "", minStock: 5, expiryDate: "", emoji: "📦" }]);
  const removeRow = (i) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const setRow = (i, k, v) => setItems(prev => prev.map((r, idx) => idx === i ? { ...r, [k]: v } : r));

  const save = async () => {
    const supplier = suppliers.find(s => s.id === Number(form.supplierId));
    const payload = { ...form, supplierId: form.supplierId ? Number(form.supplierId) : null, supplierName: supplier?.name || form.supplierName || "غير محدد", date: new Date(form.date), items: items.map(i => ({ ...i, qty: Number(i.qty), unitsPerCarton: Number(i.unitsPerCarton), purchasePrice: Number(i.purchasePrice), salePrice: Number(i.salePrice), minStock: Number(i.minStock), expiryDate: i.expiryDate || null })) };
    try {
      await purchasesApi.create(payload);
      const res = await purchasesApi.getAll();
      setPurchases(res.data);
      setShowForm(false);
      showToast("✅ تم حفظ فاتورة المشتريات!");
    } catch { showToast("❌ خطأ في الحفظ!"); }
  };

  const total = purchases.reduce((s, p) => s + p.total, 0);

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="المشتريات" subtitle="إدارة فواتير الموردين والمخزون" action={<Btn onClick={() => setShowForm(true)} color="#2563eb">+ فاتورة مشتريات</Btn>} />

      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        {[["إجمالي المشتريات", formatCurrency(total), "#2563eb", "🛒"], ["عدد الفواتير", purchases.length, "#7c3aed", "📄"], ["عدد الموردين", suppliers.length, "#16a34a", "🚚"]].map(([t, v, c, i]) => (
          <div key={t} style={{ flex: 1, background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 800, fontSize: 18, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      <Table headers={["رقم الفاتورة", "التاريخ", "المورد", "طريقة الدفع", "الإجمالي", "عرض"]}
        empty={purchases.length === 0 ? <EmptyState icon="🛒" title="لا توجد فواتير مشتريات" /> : null}>
        {purchases.map(p => (
          <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
            <td style={{ padding: "12px 18px", color: "#7c3aed", fontWeight: 700 }}>{p.id}</td>
            <td style={{ padding: "12px 18px", color: "#64748b" }}>{p.date?.split("T")[0]}</td>
            <td style={{ padding: "12px 18px", fontWeight: 600 }}>{p.supplierName}</td>
            <td style={{ padding: "12px 18px" }}><Badge label={p.paymentMethod} color="#2563eb" /></td>
            <td style={{ padding: "12px 18px", fontWeight: 700 }}>{formatCurrency(p.total)}</td>
            <td style={{ padding: "12px 18px" }}><Btn small color="#7c3aed" onClick={() => setViewItem(p)}>عرض</Btn></td>
          </tr>
        ))}
      </Table>

      {/* Add Purchase Modal */}
      {showForm && (
        <Modal title="فاتورة مشتريات جديدة" onClose={() => setShowForm(false)} width={800}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0 16px", marginBottom: 12 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>المورد</div>
              <select value={form.supplierId} onChange={e => setForm(f => ({ ...f, supplierId: e.target.value }))} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                <option value="">-- اختر مورد --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <Input label="تاريخ الفاتورة" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            <Input label="رقم فاتورة المورد" value={form.invoiceNumber} onChange={e => setForm(f => ({ ...f, invoiceNumber: e.target.value }))} placeholder="INV-001" />
          </div>

          <h4 style={{ margin: "0 0 12px", fontWeight: 800 }}>المنتجات</h4>
          {items.map((row, i) => (
            <div key={i} style={{ background: "#f8fafc", borderRadius: 12, padding: "12px 16px", marginBottom: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 40px", gap: 8, alignItems: "end" }}>
                <Input label="اسم المنتج" value={row.productName} onChange={e => setRow(i, "productName", e.target.value)} placeholder="اسم المنتج" />
                <Input label="الكمية" type="number" value={row.qty} onChange={e => setRow(i, "qty", e.target.value)} />
                <Input label="سعر الشراء" type="number" value={row.purchasePrice} onChange={e => setRow(i, "purchasePrice", e.target.value)} />
                <Input label="سعر البيع" type="number" value={row.salePrice} onChange={e => setRow(i, "salePrice", e.target.value)} />
                <Input label="تاريخ الانتهاء" type="date" value={row.expiryDate} onChange={e => setRow(i, "expiryDate", e.target.value)} />
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>الفئة</div>
                  <select value={row.category} onChange={e => setRow(i, "category", e.target.value)} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 6px", fontSize: 13, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                    {categories.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <button onClick={() => removeRow(i)} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", marginBottom: 16 }}>✕</button>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#2563eb", textAlign: "left" }}>
                الإجمالي: {formatCurrency(Number(row.purchasePrice) * Number(row.qty))}
              </div>
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontWeight: 900, fontSize: 16, color: "#2563eb" }}>إجمالي الفاتورة: {formatCurrency(items.reduce((s, r) => s + Number(r.purchasePrice) * Number(r.qty), 0))}</div>
            <Btn small outline color="#2563eb" onClick={addRow}>+ إضافة منتج</Btn>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => setShowForm(false)} outline color="#64748b">إلغاء</Btn>
            <Btn onClick={save} color="#2563eb">💾 حفظ الفاتورة</Btn>
          </div>
        </Modal>
      )}

      {/* View Purchase Modal */}
      {viewItem && (
        <Modal title={`فاتورة ${viewItem.id}`} onClose={() => setViewItem(null)} width={600}>
          <div style={{ background: "#f8fafc", borderRadius: 12, padding: 16, marginBottom: 16 }}>
            {[["المورد", viewItem.supplierName], ["التاريخ", viewItem.date?.split("T")[0]], ["طريقة الدفع", viewItem.paymentMethod], ["الإجمالي", formatCurrency(viewItem.total)]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #f1f5f9", fontSize: 14 }}>
                <span style={{ fontWeight: 700 }}>{v}</span><span style={{ color: "#64748b" }}>{k}</span>
              </div>
            ))}
          </div>
          <Table headers={["المنتج", "الكمية", "سعر الشراء", "الإجمالي"]}>
            {viewItem.items?.map((it, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "8px 14px" }}>{it.emoji} {it.productName}</td>
                <td style={{ padding: "8px 14px", textAlign: "center" }}>{it.qty}</td>
                <td style={{ padding: "8px 14px" }}>{formatCurrency(it.purchasePrice)}</td>
                <td style={{ padding: "8px 14px", fontWeight: 700 }}>{formatCurrency(it.totalCost)}</td>
              </tr>
            ))}
          </Table>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── EXPENSES ──────────────────────────────────────────────────
export function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [modal, setModal] = useState(false);
  const [toastMsg, showToast] = useToast();
  const [form, setForm] = useState({ category: "إيجار", description: "", amount: "", date: new Date().toISOString().split("T")[0], paymentMethod: "نقدي", notes: "" });
  const categories = [{ label: "🏠 إيجار", value: "إيجار" }, { label: "💡 كهرباء", value: "كهرباء" }, { label: "💧 مياه", value: "مياه" }, { label: "🚗 مواصلات", value: "مواصلات" }, { label: "📦 تغليف", value: "تغليف" }, { label: "🔧 صيانة", value: "صيانة" }, { label: "👤 رواتب", value: "رواتب" }, { label: "📢 إعلانات", value: "إعلانات" }, { label: "أخرى", value: "أخرى" }];

  useEffect(() => { expensesApi.getAll().then(r => setExpenses(r.data)); }, []);
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!form.description || !form.amount) return;
    try {
      await expensesApi.create({ ...form, amount: Number(form.amount), date: new Date(form.date) });
      const res = await expensesApi.getAll();
      setExpenses(res.data);
      showToast("✅ تم إضافة المصروف!"); setModal(false);
    } catch { showToast("❌ خطأ!"); }
  };

  const del = async (id) => {
    await expensesApi.delete(id);
    setExpenses(prev => prev.filter(x => x.id !== id));
    showToast("تم الحذف");
  };

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = categories.reduce((acc, c) => { acc[c.value] = expenses.filter(e => e.category === c.value).reduce((s, e) => s + e.amount, 0); return acc; }, {});

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="المصروفات" subtitle="إدارة مصروفات المحل" action={<Btn onClick={() => setModal(true)} color="#2563eb">+ إضافة مصروف</Btn>} />

      <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 160, background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ background: "#ef444418", borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>💸</div>
          <div style={{ textAlign: "right" }}><div style={{ fontSize: 12, color: "#64748b" }}>إجمالي المصروفات</div><div style={{ fontWeight: 800, fontSize: 18, color: "#ef4444" }}>{formatCurrency(total)}</div></div>
        </div>
        {Object.entries(byCategory).filter(([, v]) => v > 0).slice(0, 4).map(([cat, amt]) => (
          <div key={cat} style={{ flex: 1, minWidth: 140, background: "#fff", borderRadius: 14, padding: "14px 16px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{cat}</div>
            <div style={{ fontWeight: 700, color: "#ef4444" }}>{formatCurrency(amt)}</div>
          </div>
        ))}
      </div>

      <Table headers={["الفئة", "الوصف", "المبلغ", "التاريخ", "طريقة الدفع", "حذف"]}
        empty={expenses.length === 0 ? <EmptyState icon="💸" title="لا توجد مصروفات" /> : null}>
        {expenses.map(e => (
          <tr key={e.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
            <td style={{ padding: "12px 18px" }}><Badge label={e.category} color="#ef4444" /></td>
            <td style={{ padding: "12px 18px", fontWeight: 600 }}>{e.description}</td>
            <td style={{ padding: "12px 18px", fontWeight: 700, color: "#ef4444" }}>{formatCurrency(e.amount)}</td>
            <td style={{ padding: "12px 18px", color: "#64748b" }}>{e.date?.split("T")[0]}</td>
            <td style={{ padding: "12px 18px" }}><Badge label={e.paymentMethod} color="#7c3aed" /></td>
            <td style={{ padding: "12px 18px" }}><button onClick={() => del(e.id)} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 8, width: 30, height: 30, cursor: "pointer" }}>🗑️</button></td>
          </tr>
        ))}
      </Table>

      {modal && (
        <Modal title="إضافة مصروف جديد" onClose={() => setModal(false)} width={480}>
          <Select label="الفئة" value={form.category} onChange={f("category")} options={categories} />
          <Input label="الوصف *" value={form.description} onChange={f("description")} placeholder="وصف المصروف" />
          <Input label="المبلغ *" type="number" value={form.amount} onChange={f("amount")} placeholder="0.00" />
          <Input label="التاريخ" type="date" value={form.date} onChange={f("date")} />
          <Select label="طريقة الدفع" value={form.paymentMethod} onChange={f("paymentMethod")} options={["نقدي", "بطاقة", "تحويل"]} />
          <div style={{ display: "flex", gap: 10 }}><Btn onClick={() => setModal(false)} outline color="#64748b">إلغاء</Btn><Btn onClick={save} color="#2563eb">💾 حفظ</Btn></div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── SHIFTS LOG ────────────────────────────────────────────────
export function ShiftsLog() {
  const [shifts, setShifts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedShift, setSelectedShift] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([shiftsApi.getAll(), invoicesApi.getAll()])
      .then(([s, i]) => { setShifts(s.data); setInvoices(i.data); })
      .finally(() => setLoading(false));
  }, []);

  const shiftInvoices = selectedShift ? invoices.filter(inv => {
    const t = new Date(inv.createdAt);
    return t >= new Date(selectedShift.startTime) && (!selectedShift.endTime || t <= new Date(selectedShift.endTime));
  }) : [];

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <h1 style={{ fontWeight: 900, fontSize: 26, marginBottom: 24 }}>سجل الشفتات</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>📋 قائمة الشفتات</h3>
          {shifts.length === 0 ? <EmptyState icon="⏰" title="لا توجد شفتات" sub="افتح شفتاً من صفحة الفواتير" /> :
            shifts.map(s => (
              <div key={s.id} onClick={() => setSelectedShift(s)} style={{ background: selectedShift?.id === s.id ? "#eff6ff" : "#f8fafc", border: `1.5px solid ${selectedShift?.id === s.id ? "#2563eb" : "transparent"}`, borderRadius: 12, padding: "14px 18px", marginBottom: 10, cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ background: s.status === "مفتوح" ? "#dcfce7" : "#f1f5f9", color: s.status === "مفتوح" ? "#16a34a" : "#64748b", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>{s.status}</span>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700 }}>👤 {s.cashier}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{new Date(s.startTime).toLocaleString("ar-EG")}</div>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 13 }}>
                  <span style={{ fontWeight: 700, color: "#2563eb" }}>{formatCurrency(s.totalSales)}</span>
                  <span style={{ color: "#64748b" }}>{s.invoiceCount} فاتورة</span>
                </div>
              </div>
            ))
          }
        </Card>

        <Card>
          {selectedShift ? (
            <>
              <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>📊 تفاصيل الشفت</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {[["الكاشير", selectedShift.cashier], ["الرصيد الافتتاحي", formatCurrency(selectedShift.openingBalance)], ["إجمالي المبيعات", formatCurrency(selectedShift.totalSales)], ["عدد الفواتير", selectedShift.invoiceCount]].map(([k, v]) => (
                  <div key={k} style={{ background: "#f8fafc", borderRadius: 10, padding: "10px 14px", textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{k}</div>
                    <div style={{ fontWeight: 700 }}>{v}</div>
                  </div>
                ))}
              </div>
              <h4 style={{ margin: "0 0 10px", fontWeight: 700 }}>الفواتير ({shiftInvoices.length})</h4>
              {shiftInvoices.map(inv => (
                <div key={inv.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #f1f5f9", fontSize: 13 }}>
                  <span style={{ fontWeight: 700, color: "#2563eb" }}>{formatCurrency(inv.total)}</span>
                  <span style={{ color: "#64748b" }}>{inv.customerName} | {inv.id}</span>
                </div>
              ))}
              {shiftInvoices.length === 0 && <div style={{ textAlign: "center", color: "#94a3b8", padding: "16px 0", fontSize: 13 }}>لا توجد فواتير في هذا الشفت</div>}
            </>
          ) : <EmptyState icon="📊" title="اختر شفتاً للعرض" />}
        </Card>
      </div>
    </div>
  );
}
