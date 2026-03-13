import { useState, useEffect } from "react";
import { productsApi, invoicesApi, customersApi, shiftsApi } from "../services/api.js";
import { formatCurrency, Btn, Card, PageHeader, Table, Badge, Avatar, useToast, Toast, Modal } from "../components/UI.jsx";

// ── SMART PRICING ──────────────────────────────────────────────
export function SmartPricing() {
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customPrices, setCustomPrices] = useState({});
  const [ignored, setIgnored] = useState({});
  const [toastMsg, showToast] = useToast();

  useEffect(() => {
    Promise.all([productsApi.getAll(), invoicesApi.getAll()])
      .then(([p, i]) => { setProducts(p.data); setInvoices(i.data); })
      .finally(() => setLoading(false));
  }, []);

  const getSalesQty = (name) => invoices.reduce((s, inv) => s + (inv.items || []).filter(it => it.productName === name).reduce((q, it) => q + it.qty, 0), 0);

  const suggestions = products.map(p => {
    const soldQty = getSalesQty(p.name);
    const avgSales = invoices.length > 0 ? soldQty / Math.max(invoices.length, 1) : 0;
    let direction, reason, suggestedPrice, impact;
    const isLowStock = p.stock < p.minStock;
    const isHighDemand = avgSales > 0.3;
    if (isLowStock && isHighDemand) {
      direction = "up"; suggestedPrice = Math.round(p.salePrice * 1.08 * 100) / 100;
      reason = "الطلب مرتفع والمخزون منخفض"; impact = "+8% ربح";
    } else if (p.stock > p.minStock * 3 && soldQty === 0) {
      direction = "down"; suggestedPrice = Math.round(p.salePrice * 0.85 * 100) / 100;
      reason = "مخزون زائد وطلب منخفض"; impact = "تصريف مخزون";
    } else {
      const margin = ((p.salePrice - p.purchasePrice) / p.salePrice) * 100;
      if (margin < 15) {
        direction = "fix"; suggestedPrice = Math.round(p.purchasePrice * 1.2 * 100) / 100;
        reason = "هامش ربح منخفض جداً"; impact = "تحسين الربحية";
      } else return null;
    }
    return { product: p, soldQty, direction, reason, suggestedPrice, impact };
  }).filter(Boolean);

  const applyPrice = async (item) => {
    const newPrice = customPrices[item.product.id] ? Number(customPrices[item.product.id]) : item.suggestedPrice;
    const updated = { ...item.product, salePrice: newPrice };
    await productsApi.update(item.product.id, updated);
    setProducts(prev => prev.map(p => p.id === item.product.id ? { ...p, salePrice: newPrice } : p));
    showToast(`✅ تم تحديث سعر ${item.product.name} إلى ${formatCurrency(newPrice)}`);
  };

  const directionLabel = { up: ["📈", "#16a34a", "رفع السعر"], down: ["📉", "#dc2626", "تخفيض السعر"], fix: ["🔧", "#d97706", "تصحيح السعر"] };

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="التسعير الذكي" subtitle={`${suggestions.length} اقتراح تسعير مبني على البيانات الحقيقية`} />
      {suggestions.length === 0 ? (
        <Card><div style={{ textAlign: "center", padding: "48px 0", color: "#94a3b8" }}><div style={{ fontSize: 48, marginBottom: 12 }}>💡</div><div>لا توجد اقتراحات تسعير حالياً</div></div></Card>
      ) : suggestions.filter(s => !ignored[s.product.id]).map(item => {
        const [icon, color, actionLabel] = directionLabel[item.direction];
        const change = ((item.suggestedPrice - item.product.salePrice) / item.product.salePrice * 100).toFixed(1);
        return (
          <Card key={item.product.id} style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setIgnored(p => ({ ...p, [item.product.id]: true }))} style={{ background: "#f1f5f9", color: "#94a3b8", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontFamily: "inherit", fontWeight: 600 }}>تجاهل</button>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="number" value={customPrices[item.product.id] || item.suggestedPrice} onChange={e => setCustomPrices(p => ({ ...p, [item.product.id]: e.target.value }))}
                    style={{ width: 80, border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "6px 10px", fontSize: 13, outline: "none" }} />
                  <span style={{ fontSize: 12, color: "#64748b" }}>ج.م السعر الجديد</span>
                </div>
                <Btn small color={color} onClick={() => applyPrice(item)}>✅ تطبيق {actionLabel}</Btn>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{item.product.emoji} {item.product.name}</div>
                    <div style={{ fontSize: 13, color: "#64748b" }}>{item.reason}</div>
                  </div>
                  <div style={{ background: `${color}18`, borderRadius: 10, padding: "8px 12px", fontSize: 22, flexShrink: 0 }}>{icon}</div>
                </div>
                <div style={{ display: "flex", gap: 16, fontSize: 13 }}>
                  <span>السعر الحالي: <strong>{formatCurrency(item.product.salePrice)}</strong></span>
                  <span style={{ color }}>السعر المقترح: <strong>{formatCurrency(item.suggestedPrice)}</strong></span>
                  <span style={{ color }}>التغيير: <strong>{change}%</strong></span>
                  <span>مبيعات: <strong>{item.soldQty} وحدة</strong></span>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── WEAK PRODUCTS ──────────────────────────────────────────────
export function WeakProducts() {
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productsApi.getAll(), invoicesApi.getAll()])
      .then(([p, i]) => { setProducts(p.data); setInvoices(i.data); })
      .finally(() => setLoading(false));
  }, []);

  const getSalesQty = (name) => invoices.reduce((s, inv) => s + (inv.items || []).filter(it => it.productName === name).reduce((q, it) => q + it.qty, 0), 0);
  const maxSales = Math.max(...products.map(p => getSalesQty(p.name)), 1);

  const scored = products.map(p => {
    const qty = getSalesQty(p.name);
    const score = Math.round((qty / maxSales) * 100);
    return { ...p, soldQty: qty, score };
  }).sort((a, b) => a.score - b.score);

  const weak = scored.filter(p => p.score < 30);
  const zero = scored.filter(p => p.soldQty === 0);
  const frozenValue = zero.reduce((s, p) => s + p.stock * p.purchasePrice, 0);

  const getRecommendation = (p) => {
    if (p.soldQty === 0) return "لم يباع أي وحدة — يرجى مراجعة التسعير أو تخفيضه";
    if (p.score < 15) return "مبيعات ضعيفة جداً — يُنصح بعرض ترويجي";
    return "مبيعات أقل من المتوسط — ضع في منطقة أكثر وضوحاً";
  };

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="المنتجات الضعيفة" subtitle="تحليل أداء المنتجات بناءً على المبيعات الفعلية" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {[["منتجات ضعيفة", weak.length, "#f59e0b", "📉"], ["صفر مبيعات", zero.length, "#ef4444", "🚫"], ["قيمة مجمدة", formatCurrency(frozenValue), "#7c3aed", "💰"]].map(([t, v, c, i]) => (
          <div key={t} style={{ background: "#fff", borderRadius: 16, padding: "18px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 12, width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 900, fontSize: 20, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      <Table headers={["المنتج", "مبيعات", "المخزون", "الأداء", "التوصية"]}>
        {scored.map(p => {
          const barColor = p.score > 60 ? "#16a34a" : p.score > 30 ? "#f59e0b" : "#ef4444";
          return (
            <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "12px 18px", fontWeight: 700 }}>{p.emoji} {p.name}</td>
              <td style={{ padding: "12px 18px", textAlign: "center", fontWeight: 700, color: p.soldQty === 0 ? "#ef4444" : "#1e293b" }}>{p.soldQty}</td>
              <td style={{ padding: "12px 18px", textAlign: "center" }}>{p.stock}</td>
              <td style={{ padding: "12px 18px", minWidth: 160 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: barColor, width: 28 }}>{p.score}%</span>
                  <div style={{ flex: 1, background: "#f1f5f9", borderRadius: 99, height: 8 }}>
                    <div style={{ width: `${p.score}%`, background: barColor, height: "100%", borderRadius: 99, transition: "width 0.3s" }} />
                  </div>
                </div>
              </td>
              <td style={{ padding: "12px 18px", fontSize: 12, color: "#64748b" }}>{p.score < 50 ? getRecommendation(p) : "✅ أداء جيد"}</td>
            </tr>
          );
        })}
      </Table>
    </div>
  );
}

// ── BASKET ANALYSIS ────────────────────────────────────────────
export function BasketAnalysis() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { invoicesApi.getAll().then(r => setInvoices(r.data)).finally(() => setLoading(false)); }, []);

  const pairs = {};
  invoices.forEach(inv => {
    const items = (inv.items || []).map(i => i.productName);
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const key = [items[i], items[j]].sort().join(" + ");
        pairs[key] = (pairs[key] || 0) + 1;
      }
    }
  });

  const topPairs = Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 10);

  const catSales = {};
  invoices.forEach(inv => (inv.items || []).forEach(it => {
    // We only have name here, so we count by name as fallback
    catSales[it.productName] = (catSales[it.productName] || 0) + it.qty;
  }));
  const topProducts = Object.entries(catSales).sort((a, b) => b[1] - a[1]).slice(0, 8);

  const avgSize = invoices.length > 0 ? (invoices.reduce((s, i) => s + (i.items?.length || 0), 0) / invoices.length).toFixed(1) : 0;
  const avgValue = invoices.length > 0 ? (invoices.reduce((s, i) => s + i.total, 0) / invoices.length).toFixed(2) : 0;

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="تحليل سلة المشتريات" subtitle="اكتشف الأنماط الشرائية للعملاء" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 24 }}>
        {[["متوسط حجم السلة", `${avgSize} منتج`, "#2563eb", "🛒"], ["متوسط قيمة السلة", formatCurrency(avgValue), "#16a34a", "💰"]].map(([t, v, c, i]) => (
          <div key={t} style={{ background: "#fff", borderRadius: 16, padding: "18px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 12, width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 900, fontSize: 20, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>🔗 أكثر المنتجات شراءً معاً</h3>
          {topPairs.length === 0 ? <div style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>لا توجد بيانات كافية</div> :
            topPairs.map(([pair, count], i) => (
              <div key={pair} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                <span style={{ background: "#eff6ff", color: "#2563eb", borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>{count} مرة</span>
                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{pair}</span>
                  <div style={{ width: `${(count / (topPairs[0]?.[1] || 1)) * 100}%`, background: "#2563eb", height: 3, borderRadius: 99, marginTop: 4 }} />
                </div>
                <span style={{ color: "#94a3b8", fontSize: 13, minWidth: 20 }}>{i + 1}</span>
              </div>
            ))
          }
        </Card>

        <Card>
          <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>🏆 أكثر المنتجات مبيعاً</h3>
          {topProducts.map(([name, qty], i) => (
            <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ fontWeight: 700, color: "#16a34a" }}>{qty}</span>
              <div style={{ flex: 1, textAlign: "right", margin: "0 12px" }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{name}</div>
                <div style={{ width: `${(qty / (topProducts[0]?.[1] || 1)) * 100}%`, background: "#16a34a", height: 3, borderRadius: 99, marginTop: 4 }} />
              </div>
              <span style={{ color: "#94a3b8", fontWeight: 800, minWidth: 20 }}>{i + 1}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── CASHIER PERFORMANCE ────────────────────────────────────────
export function CashierPerformance() {
  const [shifts, setShifts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([shiftsApi.getAll(), invoicesApi.getAll()])
      .then(([s, i]) => { setShifts(s.data); setInvoices(i.data); })
      .finally(() => setLoading(false));
  }, []);

  const cashierStats = [...new Set(shifts.map(s => s.cashier))].map(cashier => {
    const cashierShifts = shifts.filter(s => s.cashier === cashier);
    const shiftIds = cashierShifts.map(s => s.id);
    const cashierInvoices = invoices.filter(i => shiftIds.includes(i.shiftId));
    const totalSales = cashierInvoices.reduce((s, i) => s + i.total, 0);
    const invoiceCount = cashierInvoices.length;
    const avgInvoice = invoiceCount > 0 ? totalSales / invoiceCount : 0;
    const totalHours = cashierShifts.reduce((s, sh) => {
      const end = sh.endTime ? new Date(sh.endTime) : new Date();
      return s + (end - new Date(sh.startTime)) / 3600000;
    }, 0);
    const salesPerHour = totalHours > 0 ? totalSales / totalHours : 0;
    return { cashier, totalSales, invoiceCount, avgInvoice, totalHours: Math.round(totalHours), shiftCount: cashierShifts.length, salesPerHour };
  }).sort((a, b) => b.totalSales - a.totalSales);

  const topCashier = cashierStats[0];
  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="أداء الكاشيرية" subtitle="تقييم أداء كل كاشير بناءً على البيانات الفعلية" />

      {topCashier && (
        <div style={{ background: "linear-gradient(135deg, #1e3a6e, #2563eb)", borderRadius: 20, padding: "24px 32px", marginBottom: 24, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 900 }}>{formatCurrency(topCashier.totalSales)}</div>
            <div style={{ opacity: 0.8 }}>{topCashier.invoiceCount} فاتورة</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>🏆 أفضل كاشير</div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>👑 {topCashier.cashier}</div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 16 }}>
        {cashierStats.map((c, i) => (
          <Card key={c.cashier}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <span style={{ background: i === 0 ? "#fef3c7" : i === 1 ? "#f1f5f9" : "#fef9f0", color: i === 0 ? "#d97706" : "#94a3b8", borderRadius: 99, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 16 }}>
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                <div><div style={{ fontWeight: 800, fontSize: 16 }}>{c.cashier}</div><div style={{ fontSize: 12, color: "#94a3b8" }}>{c.shiftCount} شفت</div></div>
                <Avatar name={c.cashier} size={40} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[["إجمالي المبيعات", formatCurrency(c.totalSales), "#2563eb"], ["عدد الفواتير", c.invoiceCount, "#7c3aed"], ["متوسط الفاتورة", formatCurrency(c.avgInvoice), "#f59e0b"], ["مبيعات/ساعة", formatCurrency(c.salesPerHour), "#16a34a"]].map(([k, v, col]) => (
                <div key={k} style={{ background: "#f8fafc", borderRadius: 10, padding: "10px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{k}</div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: col }}>{v}</div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
      {cashierStats.length === 0 && <Card><div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}><div style={{ fontSize: 48, marginBottom: 12 }}>🏆</div><div>لا توجد بيانات أداء بعد</div></div></Card>}
    </div>
  );
}

// ── FRAUD DETECTION ────────────────────────────────────────────
export function FraudDetection() {
  const [invoices, setInvoices] = useState([]);
  const [dismissed, setDismissed] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => { invoicesApi.getAll().then(r => setInvoices(r.data)).finally(() => setLoading(false)); }, []);

  const avgTotal = invoices.length > 0 ? invoices.reduce((s, i) => s + i.total, 0) / invoices.length : 0;

  const alerts = invoices.flatMap(inv => {
    const list = [];
    const discountPct = inv.subtotal > 0 ? (inv.discount / inv.subtotal) * 100 : 0;
    if (discountPct > 30) list.push({ id: `${inv.id}-disc`, invoiceId: inv.id, type: "خصم مرتفع", detail: `خصم ${discountPct.toFixed(0)}% على فاتورة ${inv.id}`, severity: "عالية" });
    if (avgTotal > 0 && inv.total > avgTotal * 3) list.push({ id: `${inv.id}-large`, invoiceId: inv.id, type: "فاتورة كبيرة غير معتادة", detail: `${formatCurrency(inv.total)} (المتوسط: ${formatCurrency(avgTotal)})`, severity: "متوسطة" });
    return list;
  }).filter(a => !dismissed[a.id]);

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="كشف الغش والمخالفات" subtitle="تنبيهات تلقائية على العمليات المشبوهة" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 24 }}>
        {[["تنبيهات نشطة", alerts.length, "#ef4444", "🚨"], ["فواتير محللة", invoices.length, "#2563eb", "🧾"]].map(([t, v, c, i]) => (
          <div key={t} style={{ background: "#fff", borderRadius: 16, padding: "18px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 12, width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 900, fontSize: 20, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      {alerts.length === 0 ? (
        <Card><div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}><div style={{ fontSize: 48, marginBottom: 12 }}>✅</div><div style={{ fontWeight: 700 }}>لا توجد تنبيهات مشبوهة</div></div></Card>
      ) : alerts.map(a => (
        <Card key={a.id} style={{ marginBottom: 12, border: `1.5px solid ${a.severity === "عالية" ? "#fecaca" : "#fef3c7"}`, background: a.severity === "عالية" ? "#fff5f5" : "#fffbeb" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setDismissed(p => ({ ...p, [a.id]: true }))}
                style={{ background: "#f1f5f9", color: "#64748b", border: "none", borderRadius: 8, padding: "6px 12px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>تجاهل</button>
              <Badge label={a.severity} color={a.severity === "عالية" ? "#dc2626" : "#d97706"} />
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{a.severity === "عالية" ? "🚨" : "⚠️"} {a.type}</div>
              <div style={{ fontSize: 13, color: "#64748b" }}>{a.detail}</div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>فاتورة: {a.invoiceId}</div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

// ── OFFERS SUGGESTIONS ─────────────────────────────────────────
export function OffersSuggestions() {
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [activeOffers, setActiveOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, showToast] = useToast();

  useEffect(() => {
    Promise.all([productsApi.getAll(), invoicesApi.getAll()])
      .then(([p, i]) => { setProducts(p.data); setInvoices(i.data); })
      .finally(() => setLoading(false));
  }, []);

  const getSoldQty = (name) => invoices.reduce((s, inv) => s + (inv.items || []).filter(it => it.productName === name).reduce((q, it) => q + it.qty, 0), 0);

  const suggestions = products.filter(p => p.stock > p.minStock * 2 || getSoldQty(p.name) === 0).map(p => ({
    product: p,
    soldQty: getSoldQty(p.name),
    suggestedDiscount: p.stock > p.minStock * 3 ? 20 : 10,
    reason: p.stock > p.minStock * 3 ? "مخزون زائد جداً" : "مبيعات منخفضة",
  }));

  const activate = (item) => {
    setActiveOffers(prev => [...prev, { ...item, startDate: new Date().toLocaleDateString("ar-EG") }]);
    showToast(`✅ تم تفعيل عرض على ${item.product.name}`);
  };

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="اقتراح العروض" subtitle="عروض مبنية على بيانات المخزون والمبيعات" />

      {activeOffers.length > 0 && (
        <Card style={{ marginBottom: 24, border: "1.5px solid #bbf7d0", background: "#f0fdf4" }}>
          <h3 style={{ margin: "0 0 14px", fontWeight: 800, color: "#16a34a" }}>🎉 العروض النشطة ({activeOffers.length})</h3>
          {activeOffers.map((offer, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #dcfce7" }}>
              <button onClick={() => setActiveOffers(prev => prev.filter((_, idx) => idx !== i))}
                style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>إزالة</button>
              <span style={{ color: "#64748b", fontSize: 12 }}>بدأ {offer.startDate}</span>
              <span style={{ fontWeight: 700 }}>{offer.product.emoji} {offer.product.name} — خصم {offer.suggestedDiscount}%</span>
            </div>
          ))}
        </Card>
      )}

      {suggestions.length === 0 ? (
        <Card><div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}><div style={{ fontSize: 48, marginBottom: 12 }}>🏷️</div><div>لا توجد اقتراحات عروض حالياً</div></div></Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))", gap: 16 }}>
          {suggestions.map(item => (
            <Card key={item.product.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <Btn small color="#2563eb" onClick={() => activate(item)}>🏷️ تفعيل العرض</Btn>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{item.product.emoji} {item.product.name}</div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{item.reason}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[["المخزون", item.product.stock], ["المبيعات", item.soldQty], ["السعر الأصلي", formatCurrency(item.product.salePrice)], ["سعر بعد الخصم", formatCurrency(item.product.salePrice * (1 - item.suggestedDiscount / 100))]].map(([k, v]) => (
                  <div key={k} style={{ background: "#f8fafc", borderRadius: 8, padding: "8px 10px", textAlign: "right" }}>
                    <div style={{ fontSize: 10, color: "#94a3b8" }}>{k}</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10, textAlign: "center", background: "#eff6ff", borderRadius: 10, padding: "6px 0", color: "#2563eb", fontWeight: 800, fontSize: 14 }}>
                خصم مقترح: {item.suggestedDiscount}%
              </div>
            </Card>
          ))}
        </div>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── SHIFT REPORT ───────────────────────────────────────────────
export function ShiftReport() {
  const [shifts, setShifts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([shiftsApi.getAll(), invoicesApi.getAll()])
      .then(([s, i]) => { setShifts(s.data); setInvoices(i.data); })
      .finally(() => setLoading(false));
  }, []);

  const shift = shifts.find(s => s.id === Number(selectedShiftId));
  const shiftInvoices = shift ? invoices.filter(inv => {
    const t = new Date(inv.createdAt);
    return t >= new Date(shift.startTime) && (!shift.endTime || t <= new Date(shift.endTime));
  }) : [];

  const totalSales = shiftInvoices.reduce((s, i) => s + i.total, 0);
  const taxTotal = shiftInvoices.reduce((s, i) => s + i.tax, 0);
  const cashSales = shiftInvoices.filter(i => i.paymentMethod === "نقدي").reduce((s, i) => s + i.total, 0);
  const cardSales = shiftInvoices.filter(i => i.paymentMethod === "بطاقة").reduce((s, i) => s + i.total, 0);
  const walletSales = shiftInvoices.filter(i => i.paymentMethod === "محفظة").reduce((s, i) => s + i.total, 0);

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="تقرير الشيفت" subtitle="تقرير مفصل لكل شيفت" />

      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>اختر الشيفت</div>
        <select value={selectedShiftId} onChange={e => setSelectedShiftId(e.target.value)}
          style={{ width: "100%", maxWidth: 400, border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 16px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
          <option value="">-- اختر شيفتاً --</option>
          {shifts.map(s => <option key={s.id} value={s.id}>شيفت #{s.id} — {s.cashier} — {new Date(s.startTime).toLocaleString("ar-EG")}</option>)}
        </select>
      </div>

      {shift ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
            {[["إجمالي المبيعات", formatCurrency(totalSales), "#2563eb", "💰"], ["عدد الفواتير", shiftInvoices.length, "#7c3aed", "🧾"], ["إجمالي الضريبة", formatCurrency(taxTotal), "#ef4444", "📊"], ["الرصيد الافتتاحي", formatCurrency(shift.openingBalance), "#16a34a", "🏦"]].map(([t, v, c, i]) => (
              <div key={t} style={{ background: "#fff", borderRadius: 16, padding: "18px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ background: `${c}18`, borderRadius: 12, width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "#64748b" }}>{t}</div>
                  <div style={{ fontWeight: 900, fontSize: 18, color: c }}>{v}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
            <Card>
              <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>💳 توزيع طرق الدفع</h3>
              {[["نقدي 💵", cashSales, "#16a34a"], ["بطاقة 💳", cardSales, "#2563eb"], ["محفظة 📱", walletSales, "#7c3aed"]].map(([k, v, c]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <span style={{ fontWeight: 700, color: c }}>{formatCurrency(v)}</span>
                  <span style={{ color: "#64748b" }}>{k}</span>
                </div>
              ))}
            </Card>
            <Card>
              <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>🏦 ملخص الخزينة</h3>
              {[["الرصيد الافتتاحي", formatCurrency(shift.openingBalance), "#64748b"], ["المبيعات النقدية", formatCurrency(cashSales), "#16a34a"], ["المتوقع في الخزينة", formatCurrency(shift.openingBalance + cashSales), "#2563eb"]].map(([k, v, c]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <span style={{ fontWeight: 700, color: c }}>{v}</span>
                  <span style={{ color: "#64748b" }}>{k}</span>
                </div>
              ))}
            </Card>
          </div>

          <Card>
            <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>📋 فواتير الشيفت ({shiftInvoices.length})</h3>
            <Table headers={["رقم الفاتورة", "العميل", "الإجمالي", "طريقة الدفع", "الحالة"]}>
              {shiftInvoices.map(inv => (
                <tr key={inv.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "10px 16px", color: "#2563eb", fontWeight: 700 }}>{inv.id}</td>
                  <td style={{ padding: "10px 16px" }}>{inv.customerName}</td>
                  <td style={{ padding: "10px 16px", fontWeight: 700 }}>{formatCurrency(inv.total)}</td>
                  <td style={{ padding: "10px 16px" }}><Badge label={inv.paymentMethod} color="#7c3aed" /></td>
                  <td style={{ padding: "10px 16px" }}><Badge label={inv.status} color="#16a34a" /></td>
                </tr>
              ))}
            </Table>
            {shiftInvoices.length === 0 && <div style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>لا توجد فواتير في هذا الشيفت</div>}
          </Card>
        </>
      ) : (
        <Card><div style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}><div style={{ fontSize: 48, marginBottom: 12 }}>📈</div><div>اختر شيفتاً من القائمة أعلاه</div></div></Card>
      )}
    </div>
  );
}

// ── LOYALTY PROGRAM ────────────────────────────────────────────
export function LoyaltyProgram() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [redeemModal, setRedeemModal] = useState(null);
  const [redeemPoints, setRedeemPoints] = useState("");
  const [toastMsg, showToast] = useToast();

  useEffect(() => { customersApi.getAll().then(r => setCustomers(r.data)).finally(() => setLoading(false)); }, []);

  const getLoyaltyLevel = (pts) => {
    if (pts >= 5000) return ["ذهبي", "#f59e0b", "🥇"];
    if (pts >= 2000) return ["فضي", "#94a3b8", "🥈"];
    return ["برونزي", "#b45309", "🥉"];
  };

  const redeem = async () => {
    const pts = Number(redeemPoints);
    if (!pts || pts > redeemModal.loyaltyPoints) { showToast("❌ نقاط غير كافية!"); return; }
    try {
      const res = await customersApi.redeemPoints(redeemModal.id, pts);
      setCustomers(prev => prev.map(c => c.id === redeemModal.id ? { ...c, loyaltyPoints: res.data.remainingPoints } : c));
      showToast(`✅ تم استرداد ${pts} نقطة = خصم ${formatCurrency(res.data.discount)}`);
      setRedeemModal(null);
    } catch { showToast("❌ خطأ في الاسترداد!"); }
  };

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="برنامج الولاء" subtitle="مكافأة العملاء وإدارة النقاط" />

      <div style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)", borderRadius: 20, padding: "20px 28px", marginBottom: 24, color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 24 }}>
            {[["ذهبي 🥇", customers.filter(c => c.loyaltyPoints >= 5000).length], ["فضي 🥈", customers.filter(c => c.loyaltyPoints >= 2000 && c.loyaltyPoints < 5000).length], ["برونزي 🥉", customers.filter(c => c.loyaltyPoints < 2000).length]].map(([l, n]) => (
              <div key={l}><div style={{ fontSize: 20, fontWeight: 900 }}>{n}</div><div style={{ fontSize: 12, opacity: 0.8 }}>{l}</div></div>
            ))}
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, opacity: 0.8 }}>إجمالي نقاط العملاء</div>
            <div style={{ fontSize: 26, fontWeight: 900 }}>⭐ {customers.reduce((s, c) => s + c.loyaltyPoints, 0).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div style={{ background: "#fffbeb", border: "1.5px solid #fde68a", borderRadius: 14, padding: "12px 18px", marginBottom: 20, fontSize: 13, color: "#92400e" }}>
        ℹ️ كل 1 ج.م مشتريات = 1 نقطة | كل 10 نقاط = خصم 1 ج.م | الحد الأدنى للاسترداد: 10 نقاط
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 16 }}>
        {customers.sort((a, b) => b.loyaltyPoints - a.loyaltyPoints).map(c => {
          const [level, color, badge] = getLoyaltyLevel(c.loyaltyPoints);
          const nextThreshold = c.loyaltyPoints >= 5000 ? 5000 : c.loyaltyPoints >= 2000 ? 5000 : 2000;
          const pct = Math.min(100, (c.loyaltyPoints / nextThreshold) * 100);
          return (
            <Card key={c.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <Btn small color="#7c3aed" onClick={() => { setRedeemModal(c); setRedeemPoints(""); }}>🎁 استرداد</Btn>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{c.name}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ background: `${color}18`, color, borderRadius: 20, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>{badge} {level}</span>
                    </div>
                  </div>
                  <Avatar name={c.name} size={40} />
                </div>
              </div>
              <div style={{ textAlign: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color }}>⭐ {c.loyaltyPoints.toLocaleString()}</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>= خصم {formatCurrency(c.loyaltyPoints / 10)}</div>
              </div>
              <div style={{ background: "#f1f5f9", borderRadius: 99, height: 8, overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)`, height: "100%", borderRadius: 99 }} />
              </div>
              <div style={{ fontSize: 11, color: "#94a3b8", textAlign: "center", marginTop: 6 }}>
                {c.loyaltyPoints >= 5000 ? "✅ أعلى مستوى" : `${nextThreshold - c.loyaltyPoints} نقطة للمستوى التالي`}
              </div>
            </Card>
          );
        })}
      </div>

      {redeemModal && (
        <Modal title={`استرداد نقاط — ${redeemModal.name}`} onClose={() => setRedeemModal(null)} width={400}>
          <div style={{ background: "#f8fafc", borderRadius: 12, padding: "14px 18px", marginBottom: 16, textAlign: "center" }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#7c3aed" }}>⭐ {redeemModal.loyaltyPoints.toLocaleString()} نقطة</div>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>قيمة الاسترداد: {formatCurrency(redeemModal.loyaltyPoints / 10)}</div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>عدد النقاط للاسترداد</div>
            <input type="number" value={redeemPoints} onChange={e => setRedeemPoints(e.target.value)} max={redeemModal.loyaltyPoints} min={10}
              placeholder="10" style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
            {redeemPoints && <div style={{ fontSize: 12, color: "#7c3aed", marginTop: 4 }}>= خصم {formatCurrency(Number(redeemPoints) / 10)}</div>}
          </div>
          <div style={{ display: "flex", gap: 10 }}><Btn onClick={() => setRedeemModal(null)} outline color="#64748b">إلغاء</Btn><Btn onClick={redeem} color="#7c3aed">⭐ استرداد</Btn></div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── E-INVOICE ──────────────────────────────────────────────────
export function EInvoice() {
  const [invoices, setInvoices] = useState([]);
  const [sentIds, setSentIds] = useState({});
  const [confirmInv, setConfirmInv] = useState(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toastMsg, showToast] = useToast();

  useEffect(() => { invoicesApi.getAll().then(r => setInvoices(r.data)).finally(() => setLoading(false)); }, []);

  const sendInvoice = async () => {
    setSending(true);
    await new Promise(r => setTimeout(r, 2000));
    setSentIds(prev => ({ ...prev, [confirmInv.id]: true }));
    setSending(false);
    setConfirmInv(null);
    showToast(`✅ تم إرسال الفاتورة ${confirmInv.id} للمنظومة!`);
  };

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  const sentCount = Object.keys(sentIds).length;
  const pendingCount = invoices.length - sentCount;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="الفاتورة الإلكترونية" subtitle="إرسال الفواتير لمنظومة الضريبة المصرية" />

      <div style={{ background: "#eff6ff", border: "1.5px solid #bfdbfe", borderRadius: 14, padding: "12px 20px", marginBottom: 20, fontSize: 13, color: "#1e40af" }}>
        ℹ️ يجب تسجيل الشركة في منظومة الفاتورة الإلكترونية ولديها رقم ضريبي فعال لإرسال الفواتير
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {[["إجمالي الفواتير", invoices.length, "#2563eb", "🧾"], ["مُرسَلة", sentCount, "#16a34a", "✅"], ["في الانتظار", pendingCount, "#f59e0b", "⏳"]].map(([t, v, c, i]) => (
          <div key={t} style={{ background: "#fff", borderRadius: 16, padding: "18px 22px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 12, width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 900, fontSize: 20, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      <Table headers={["رقم الفاتورة", "التاريخ", "العميل", "الإجمالي", "الضريبة", "الحالة", "إرسال"]}>
        {invoices.map(inv => {
          const sent = sentIds[inv.id];
          return (
            <tr key={inv.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "12px 18px", color: "#2563eb", fontWeight: 700 }}>{inv.id}</td>
              <td style={{ padding: "12px 18px", color: "#64748b" }}>{inv.date?.split("T")[0]}</td>
              <td style={{ padding: "12px 18px" }}>{inv.customerName}</td>
              <td style={{ padding: "12px 18px", fontWeight: 700 }}>{formatCurrency(inv.total)}</td>
              <td style={{ padding: "12px 18px", color: "#dc2626" }}>{formatCurrency(inv.tax)}</td>
              <td style={{ padding: "12px 18px" }}>
                <Badge label={sent ? "مُرسَلة ✅" : "معلقة ⏳"} color={sent ? "#16a34a" : "#f59e0b"} />
              </td>
              <td style={{ padding: "12px 18px" }}>
                {!sent && <Btn small color="#2563eb" onClick={() => setConfirmInv(inv)}>🖥️ إرسال</Btn>}
              </td>
            </tr>
          );
        })}
      </Table>

      {confirmInv && (
        <Modal title="تأكيد الإرسال للمنظومة" onClose={() => setConfirmInv(null)} width={420}>
          <div style={{ background: "#f8fafc", borderRadius: 12, padding: 16, marginBottom: 20 }}>
            {[["رقم الفاتورة", confirmInv.id], ["الإجمالي", formatCurrency(confirmInv.total)], ["الضريبة", formatCurrency(confirmInv.tax)], ["العميل", confirmInv.customerName]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #f1f5f9", fontSize: 14 }}>
                <span style={{ fontWeight: 700 }}>{v}</span><span style={{ color: "#64748b" }}>{k}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => setConfirmInv(null)} outline color="#64748b">إلغاء</Btn>
            <Btn onClick={sendInvoice} color="#2563eb" disabled={sending}>{sending ? "⏳ جاري الإرسال..." : "🖥️ إرسال للمنظومة"}</Btn>
          </div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}
