import { useState, useEffect } from "react";
import { invoicesApi, productsApi, customersApi, shiftsApi } from "../services/api.js";
import { Modal, Input, Btn, SearchBar, Badge, Table, formatCurrency, useToast, Toast, Card } from "../components/UI.jsx";

export default function Invoices() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [activeShift, setActiveShift] = useState(null);
  const [cart, setCart] = useState([]);
  const [searchProduct, setSearchProduct] = useState("");
  const [searchInvoice, setSearchInvoice] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [payMethod, setPayMethod] = useState("نقدي");
  const [discountPct, setDiscountPct] = useState(0);
  const [tab, setTab] = useState("pos"); // pos | history
  const [viewInvoice, setViewInvoice] = useState(null);
  const [shiftModal, setShiftModal] = useState(false);
  const [shiftForm, setShiftForm] = useState({ cashier: "أحمد محمد", openingBalance: "0" });
  const [toastMsg, showToast] = useToast();
  const TAX_RATE = 0.14;

  useEffect(() => {
    Promise.all([productsApi.getAll(), customersApi.getAll(), invoicesApi.getAll(), shiftsApi.getActive()])
      .then(([p, c, i, s]) => { setProducts(p.data); setCustomers(c.data); setInvoices(i.data); setActiveShift(s.data); });
  }, []);

  // Cart calculations
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discountAmt = subtotal * (discountPct / 100);
  const taxableAmount = subtotal - discountAmt;
  const taxAmt = taxableAmount * TAX_RATE;
  const total = taxableAmount + taxAmt;

  const addToCart = (p) => {
    if (p.stock <= 0) { showToast("❌ المخزون نفد!"); return; }
    setCart(prev => {
      const ex = prev.find(c => c.id === p.id);
      if (ex) return prev.map(c => c.id === p.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { id: p.id, name: p.name, price: p.salePrice, qty: 1, stock: p.stock, emoji: p.emoji }];
    });
  };

  const completeInvoice = async () => {
    if (!activeShift) { showToast("❌ افتح شفت أولاً!"); return; }
    if (cart.length === 0) { showToast("❌ أضف منتجات للسلة!"); return; }
    const customer = customers.find(c => c.id === Number(selectedCustomer));
    const payload = {
      customerId: selectedCustomer ? Number(selectedCustomer) : null,
      customerName: customer?.name || "عميل نقدي",
      subtotal, discount: discountAmt, tax: taxAmt, total,
      paymentMethod: payMethod,
      shiftId: activeShift?.id,
      notes: "",
      items: cart.map(i => ({ productId: i.id, productName: i.name, qty: i.qty, price: i.price, discount: 0 }))
    };
    try {
      const res = await invoicesApi.create(payload);
      const newInv = { id: res.data, date: new Date().toISOString(), customerName: payload.customerName, subtotal, discount: discountAmt, tax: taxAmt, total, paymentMethod: payMethod, status: "مكتملة", items: payload.items, createdAt: new Date().toISOString() };
      setInvoices(prev => [newInv, ...prev]);
      setProducts(prev => prev.map(p => { const ci = cart.find(c => c.id === p.id); return ci ? { ...p, stock: p.stock - ci.qty } : p; }));
      setCart([]); setDiscountPct(0); setSelectedCustomer("");
      showToast(`✅ تم إنشاء الفاتورة: ${res.data}`);
    } catch { showToast("❌ حدث خطأ في إنشاء الفاتورة"); }
  };

  const openShift = async () => {
    try {
      const res = await shiftsApi.open(shiftForm.cashier, Number(shiftForm.openingBalance));
      setActiveShift(res.data);
      setShiftModal(false);
      showToast("✅ تم فتح الشفت!");
    } catch (e) { showToast(`❌ ${e.response?.data?.message || "خطأ"}`); }
  };

  const filteredProducts = products.filter(p => !searchProduct || p.name.includes(searchProduct) || p.barcode?.includes(searchProduct));
  const filteredInvoices = invoices.filter(i => !searchInvoice || i.id.includes(searchInvoice) || i.customerName?.includes(searchInvoice));

  return (
    <div style={{ direction: "rtl" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {activeShift ? (
            <div style={{ background: "#dcfce7", color: "#16a34a", borderRadius: 12, padding: "8px 16px", fontSize: 13, fontWeight: 700 }}>
              ✅ شفت مفتوح - {activeShift.cashier}
            </div>
          ) : (
            <Btn onClick={() => setShiftModal(true)} color="#16a34a">⏰ فتح شفت</Btn>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["pos", "history"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ background: tab === t ? "#2563eb" : "#f1f5f9", color: tab === t ? "#fff" : "#64748b", border: "none", borderRadius: 10, padding: "8px 20px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              {t === "pos" ? "🛒 نقطة البيع" : "📋 سجل الفواتير"}
            </button>
          ))}
        </div>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: 24 }}>الفواتير</h1>
      </div>

      {tab === "pos" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20 }}>
          {/* Products Grid */}
          <div>
            <SearchBar value={searchProduct} onChange={setSearchProduct} placeholder="ابحث عن منتج أو باركود..." />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px,1fr))", gap: 12 }}>
              {filteredProducts.map(p => (
                <div key={p.id} onClick={() => addToCart(p)}
                  style={{ background: "#fff", borderRadius: 14, padding: "14px 12px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", cursor: p.stock > 0 ? "pointer" : "not-allowed", opacity: p.stock === 0 ? 0.5 : 1, textAlign: "center", border: "1.5px solid transparent", transition: "all 0.15s" }}
                  onMouseEnter={e => { if (p.stock > 0) e.currentTarget.style.borderColor = "#2563eb"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "transparent"; }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{p.emoji || "📦"}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, textAlign: "center" }}>{p.name}</div>
                  <div style={{ color: "#2563eb", fontWeight: 800 }}>{formatCurrency(p.salePrice)}</div>
                  <div style={{ fontSize: 11, color: p.stock < p.minStock ? "#ef4444" : "#94a3b8", marginTop: 4 }}>مخزون: {p.stock}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", height: "fit-content" }}>
            <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>🛒 السلة</h3>

            {/* Customer */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4, fontWeight: 600 }}>العميل</div>
              <select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}
                style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "8px 12px", fontSize: 13, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                <option value="">عميل نقدي</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {/* Items */}
            <div style={{ maxHeight: 280, overflowY: "auto", marginBottom: 14 }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px 0", color: "#94a3b8" }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🛒</div>
                  <div style={{ fontSize: 13 }}>اضغط على منتج لإضافته</div>
                </div>
              ) : cart.map(item => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <button onClick={() => setCart(prev => prev.filter(c => c.id !== item.id))} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 6, width: 24, height: 24, cursor: "pointer", fontSize: 11 }}>✕</button>
                    <div style={{ display: "flex", border: "1px solid #e2e8f0", borderRadius: 6, overflow: "hidden" }}>
                      <button onClick={() => setCart(prev => prev.map(c => c.id === item.id && c.qty > 1 ? { ...c, qty: c.qty - 1 } : c))} style={{ background: "#f8fafc", border: "none", width: 24, height: 24, cursor: "pointer", fontSize: 14 }}>-</button>
                      <span style={{ width: 28, textAlign: "center", lineHeight: "24px", fontSize: 13, fontWeight: 700 }}>{item.qty}</span>
                      <button onClick={() => setCart(prev => prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c))} style={{ background: "#f8fafc", border: "none", width: 24, height: 24, cursor: "pointer", fontSize: 14 }}>+</button>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{item.emoji} {item.name}</div>
                    <div style={{ fontSize: 11, color: "#2563eb" }}>{formatCurrency(item.price * item.qty)}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Discount */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4, fontWeight: 600 }}>خصم %</div>
              <input type="number" min="0" max="100" value={discountPct} onChange={e => setDiscountPct(Number(e.target.value))}
                style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "8px 12px", fontSize: 13, outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
            </div>

            {/* Payment */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 600 }}>طريقة الدفع</div>
              <div style={{ display: "flex", gap: 6 }}>
                {["نقدي", "بطاقة", "محفظة"].map(m => (
                  <button key={m} onClick={() => setPayMethod(m)}
                    style={{ flex: 1, background: payMethod === m ? "#2563eb" : "#f1f5f9", color: payMethod === m ? "#fff" : "#64748b", border: "none", borderRadius: 8, padding: "7px 0", cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "inherit" }}>{m}</button>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div style={{ background: "#f8fafc", borderRadius: 12, padding: "12px 16px", marginBottom: 14 }}>
              {[["المجموع الفرعي", formatCurrency(subtotal)], ["الخصم", `-${formatCurrency(discountAmt)}`], [`الضريبة (${(TAX_RATE * 100).toFixed(0)}%)`, formatCurrency(taxAmt)]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "3px 0" }}>
                  <span style={{ color: k.includes("خصم") ? "#ef4444" : "#64748b" }}>{v}</span>
                  <span style={{ color: "#64748b" }}>{k}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 18, color: "#2563eb", marginTop: 8, paddingTop: 8, borderTop: "1.5px solid #e2e8f0" }}>
                <span>{formatCurrency(total)}</span><span>الإجمالي</span>
              </div>
            </div>

            <Btn onClick={completeInvoice} color="#16a34a" disabled={cart.length === 0}>✅ إتمام البيع</Btn>
            {cart.length > 0 && <Btn onClick={() => setCart([])} outline color="#ef4444" style={{ marginTop: 8 }}>🗑️ مسح السلة</Btn>}
          </div>
        </div>
      )}

      {tab === "history" && (
        <div>
          <SearchBar value={searchInvoice} onChange={setSearchInvoice} placeholder="ابحث برقم الفاتورة أو العميل..." />
          <Table headers={["رقم الفاتورة", "التاريخ", "العميل", "الإجمالي", "طريقة الدفع", "الحالة", "عرض"]}>
            {filteredInvoices.map(inv => (
              <tr key={inv.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px 18px", color: "#2563eb", fontWeight: 700 }}>{inv.id}</td>
                <td style={{ padding: "12px 18px", color: "#64748b" }}>{inv.date?.split("T")[0]}</td>
                <td style={{ padding: "12px 18px", fontWeight: 600 }}>{inv.customerName}</td>
                <td style={{ padding: "12px 18px", fontWeight: 700 }}>{formatCurrency(inv.total)}</td>
                <td style={{ padding: "12px 18px" }}><Badge label={inv.paymentMethod} color="#7c3aed" /></td>
                <td style={{ padding: "12px 18px" }}><Badge label={inv.status} color={inv.status === "مكتملة" ? "#16a34a" : "#ef4444"} /></td>
                <td style={{ padding: "12px 18px" }}><Btn small color="#2563eb" onClick={() => setViewInvoice(inv)}>عرض</Btn></td>
              </tr>
            ))}
          </Table>
        </div>
      )}

      {/* Invoice Detail Modal */}
      {viewInvoice && (
        <Modal title={`فاتورة ${viewInvoice.id}`} onClose={() => setViewInvoice(null)} width={500}>
          <div style={{ background: "#f8fafc", borderRadius: 12, padding: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {[["العميل", viewInvoice.customerName], ["التاريخ", viewInvoice.date?.split("T")[0]], ["طريقة الدفع", viewInvoice.paymentMethod], ["الحالة", viewInvoice.status]].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{k}</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{v}</div>
                </div>
              ))}
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr style={{ background: "#e2e8f0" }}>{["المنتج", "الكمية", "السعر", "الإجمالي"].map(h => <th key={h} style={{ padding: "6px 10px", textAlign: "right", fontSize: 12 }}>{h}</th>)}</tr></thead>
              <tbody>
                {viewInvoice.items?.map((it, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "6px 10px", fontSize: 13 }}>{it.productName}</td>
                    <td style={{ padding: "6px 10px", textAlign: "center", fontSize: 13 }}>{it.qty}</td>
                    <td style={{ padding: "6px 10px", fontSize: 13 }}>{formatCurrency(it.price)}</td>
                    <td style={{ padding: "6px 10px", fontWeight: 700, fontSize: 13 }}>{formatCurrency(it.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 16, textAlign: "left", borderTop: "1.5px solid #e2e8f0", paddingTop: 12 }}>
              <div style={{ fontSize: 13, color: "#64748b" }}>الخصم: {formatCurrency(viewInvoice.discount)}</div>
              <div style={{ fontSize: 13, color: "#64748b" }}>الضريبة: {formatCurrency(viewInvoice.tax)}</div>
              <div style={{ fontWeight: 900, fontSize: 18, color: "#2563eb", marginTop: 4 }}>الإجمالي: {formatCurrency(viewInvoice.total)}</div>
            </div>
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
            <Btn small color="#64748b" outline onClick={() => setViewInvoice(null)}>إغلاق</Btn>
          </div>
        </Modal>
      )}

      {/* Open Shift Modal */}
      {shiftModal && (
        <Modal title="فتح شفت جديد" onClose={() => setShiftModal(false)} width={400}>
          <Input label="اسم الكاشير" value={shiftForm.cashier} onChange={e => setShiftForm(f => ({ ...f, cashier: e.target.value }))} />
          <Input label="الرصيد الافتتاحي" type="number" value={shiftForm.openingBalance} onChange={e => setShiftForm(f => ({ ...f, openingBalance: e.target.value }))} />
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => setShiftModal(false)} outline color="#64748b">إلغاء</Btn>
            <Btn onClick={openShift} color="#16a34a">✅ فتح الشفت</Btn>
          </div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}
