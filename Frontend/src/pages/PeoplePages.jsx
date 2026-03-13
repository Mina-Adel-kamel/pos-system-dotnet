import { useState, useEffect } from "react";
import { customersApi } from "../services/api.js";
import { Avatar, Modal, Input, Btn, SearchBar, Table, Badge, PageHeader, EmptyState, useToast, Toast, formatCurrency, Card } from "../components/UI.jsx";

// ── CUSTOMERS ─────────────────────────────────────────────────
export function Customers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [toastMsg, showToast] = useToast();

  useEffect(() => { customersApi.getAll().then(r => setItems(r.data)).finally(() => setLoading(false)); }, []);
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!form.name) return;
    try {
      if (editItem) {
        await customersApi.update(editItem.id, form);
        setItems(prev => prev.map(x => x.id === editItem.id ? { ...x, ...form } : x));
        showToast("✅ تم التعديل!");
      } else {
        const res = await customersApi.create(form);
        setItems(prev => [{ ...form, id: res.data, totalSales: 0, invoiceCount: 0, loyaltyPoints: 0, createdAt: new Date().toISOString() }, ...prev]);
        showToast("✅ تم الإضافة!");
      }
      setModal(false);
    } catch { showToast("❌ خطأ!"); }
  };

  const del = async (id) => {
    if (!window.confirm("حذف العميل؟")) return;
    await customersApi.delete(id);
    setItems(prev => prev.filter(x => x.id !== id));
    showToast("تم الحذف");
  };

  const filtered = items.filter(c => !search || c.name.includes(search) || c.phone?.includes(search));
  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="إدارة العملاء" subtitle={`${items.length} عميل مسجل`}
        action={<Btn onClick={() => { setForm({ name: "", phone: "", email: "", address: "" }); setEditItem(null); setModal(true); }} color="#2563eb">+ إضافة عميل</Btn>} />

      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        {[["إجمالي العملاء", items.length, "#2563eb", "👥"], ["إجمالي المبيعات", formatCurrency(items.reduce((s, c) => s + c.totalSales, 0)), "#16a34a", "💰"], ["إجمالي الفواتير", items.reduce((s, c) => s + c.invoiceCount, 0), "#7c3aed", "🧾"]].map(([t, v, c, i]) => (
          <div key={t} style={{ flex: 1, background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 10, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{i}</div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "#64748b" }}>{t}</div>
              <div style={{ fontWeight: 800, fontSize: 18, color: c }}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="ابحث بالاسم أو الهاتف..." />
      <Table headers={["العميل", "الهاتف", "الإيميل", "إجمالي المشتريات", "الفواتير", "نقاط الولاء", "إجراء"]}
        empty={filtered.length === 0 ? <EmptyState icon="👥" title="لا يوجد عملاء" /> : null}>
        {filtered.map(c => (
          <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
            <td style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                <div><div style={{ fontWeight: 700 }}>{c.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>{c.address}</div></div>
                <Avatar name={c.name} size={36} />
              </div>
            </td>
            <td style={{ padding: "14px 18px", color: "#64748b" }}>{c.phone}</td>
            <td style={{ padding: "14px 18px", color: "#64748b", direction: "ltr" }}>{c.email}</td>
            <td style={{ padding: "14px 18px", fontWeight: 700, color: "#2563eb" }}>{formatCurrency(c.totalSales)}</td>
            <td style={{ padding: "14px 18px", textAlign: "center" }}>{c.invoiceCount}</td>
            <td style={{ padding: "14px 18px" }}><Badge label={`${c.loyaltyPoints} ⭐`} color="#7c3aed" /></td>
            <td style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => { setForm({ name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "" }); setEditItem(c); setModal(true); }} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>✏️</button>
                <button onClick={() => del(c.id)} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>🗑️</button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {modal && (
        <Modal title={editItem ? "تعديل عميل" : "إضافة عميل جديد"} onClose={() => setModal(false)} width={460}>
          <Input label="الاسم *" value={form.name} onChange={f("name")} />
          <Input label="الهاتف" value={form.phone} onChange={f("phone")} placeholder="01XXXXXXXXX" />
          <Input label="البريد الإلكتروني" type="email" value={form.email} onChange={f("email")} />
          <Input label="العنوان" value={form.address} onChange={f("address")} />
          <div style={{ display: "flex", gap: 10 }}><Btn onClick={() => setModal(false)} outline color="#64748b">إلغاء</Btn><Btn onClick={save} color="#2563eb">💾 حفظ</Btn></div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── SUPPLIERS ─────────────────────────────────────────────────
import { suppliersApi } from "../services/api.js";

export function Suppliers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [toastMsg, showToast] = useToast();

  useEffect(() => { suppliersApi.getAll().then(r => setItems(r.data)).finally(() => setLoading(false)); }, []);
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!form.name) return;
    try {
      if (editItem) {
        await suppliersApi.update(editItem.id, form);
        setItems(prev => prev.map(x => x.id === editItem.id ? { ...x, ...form } : x));
      } else {
        const res = await suppliersApi.create(form);
        setItems(prev => [{ ...form, id: res.data, totalPurchases: 0, outstanding: 0, createdAt: new Date().toISOString() }, ...prev]);
      }
      showToast("✅ تم الحفظ!"); setModal(false);
    } catch { showToast("❌ خطأ!"); }
  };

  const del = async (id) => {
    if (!window.confirm("حذف المورد؟")) return;
    await suppliersApi.delete(id);
    setItems(prev => prev.filter(x => x.id !== id));
  };

  const filtered = items.filter(s => !search || s.name.includes(search));
  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="إدارة الموردين" subtitle={`${items.length} مورد`}
        action={<Btn onClick={() => { setForm({ name: "", phone: "", email: "", address: "" }); setEditItem(null); setModal(true); }} color="#2563eb">+ إضافة مورد</Btn>} />
      <SearchBar value={search} onChange={setSearch} placeholder="ابحث باسم المورد..." />
      <Table headers={["المورد", "الهاتف", "الإيميل", "إجمالي المشتريات", "المستحق", "إجراء"]}
        empty={filtered.length === 0 ? <EmptyState icon="🚚" title="لا يوجد موردون" /> : null}>
        {filtered.map(s => (
          <tr key={s.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
            <td style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                <div><div style={{ fontWeight: 700 }}>{s.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>{s.address}</div></div>
                <Avatar name={s.name} size={36} />
              </div>
            </td>
            <td style={{ padding: "14px 18px", color: "#64748b" }}>{s.phone}</td>
            <td style={{ padding: "14px 18px", color: "#64748b", direction: "ltr" }}>{s.email}</td>
            <td style={{ padding: "14px 18px", fontWeight: 700, color: "#2563eb" }}>{formatCurrency(s.totalPurchases)}</td>
            <td style={{ padding: "14px 18px" }}><span style={{ color: s.outstanding > 0 ? "#ef4444" : "#16a34a", fontWeight: 700 }}>{formatCurrency(s.outstanding)}</span></td>
            <td style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => { setForm({ name: s.name, phone: s.phone || "", email: s.email || "", address: s.address || "" }); setEditItem(s); setModal(true); }} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>✏️</button>
                <button onClick={() => del(s.id)} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>🗑️</button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {modal && (
        <Modal title={editItem ? "تعديل مورد" : "إضافة مورد جديد"} onClose={() => setModal(false)} width={460}>
          <Input label="الاسم *" value={form.name} onChange={f("name")} />
          <Input label="الهاتف" value={form.phone} onChange={f("phone")} />
          <Input label="البريد الإلكتروني" type="email" value={form.email} onChange={f("email")} />
          <Input label="العنوان" value={form.address} onChange={f("address")} />
          <div style={{ display: "flex", gap: 10 }}><Btn onClick={() => setModal(false)} outline color="#64748b">إلغاء</Btn><Btn onClick={save} color="#2563eb">💾 حفظ</Btn></div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── USERS ─────────────────────────────────────────────────────
import { usersApi } from "../services/api.js";

export function Users() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "كاشير", status: "نشط" });
  const [toastMsg, showToast] = useToast();

  useEffect(() => { usersApi.getAll().then(r => setItems(r.data)).finally(() => setLoading(false)); }, []);
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!form.name || !form.email) return;
    if (!editItem && !form.password) { showToast("❌ كلمة المرور مطلوبة!"); return; }
    try {
      if (editItem) {
        await usersApi.update(editItem.id, form);
        setItems(prev => prev.map(x => x.id === editItem.id ? { ...x, ...form } : x));
        showToast("✅ تم التعديل!");
      } else {
        const res = await usersApi.create(form);
        setItems(prev => [{ ...form, id: res.data, createdAt: new Date().toISOString() }, ...prev]);
        showToast("✅ تم الإضافة!");
      }
      setModal(false);
    } catch (e) { showToast(e.response?.data?.message || "❌ خطأ!"); }
  };

  const roleColor = { "مدير": ["#faf5ff", "#7c3aed"], "كاشير": ["#eff6ff", "#2563eb"], "مساعد": ["#f0fdf4", "#16a34a"] };
  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="إدارة المستخدمين" subtitle={`${items.length} مستخدم مسجل`}
        action={<Btn onClick={() => { setForm({ name: "", email: "", phone: "", password: "", role: "كاشير", status: "نشط" }); setEditItem(null); setModal(true); }} color="#2563eb">+ إضافة مستخدم</Btn>} />

      <Table headers={["المستخدم", "البريد الإلكتروني", "الهاتف", "الدور", "الحالة", "إجراء"]}>
        {items.map(u => {
          const [bg, color] = roleColor[u.role] || ["#f1f5f9", "#64748b"];
          return (
            <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "14px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                  <div><div style={{ fontWeight: 700 }}>{u.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>#{u.id}</div></div>
                  <Avatar name={u.name} size={36} />
                </div>
              </td>
              <td style={{ padding: "14px 18px", direction: "ltr", textAlign: "right", color: "#64748b" }}>{u.email}</td>
              <td style={{ padding: "14px 18px", color: "#64748b" }}>{u.phone || "-"}</td>
              <td style={{ padding: "14px 18px" }}><span style={{ background: bg, color, borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700 }}>{u.role}</span></td>
              <td style={{ padding: "14px 18px" }}><Badge label={u.status} color={u.status === "نشط" ? "#16a34a" : "#ef4444"} /></td>
              <td style={{ padding: "14px 18px" }}>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => { setForm({ name: u.name, email: u.email, phone: u.phone || "", password: "", role: u.role, status: u.status }); setEditItem(u); setModal(true); }} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>✏️</button>
                  <button onClick={async () => { if (!window.confirm("حذف المستخدم؟")) return; await usersApi.delete(u.id); setItems(prev => prev.filter(x => x.id !== u.id)); showToast("تم الحذف"); }} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>🗑️</button>
                </div>
              </td>
            </tr>
          );
        })}
      </Table>

      {modal && (
        <Modal title={editItem ? "تعديل مستخدم" : "إضافة مستخدم جديد"} onClose={() => setModal(false)} width={500}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="الاسم *" value={form.name} onChange={f("name")} />
            <Input label="الهاتف" value={form.phone} onChange={f("phone")} />
            <Input label="البريد الإلكتروني *" type="email" value={form.email} onChange={f("email")} />
            <Input label={editItem ? "كلمة مرور جديدة (اختياري)" : "كلمة المرور *"} type="password" value={form.password} onChange={f("password")} />
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>الدور</div>
              <select value={form.role} onChange={f("role")} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                {["مدير", "كاشير", "مساعد"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>الحالة</div>
              <select value={form.status} onChange={f("status")} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                {["نشط", "معلق"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}><Btn onClick={() => setModal(false)} outline color="#64748b">إلغاء</Btn><Btn onClick={save} color="#2563eb">💾 حفظ</Btn></div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}
