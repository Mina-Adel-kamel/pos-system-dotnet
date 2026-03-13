import { useState, useEffect } from "react";
import { settingsApi, logsApi } from "../services/api.js";
import { Btn, Toggle, SearchBar, useToast, Toast, Card, PageHeader } from "../components/UI.jsx";

// ── SETTINGS ──────────────────────────────────────────────────
export function Settings() {
  const [settings, setSettings] = useState({});
  const [activeTab, setActiveTab] = useState("store");
  const [toastMsg, showToast] = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsApi.getAll().then(r => {
      const map = {};
      r.data.forEach(s => { map[s.key] = s.value; });
      setSettings(map);
    }).finally(() => setLoading(false));
  }, []);

  const set = (k, v) => setSettings(prev => ({ ...prev, [k]: v }));
  const toggle = (k) => set(k, settings[k] === "true" ? "false" : "true");
  const bool = (k) => settings[k] === "true";

  const save = async () => {
    try {
      await settingsApi.update(settings);
      showToast("✅ تم حفظ الإعدادات!");
    } catch { showToast("❌ خطأ في الحفظ!"); }
  };

  const tabs = [
    { id: "store", label: "بيانات المحل", icon: "🏪" },
    { id: "invoice", label: "الفواتير", icon: "🧾" },
    { id: "tax", label: "الضرائب", icon: "📊" },
    { id: "notify", label: "الإشعارات", icon: "🔔" },
    { id: "display", label: "المظهر", icon: "🎨" },
    { id: "security", label: "الأمان", icon: "🔒" },
  ];

  const inputStyle = { width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit", boxSizing: "border-box", marginTop: 6 };
  const labelStyle = { fontSize: 13, color: "#475569", fontWeight: 600 };

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <Btn onClick={save} color="#16a34a">💾 حفظ الإعدادات</Btn>
        <div>
          <h1 style={{ margin: 0, fontWeight: 900, fontSize: 26 }}>الإعدادات</h1>
          <p style={{ color: "#64748b", margin: "4px 0 0" }}>تخصيص النظام وإعداداته</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#fff", borderRadius: 14, padding: 6, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", flexWrap: "wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ background: activeTab === t.id ? "#2563eb" : "transparent", color: activeTab === t.id ? "#fff" : "#64748b", border: "none", borderRadius: 10, padding: "9px 16px", fontWeight: 700, cursor: "pointer", fontSize: 13, fontFamily: "inherit", display: "flex", gap: 6, alignItems: "center" }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <Card>
        {activeTab === "store" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
            {[["storeName", "اسم المحل"], ["storePhone", "الهاتف"], ["storeEmail", "البريد الإلكتروني"], ["storeTaxId", "الرقم الضريبي"]].map(([k, label]) => (
              <div key={k} style={{ marginBottom: 16 }}>
                <div style={labelStyle}>{label}</div>
                <input value={settings[k] || ""} onChange={e => set(k, e.target.value)} style={inputStyle} />
              </div>
            ))}
            <div style={{ gridColumn: "1/3", marginBottom: 16 }}>
              <div style={labelStyle}>العنوان</div>
              <input value={settings["storeAddress"] || ""} onChange={e => set("storeAddress", e.target.value)} style={inputStyle} />
            </div>
            <div style={{ gridColumn: "1/3" }}>
              <div style={labelStyle}>نص أسفل الفاتورة</div>
              <input value={settings["storeFooter"] || ""} onChange={e => set("storeFooter", e.target.value)} style={inputStyle} />
            </div>
          </div>
        )}

        {activeTab === "invoice" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px", marginBottom: 16 }}>
              <div>
                <div style={labelStyle}>بادئة رقم الفاتورة</div>
                <input value={settings["invoicePrefix"] || ""} onChange={e => set("invoicePrefix", e.target.value)} style={inputStyle} />
              </div>
              <div>
                <div style={labelStyle}>رقم البداية</div>
                <input type="number" value={settings["invoiceStart"] || ""} onChange={e => set("invoiceStart", e.target.value)} style={inputStyle} />
              </div>
            </div>
            <Toggle label="إظهار الضريبة في الفاتورة" value={bool("showTax")} onChange={() => toggle("showTax")} />
            <Toggle label="طباعة تلقائية عند الإتمام" value={bool("printAuto")} onChange={() => toggle("printAuto")} />
            <Toggle label="العميل إلزامي" value={bool("requireCustomer")} onChange={() => toggle("requireCustomer")} />
            <Toggle label="السماح بالخصم" value={bool("allowDiscount")} onChange={() => toggle("allowDiscount")} />
          </div>
        )}

        {activeTab === "tax" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px", marginBottom: 16 }}>
              <div>
                <div style={labelStyle}>نسبة الضريبة %</div>
                <input type="number" value={settings["taxRate"] || "14"} onChange={e => set("taxRate", e.target.value)} style={inputStyle} />
              </div>
              <div>
                <div style={labelStyle}>العملة</div>
                <input value={settings["currency"] || "ج.م"} onChange={e => set("currency", e.target.value)} style={inputStyle} />
              </div>
            </div>
            <Toggle label="الأسعار تشمل الضريبة" value={bool("taxIncluded")} onChange={() => toggle("taxIncluded")} />
            <Toggle label="تقريب الأسعار" value={bool("roundPrices")} onChange={() => toggle("roundPrices")} />
          </div>
        )}

        {activeTab === "notify" && (
          <div>
            <Toggle label="تنبيه المخزون المنخفض" value={bool("notifyLowStock")} onChange={() => toggle("notifyLowStock")} />
            <Toggle label="تنبيه انتهاء الصلاحية" value={bool("notifyExpiry")} onChange={() => toggle("notifyExpiry")} />
            <Toggle label="تنبيه الفاتورة الجديدة" value={bool("notifyNewInvoice")} onChange={() => toggle("notifyNewInvoice")} />
            <Toggle label="تقرير يومي" value={bool("notifyDailyReport")} onChange={() => toggle("notifyDailyReport")} />
          </div>
        )}

        {activeTab === "display" && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <div style={labelStyle}>اللون الأساسي</div>
              <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
                {["#1e3a6e", "#2563eb", "#7c3aed", "#16a34a", "#dc2626", "#f59e0b"].map(c => (
                  <div key={c} onClick={() => set("primaryColor", c)}
                    style={{ width: 40, height: 40, borderRadius: "50%", background: c, cursor: "pointer", border: settings["primaryColor"] === c ? "3px solid #1e293b" : "3px solid transparent", transition: "transform 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.transform = "scale(1.15)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"} />
                ))}
              </div>
            </div>
            <Toggle label="الوضع المضغوط" value={bool("compactMode")} onChange={() => toggle("compactMode")} />
          </div>
        )}

        {activeTab === "security" && (
          <div>
            <Toggle label="طلب تسجيل الدخول" value={bool("requireLogin")} onChange={() => toggle("requireLogin")} />
            <Toggle label="خروج تلقائي" value={bool("autoLogout")} onChange={() => toggle("autoLogout")} />
            <Toggle label="نسخ احتياطي تلقائي" value={bool("backupAuto")} onChange={() => toggle("backupAuto")} />
            <Toggle label="تسجيل الأنشطة" value={bool("logActivity")} onChange={() => toggle("logActivity")} />
            {bool("autoLogout") && (
              <div style={{ marginTop: 16 }}>
                <div style={labelStyle}>وقت الخروج التلقائي (دقيقة)</div>
                <input type="number" value={settings["autoLogoutTime"] || "30"} onChange={e => set("autoLogoutTime", e.target.value)} style={{ ...inputStyle, width: 120 }} />
              </div>
            )}
          </div>
        )}
      </Card>
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── ACTIVITY LOG ──────────────────────────────────────────────
export function ActivityLog() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { logsApi.getAll().then(r => setLogs(r.data)).finally(() => setLoading(false)); }, []);

  const filtered = logs.filter(l => !search || l.action?.includes(search) || l.detail?.includes(search) || l.userName?.includes(search));

  if (loading) return <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>⏳ جاري التحميل...</div>;

  return (
    <div style={{ direction: "rtl" }}>
      <PageHeader title="سجل العمليات" subtitle={`${logs.length} عملية مسجلة`} />
      <SearchBar value={search} onChange={setSearch} placeholder="ابحث في العمليات..." />

      <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#94a3b8" }}><div style={{ fontSize: 48, marginBottom: 12 }}>🕐</div><div>لا توجد عمليات</div></div>
        ) : filtered.map(log => (
          <div key={log.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderBottom: "1px solid #f1f5f9" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", minWidth: 80, textAlign: "left" }}>
              {new Date(log.createdAt).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}
            </div>
            <div style={{ fontSize: 13, color: "#64748b" }}>👤 {log.userName}</div>
            <div style={{ flex: 1, textAlign: "right" }}>
              <span style={{ fontWeight: 700 }}>{log.action}</span>
              {log.detail && <span style={{ color: "#94a3b8", marginRight: 8, fontSize: 13 }}> {log.detail}</span>}
            </div>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: `${log.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{log.icon}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
