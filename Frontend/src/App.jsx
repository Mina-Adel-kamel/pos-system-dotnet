import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Invoices from "./pages/Invoices.jsx";
import Products from "./pages/Products.jsx";
import { Customers, Suppliers, Users } from "./pages/PeoplePages.jsx";
import { Purchases, Expenses, ShiftsLog } from "./pages/BusinessPages.jsx";
import EmployeesPage from "./pages/EmployeesPage.jsx";
import { Settings, ActivityLog } from "./pages/SettingsPages.jsx";
import { StockCount, Inventory } from "./pages/StockPages.jsx";
import { SmartPricing, WeakProducts, BasketAnalysis, CashierPerformance, FraudDetection, OffersSuggestions, ShiftReport, LoyaltyProgram, EInvoice } from "./pages/AnalyticsPages.jsx";

// ── NAV ITEMS ──────────────────────────────────────────────────
const navItems = [
  { id: "dashboard",   label: "لوحة التحكم",    icon: "📊" },
  { id: "invoices",    label: "الفواتير",         icon: "🧾" },
  { id: "purchases",   label: "المشتريات",        icon: "🛒" },
  { id: "expenses",    label: "المصروفات",        icon: "💸" },
  { id: "products",    label: "المنتجات",         icon: "📦" },
  { id: "customers",   label: "العملاء",          icon: "👥" },
  { id: "suppliers",   label: "الموردين",         icon: "🚚" },
  { id: "inventory",   label: "إدارة المخزون",    icon: "🗄️" },
  { id: "stock-count", label: "الجرد",            icon: "📋" },
  { id: "shifts-log",  label: "سجل الشفتات",      icon: "⏰" },
  { id: "shift-report",label: "تقرير الشيفت",     icon: "📈" },
  {
    id: "smart-section", label: "التحليلات الذكية", icon: "🤖", group: true,
    children: [
      { id: "offers",       label: "اقتراح العروض",  icon: "🏷️" },
      { id: "fraud",        label: "كشف الغش",       icon: "🚨" },
      { id: "smart-pricing",label: "تسعير ذكي",      icon: "💡" },
    ]
  },
  {
    id: "advanced-section", label: "التحليلات المتقدمة", icon: "📉", group: true,
    children: [
      { id: "basket",       label: "تحليل السلة",    icon: "🧺" },
      { id: "cashier-perf", label: "أداء الكاشير",   icon: "🏆" },
      { id: "weak-products",label: "المنتجات الضعيفة",icon: "📉" },
    ]
  },
  {
    id: "customer-section", label: "تجربة العميل", icon: "🌟", group: true,
    children: [
      { id: "loyalty",    label: "برنامج الولاء",    icon: "⭐" },
      { id: "einvoice",   label: "الفاتورة الإلكترونية", icon: "🖥️" },
    ]
  },
  {
    id: "hr-section", label: "شؤون الموظفين", icon: "👷", group: true,
    children: [
      { id: "employees", label: "الموظفون", icon: "👷" },
    ]
  },
  { id: "settings",    label: "الإعدادات",         icon: "⚙️" },
  { id: "users",       label: "المستخدمين",        icon: "👤" },
  { id: "activity",    label: "سجل العمليات",      icon: "🕐" },
];

// ── PAGE RENDERER ──────────────────────────────────────────────
function PageRenderer({ page }) {
  switch (page) {
    case "dashboard":    return <Dashboard />;
    case "invoices":     return <Invoices />;
    case "purchases":    return <Purchases />;
    case "expenses":     return <Expenses />;
    case "products":     return <Products />;
    case "customers":    return <Customers />;
    case "suppliers":    return <Suppliers />;
    case "users":        return <Users />;
    case "inventory":    return <Inventory />;
    case "stock-count":  return <StockCount />;
    case "shifts-log":   return <ShiftsLog />;
    case "shift-report": return <ShiftReport />;
    case "smart-pricing":return <SmartPricing />;
    case "weak-products":return <WeakProducts />;
    case "basket":       return <BasketAnalysis />;
    case "cashier-perf": return <CashierPerformance />;
    case "fraud":        return <FraudDetection />;
    case "offers":       return <OffersSuggestions />;
    case "loyalty":      return <LoyaltyProgram />;
    case "einvoice":     return <EInvoice />;
    case "employees":    return <EmployeesPage />;
    case "settings":     return <Settings />;
    case "activity":     return <ActivityLog />;
    default:             return <Dashboard />;
  }
}

// ── SIDEBAR NAV ITEM ───────────────────────────────────────────
function SidebarItem({ item, activePage, setActivePage, expanded, toggleGroup, depth = 0 }) {
  if (item.group) {
    const isOpen = expanded[item.id];
    return (
      <div>
        <div onClick={() => toggleGroup(item.id)}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px 10px 12px", cursor: "pointer", borderRadius: 10, margin: "2px 8px", color: "#94a3b8", userSelect: "none" }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
          <span style={{ fontSize: 12, transform: isOpen ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.2s", display: "inline-block" }}>▶</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>{item.label}</span>
          </div>
        </div>
        {isOpen && item.children?.map(child => (
          <SidebarItem key={child.id} item={child} activePage={activePage} setActivePage={setActivePage} expanded={expanded} toggleGroup={toggleGroup} depth={1} />
        ))}
      </div>
    );
  }

  const isActive = activePage === item.id;
  return (
    <div onClick={() => setActivePage(item.id)}
      style={{
        display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse",
        padding: depth === 1 ? "9px 16px 9px 16px" : "10px 16px",
        margin: depth === 1 ? "1px 8px 1px 20px" : "2px 8px",
        borderRadius: 10,
        background: isActive ? "rgba(255,255,255,0.15)" : "transparent",
        color: isActive ? "#fff" : "#94a3b8",
        cursor: "pointer",
        transition: "all 0.15s",
        borderRight: isActive ? "3px solid #60a5fa" : "3px solid transparent",
      }}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "#fff"; }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; if (!isActive) e.currentTarget.style.color = "#94a3b8"; }}>
      <span style={{ fontSize: depth === 1 ? 15 : 17 }}>{item.icon}</span>
      <span style={{ fontSize: depth === 1 ? 12 : 13, fontWeight: isActive ? 700 : 500 }}>{item.label}</span>
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [expanded, setExpanded] = useState({
    "smart-section": true,
    "advanced-section": true,
    "customer-section": true,
    "hr-section": true,
  });

  // Check for existing session
  useEffect(() => {
    const token = localStorage.getItem("pos_token");
    const userData = localStorage.getItem("pos_user");
    if (token && userData) {
      try { setUser(JSON.parse(userData)); } catch { /* ignore */ }
    }
  }, []);

  const handleLogin = (userData) => setUser(userData);

  const handleLogout = () => {
    localStorage.removeItem("pos_token");
    localStorage.removeItem("pos_user");
    setUser(null);
  };

  const toggleGroup = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif", direction: "rtl" }}>

      {/* SIDEBAR */}
      <div style={{ width: 240, background: "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)", display: "flex", flexDirection: "column", flexShrink: 0, position: "fixed", right: 0, top: 0, bottom: 0, overflowY: "auto", zIndex: 100, scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>

        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexDirection: "row-reverse" }}>
            <div style={{ width: 42, height: 42, background: "linear-gradient(135deg, #2563eb, #60a5fa)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>🧾</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 14 }}>نظام نقاط البيع</div>
              <div style={{ color: "#64748b", fontSize: 11 }}>POS System v1.0</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 0", overflowY: "auto" }}>
          {navItems.map(item => (
            <SidebarItem key={item.id} item={item} activePage={activePage} setActivePage={setActivePage} expanded={expanded} toggleGroup={toggleGroup} />
          ))}
        </nav>

        {/* User Profile */}
        <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse", marginBottom: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, flexShrink: 0 }}>
              {user.name?.[0] || "م"}
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>{user.name}</div>
              <div style={{ color: "#64748b", fontSize: 11 }}>{user.role}</div>
            </div>
          </div>
          <button onClick={handleLogout}
            style={{ width: "100%", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "8px 0", cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "inherit" }}>
            🚪 تسجيل الخروج
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, marginRight: 240, minHeight: "100vh", display: "flex", flexDirection: "column" }}>

        {/* Top Bar */}
        <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 50, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>
              {new Date().toLocaleDateString("ar-EG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontWeight: 700, color: "#1e293b" }}>
              {navItems.find(n => n.id === activePage)?.label ||
               navItems.flatMap(n => n.children || []).find(n => n.id === activePage)?.label ||
               "لوحة التحكم"}
            </span>
            <span style={{ color: "#94a3b8" }}>/ الرئيسية</span>
          </div>
        </div>

        {/* Page Content */}
        <div style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
          <PageRenderer page={activePage} />
        </div>
      </div>
    </div>
  );
}
