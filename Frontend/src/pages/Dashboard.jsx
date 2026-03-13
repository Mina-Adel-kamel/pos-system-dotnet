import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { dashboardApi, productsApi } from "../services/api.js";
import { StatCard, formatCurrency, Card } from "../components/UI.jsx";

const PIE_COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [catSales, setCatSales] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.getStats(),
      dashboardApi.getWeeklySales(),
      dashboardApi.getCategorySales(),
      productsApi.getLowStock(),
    ]).then(([s, w, c, l]) => {
      setStats(s.data);
      setWeekly(w.data);
      setCatSales(c.data);
      setLowStock(l.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8", fontSize: 18 }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: 26 }}>لوحة التحكم</h1>
        <p style={{ color: "#64748b", margin: "4px 0 0" }}>مرحباً بك في نظام نقاط البيع</p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard icon="💰" label="مبيعات اليوم" value={formatCurrency(stats?.todaySales)} color="#2563eb" sub={`${stats?.todayInvoices} فاتورة`} />
        <StatCard icon="📦" label="إجمالي المنتجات" value={stats?.productCount} color="#7c3aed" sub={`${stats?.lowStockCount} منخفض المخزون`} />
        <StatCard icon="💸" label="إجمالي المصروفات" value={formatCurrency(stats?.totalExpenses)} color="#ef4444" />
        <StatCard icon="🛒" label="إجمالي المشتريات" value={formatCurrency(stats?.totalPurchases)} color="#f59e0b" />
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 20 }}>
        <Card>
          <h3 style={{ margin: "0 0 20px", fontWeight: 800 }}>📈 مبيعات الأسبوع</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fontFamily: "Tahoma" }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`${v.toLocaleString()} ج.م`, "المبيعات"]} />
              <Line type="monotone" dataKey="amount" stroke="#2563eb" strokeWidth={3} dot={{ fill: "#2563eb", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h3 style={{ margin: "0 0 20px", fontWeight: 800 }}>🥧 توزيع الفئات</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={catSales} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name }) => name}>
                {catSales.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => [formatCurrency(v), ""]} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <Card>
          <h3 style={{ margin: "0 0 16px", fontWeight: 800, color: "#ef4444" }}>⚠️ تنبيهات المخزون المنخفض</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 12 }}>
            {lowStock.slice(0, 6).map(p => (
              <div key={p.id} style={{ background: "#fff5f5", border: "1.5px solid #fecaca", borderRadius: 12, padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ background: "#fee2e2", color: "#dc2626", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>
                  {p.stock} / {p.minStock}
                </span>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{p.emoji} {p.name}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{p.category}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
