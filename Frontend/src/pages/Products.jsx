import { useState, useEffect } from "react";
import { productsApi, suppliersApi } from "../services/api.js";
import { Avatar, Modal, Input, Select, Btn, SearchBar, Table, Badge, PageHeader, EmptyState, useToast, Toast, formatCurrency } from "../components/UI.jsx";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toastMsg, showToast] = useToast();
  const emptyForm = { name: "", barcode: "", category: "ألبان", purchasePrice: "", salePrice: "", stock: "", minStock: "5", supplierId: "", expiryDate: "", emoji: "📦", unitsPerCarton: "1" };
  const [form, setForm] = useState(emptyForm);

  const categories = ["ألبان", "مخبوزات", "مشروبات", "عناية شخصية", "منظفات", "معلبات", "مجمدات", "خضروات", "فاكهة", "أخرى"];

  useEffect(() => {
    Promise.all([productsApi.getAll(), suppliersApi.getAll()])
      .then(([p, s]) => { setProducts(p.data); setSuppliers(s.data); })
      .finally(() => setLoading(false));
  }, []);

  const f = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  const openAdd = () => { setForm(emptyForm); setEditItem(null); setModal(true); };
  const openEdit = (p) => {
    setForm({ ...p, purchasePrice: p.purchasePrice, salePrice: p.salePrice, stock: p.stock, minStock: p.minStock, supplierId: p.supplierId || "", expiryDate: p.expiryDate ? p.expiryDate.split("T")[0] : "", unitsPerCarton: p.unitsPerCarton });
    setEditItem(p);
    setModal(true);
  };

  const save = async () => {
    if (!form.name) return;
    const payload = { ...form, purchasePrice: Number(form.purchasePrice), salePrice: Number(form.salePrice), stock: Number(form.stock), minStock: Number(form.minStock), supplierId: form.supplierId ? Number(form.supplierId) : null, unitsPerCarton: Number(form.unitsPerCarton) || 1, expiryDate: form.expiryDate || null };
    try {
      if (editItem) {
        await productsApi.update(editItem.id, payload);
        setProducts(prev => prev.map(p => p.id === editItem.id ? { ...p, ...payload } : p));
        showToast("✅ تم تعديل المنتج!");
      } else {
        const res = await productsApi.create(payload);
        const newId = res.data;
        setProducts(prev => [{ ...payload, id: newId, createdAt: new Date().toISOString() }, ...prev]);
        showToast("✅ تم إضافة المنتج!");
      }
      setModal(false);
    } catch { showToast("❌ حدث خطأ!"); }
  };

  const del = async (id, name) => {
    if (!window.confirm(`هل تريد حذف "${name}"؟`)) return;
    await productsApi.delete(id);
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast("تم الحذف");
  };

  const filtered = products.filter(p => !search || p.name.includes(search) || p.barcode?.includes(search) || p.category?.includes(search));

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="إدارة المنتجات" subtitle={`${products.length} منتج مسجل`} action={<Btn onClick={openAdd} color="#2563eb">+ إضافة منتج</Btn>} />
      <SearchBar value={search} onChange={setSearch} placeholder="ابحث بالاسم أو الباركود أو الفئة..." />

      <Table headers={["المنتج", "الفئة", "سعر الشراء", "سعر البيع", "المخزون", "الحد الأدنى", "الانتهاء", "إجراء"]}
        empty={filtered.length === 0 ? <EmptyState icon="📦" title="لا توجد منتجات" /> : null}>
        {filtered.map(p => {
          const isLow = p.stock < p.minStock;
          const expiryDate = p.expiryDate ? new Date(p.expiryDate) : null;
          const isExpiring = expiryDate && (expiryDate - new Date()) / 86400000 < 30;
          return (
            <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9", background: isLow ? "#fff5f5" : "#fff" }}>
              <td style={{ padding: "14px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{p.emoji} {p.name}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", direction: "ltr" }}>{p.barcode}</div>
                  </div>
                  <Avatar name={p.name} size={36} />
                </div>
              </td>
              <td style={{ padding: "14px 18px" }}><Badge label={p.category} color="#2563eb" /></td>
              <td style={{ padding: "14px 18px", color: "#64748b" }}>{formatCurrency(p.purchasePrice)}</td>
              <td style={{ padding: "14px 18px", fontWeight: 700, color: "#2563eb" }}>{formatCurrency(p.salePrice)}</td>
              <td style={{ padding: "14px 18px" }}>
                <span style={{ fontWeight: 700, color: isLow ? "#dc2626" : "#16a34a" }}>{p.stock}</span>
                {isLow && <span style={{ fontSize: 10, color: "#dc2626", marginRight: 4 }}>⚠️ منخفض</span>}
              </td>
              <td style={{ padding: "14px 18px", color: "#64748b" }}>{p.minStock}</td>
              <td style={{ padding: "14px 18px" }}>
                {p.expiryDate ? (
                  <span style={{ color: isExpiring ? "#dc2626" : "#16a34a", fontSize: 12, fontWeight: 600 }}>
                    {isExpiring ? "⚠️ " : ""}{p.expiryDate?.split("T")[0]}
                  </span>
                ) : "-"}
              </td>
              <td style={{ padding: "14px 18px" }}>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => openEdit(p)} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>✏️</button>
                  <button onClick={() => del(p.id, p.name)} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>🗑️</button>
                </div>
              </td>
            </tr>
          );
        })}
      </Table>

      {modal && (
        <Modal title={editItem ? "تعديل منتج" : "إضافة منتج جديد"} onClose={() => setModal(false)} width={600}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="اسم المنتج *" value={form.name} onChange={f("name")} placeholder="اسم المنتج" />
            <Input label="الباركود" value={form.barcode} onChange={f("barcode")} placeholder="6221234567890" />
            <Select label="الفئة" value={form.category} onChange={f("category")} options={categories} />
            <Input label="الإيموجي" value={form.emoji} onChange={f("emoji")} placeholder="📦" />
            <Input label="سعر الشراء" type="number" value={form.purchasePrice} onChange={f("purchasePrice")} placeholder="0.00" />
            <Input label="سعر البيع" type="number" value={form.salePrice} onChange={f("salePrice")} placeholder="0.00" />
            <Input label="الكمية في المخزون" type="number" value={form.stock} onChange={f("stock")} placeholder="0" />
            <Input label="الحد الأدنى للمخزون" type="number" value={form.minStock} onChange={f("minStock")} placeholder="5" />
            <Input label="تاريخ الانتهاء" type="date" value={form.expiryDate} onChange={f("expiryDate")} />
            <Input label="وحدات في الكرتونة" type="number" value={form.unitsPerCarton} onChange={f("unitsPerCarton")} placeholder="1" />
            <div style={{ gridColumn: "1/3", marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>المورد</div>
              <select value={form.supplierId} onChange={f("supplierId")} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                <option value="">-- بدون مورد --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <Btn onClick={() => setModal(false)} outline color="#64748b">إلغاء</Btn>
            <Btn onClick={save} color="#2563eb">💾 حفظ</Btn>
          </div>
        </Modal>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}
