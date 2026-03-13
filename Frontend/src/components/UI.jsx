import { useState } from "react";

// ── Helpers ───────────────────────────────────────────────────
export const formatCurrency = (v) => `${Number(v || 0).toFixed(2)} ج.م`;
export const getInitial = (name) => (name ? name[0] : "؟");
const avatarColors = ["#6366f1","#ec4899","#f59e0b","#10b981","#ef4444","#3b82f6","#8b5cf6","#14b8a6"];
export const getAvatarColor = (name) => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({ name, size = 36 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: getAvatarColor(name), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: size * 0.4, flexShrink: 0 }}>
      {getInitial(name)}
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ icon, label, value, color, sub }) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ background: `${color}18`, borderRadius: 12, width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{icon}</div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>{label}</div>
        <div style={{ fontWeight: 900, fontSize: 22, color }}>{value}</div>
        {sub && <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = 480 }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, direction: "rtl" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "#fff", borderRadius: 20, padding: 28, width, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>
          <h2 style={{ margin: 0, fontWeight: 800, fontSize: 18 }}>{title}</h2>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────
export function Input({ label, value, onChange, type = "text", placeholder, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</div>}
      <input type={type} value={value ?? ""} onChange={onChange} placeholder={placeholder}
        style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: type === "email" || type === "password" ? "ltr" : "rtl", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
        onFocus={e => e.target.style.borderColor = "#2563eb"}
        onBlur={e => e.target.style.borderColor = "#e2e8f0"}
      />
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────
export function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>{label}</div>}
      <select value={value} onChange={onChange}
        style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit", background: "#fff" }}>
        {options.map(o => typeof o === "string"
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.value} value={o.value}>{o.label}</option>
        )}
      </select>
    </div>
  );
}

// ── Btn ───────────────────────────────────────────────────────
export function Btn({ children, onClick, color = "#2563eb", outline, small, disabled, type = "button" }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{
        background: outline ? "transparent" : disabled ? "#94a3b8" : color,
        color: outline ? color : "#fff",
        border: outline ? `1.5px solid ${color}` : "none",
        borderRadius: 10,
        padding: small ? "6px 14px" : "10px 22px",
        fontWeight: 700,
        fontSize: small ? 12 : 14,
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "inherit",
        transition: "opacity 0.15s",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={e => { if (!disabled) e.target.style.opacity = "0.85"; }}
      onMouseLeave={e => { e.target.style.opacity = "1"; }}
    >{children}</button>
  );
}

// ── SearchBar ─────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder = "بحث..." }) {
  return (
    <div style={{ position: "relative", marginBottom: 20 }}>
      <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "#94a3b8" }}>🔍</span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 12, padding: "11px 44px 11px 16px", fontSize: 14, outline: "none", fontFamily: "inherit", boxSizing: "border-box", direction: "rtl" }}
        onFocus={e => e.target.style.borderColor = "#2563eb"}
        onBlur={e => e.target.style.borderColor = "#e2e8f0"}
      />
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────
export function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", background: "#1e293b", color: "#fff", borderRadius: 12, padding: "13px 28px", fontWeight: 600, fontSize: 14, zIndex: 9999, boxShadow: "0 8px 32px rgba(0,0,0,0.25)", whiteSpace: "nowrap", direction: "rtl" }}>
      {msg}
    </div>
  );
}

// ── Toggle ────────────────────────────────────────────────────
export function Toggle({ value, onChange, label }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
      <div onClick={() => onChange(!value)}
        style={{ width: 44, height: 24, borderRadius: 99, background: value ? "#2563eb" : "#cbd5e1", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
        <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: value ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
      </div>
      <span style={{ fontSize: 14, color: "#1e293b" }}>{label}</span>
    </div>
  );
}

// ── PageHeader ────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
      {action}
      <div style={{ textAlign: "right" }}>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: 26 }}>{title}</h1>
        {subtitle && <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 14 }}>{subtitle}</p>}
      </div>
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ textAlign: "center", padding: "64px 0", color: "#94a3b8" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>{title}</div>
      {sub && <div style={{ fontSize: 13 }}>{sub}</div>}
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────
export function Table({ headers, children, empty }) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f8fafc" }}>
            {headers.map(h => (
              <th key={h} style={{ padding: "13px 18px", textAlign: "right", fontSize: 13, fontWeight: 700, color: "#475569" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {empty}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────
export function Badge({ label, color, bg }) {
  return (
    <span style={{ background: bg || `${color}18`, color: color || "#64748b", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700 }}>{label}</span>
  );
}

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, style }) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", ...style }}>
      {children}
    </div>
  );
}

// ── useToast hook ─────────────────────────────────────────────
export function useToast() {
  const [msg, setMsg] = useState(null);
  const show = (m) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 3000);
  };
  return [msg, show];
}

// ── useApi hook ───────────────────────────────────────────────
export function useApi(apiFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFn();
      setData(res.data);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useState(() => { load(); }, []);

  return { data, loading, error, reload: load, setData };
}
