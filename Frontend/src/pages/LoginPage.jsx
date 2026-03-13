import { useState } from "react";
import { authApi } from "../services/api.js";
import { Btn, Input } from "../components/UI.jsx";

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("ahmed@pos.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authApi.login(email, password);
      const { token, name, role, userId } = res.data;
      localStorage.setItem("pos_token", token);
      localStorage.setItem("pos_user", JSON.stringify({ name, role, userId }));
      onLogin({ name, role, userId });
    } catch {
      setError("بيانات الدخول غير صحيحة. تأكد من الإيميل وكلمة المرور.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #1e3a6e 0%, #2563eb 100%)", display: "flex", alignItems: "center", justifyContent: "center", direction: "rtl", fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif" }}>
      <div style={{ background: "#fff", borderRadius: 24, padding: "48px 40px", width: 420, boxShadow: "0 25px 80px rgba(0,0,0,0.25)" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 72, height: 72, background: "linear-gradient(135deg, #1e3a6e, #2563eb)", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, margin: "0 auto 16px" }}>🧾</div>
          <h1 style={{ margin: 0, fontWeight: 900, fontSize: 24, color: "#1e293b" }}>نظام نقاط البيع</h1>
          <p style={{ color: "#94a3b8", marginTop: 6, fontSize: 13 }}>سوبر ماركت النيل - POS System</p>
        </div>

        <form onSubmit={handleLogin}>
          <Input label="البريد الإلكتروني" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" required />
          <Input label="كلمة المرور" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />

          {error && (
            <div style={{ background: "#fee2e2", color: "#dc2626", borderRadius: 10, padding: "10px 16px", marginBottom: 16, fontSize: 13, fontWeight: 600, textAlign: "center" }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            style={{ width: "100%", background: loading ? "#94a3b8" : "#2563eb", color: "#fff", border: "none", borderRadius: 12, padding: "14px", fontWeight: 800, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", marginTop: 8 }}>
            {loading ? "⏳ جاري الدخول..." : "🔐 دخول"}
          </button>
        </form>

        <div style={{ marginTop: 24, padding: "14px 16px", background: "#f8fafc", borderRadius: 12, fontSize: 12, color: "#64748b", textAlign: "center" }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>بيانات تجريبية</div>
          <div>الإيميل: ahmed@pos.com</div>
          <div>كلمة المرور: admin123</div>
        </div>
      </div>
    </div>
  );
}
