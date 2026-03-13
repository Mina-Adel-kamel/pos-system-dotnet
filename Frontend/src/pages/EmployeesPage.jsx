import { useState, useEffect } from "react";
import { employeesApi, attendanceApi, salariesApi } from "../services/api.js";
import { Modal, Input, Select, Btn, Table, Badge, PageHeader, EmptyState, useToast, Toast, formatCurrency, Avatar, Card } from "../components/UI.jsx";

export default function EmployeesPage() {
  const [subPage, setSubPage] = useState("register");
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [toastMsg, showToast] = useToast();

  useEffect(() => {
    employeesApi.getAll().then(r => setEmployees(r.data));
    attendanceApi.getAll().then(r => setAttendance(r.data));
    salariesApi.getAll().then(r => setSalaries(r.data));
  }, []);

  const tabs = [{ id: "register", label: "تسجيل الموظفين", icon: "👤" }, { id: "attendance", label: "الحضور والغياب", icon: "📅" }, { id: "salaries", label: "الرواتب", icon: "💰" }];

  return (
    <div style={{ direction: "rtl" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: 26 }}>شؤون الموظفين</h1>
        <p style={{ color: "#64748b", margin: "4px 0 0" }}>إدارة الموظفين والحضور والرواتب</p>
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#fff", borderRadius: 14, padding: 6, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", width: "fit-content" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setSubPage(t.id)}
            style={{ background: subPage === t.id ? "#2563eb" : "transparent", color: subPage === t.id ? "#fff" : "#64748b", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, fontFamily: "inherit", display: "flex", gap: 8, alignItems: "center" }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </button>
        ))}
      </div>

      {subPage === "register" && <EmployeeRegister employees={employees} setEmployees={setEmployees} showToast={showToast} />}
      {subPage === "attendance" && <EmployeeAttendance employees={employees} attendance={attendance} setAttendance={setAttendance} showToast={showToast} />}
      {subPage === "salaries" && <EmployeeSalaries employees={employees} attendance={attendance} salaries={salaries} setSalaries={setSalaries} showToast={showToast} />}
      <Toast msg={toastMsg} />
    </div>
  );
}

// ── REGISTER ──────────────────────────────────────────────────
function EmployeeRegister({ employees, setEmployees, showToast }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const emptyForm = { name: "", phone: "", nationalId: "", position: "كاشير", department: "المبيعات", salary: "", hireDate: new Date().toISOString().split("T")[0], status: "نشط", address: "", notes: "" };
  const [form, setForm] = useState(emptyForm);
  const positions = ["مدير", "مدير فرع", "كاشير", "مخزنجي", "محاسب", "مندوب مبيعات", "عامل نظافة", "حارس أمن"];
  const departments = ["الإدارة", "المبيعات", "المخازن", "المحاسبة", "الأمن", "الخدمات"];
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = async () => {
    if (!form.name) return;
    const payload = { ...form, salary: Number(form.salary), hireDate: form.hireDate ? new Date(form.hireDate) : null };
    try {
      if (editItem) {
        await employeesApi.update(editItem.id, payload);
        setEmployees(prev => prev.map(e => e.id === editItem.id ? { ...e, ...payload } : e));
        showToast("✅ تم تعديل الموظف!");
      } else {
        const res = await employeesApi.create(payload);
        setEmployees(prev => [{ ...payload, id: res.data, createdAt: new Date().toISOString() }, ...prev]);
        showToast("✅ تم إضافة الموظف!");
      }
      setModal(false);
    } catch { showToast("❌ خطأ!"); }
  };

  const del = async (id) => {
    if (!window.confirm("حذف الموظف؟")) return;
    await employeesApi.delete(id);
    setEmployees(prev => prev.filter(e => e.id !== id));
    showToast("تم الحذف");
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        {[["إجمالي الموظفين", employees.length, "#2563eb", "👥"], ["نشطون", employees.filter(e => e.status === "نشط").length, "#16a34a", "✅"], ["إجمالي الرواتب", formatCurrency(employees.reduce((s, e) => s + e.salary, 0)), "#7c3aed", "💰"]].map(([t, v, c, i]) => (
          <div key={t} style={{ flex: 1, background: "#fff", borderRadius: 14, padding: "14px 18px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ background: `${c}18`, borderRadius: 10, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{i}</div>
            <div style={{ textAlign: "right" }}><div style={{ fontSize: 11, color: "#64748b" }}>{t}</div><div style={{ fontWeight: 800, fontSize: 18, color: c }}>{v}</div></div>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center" }}><Btn onClick={() => { setForm(emptyForm); setEditItem(null); setModal(true); }} color="#2563eb">+ إضافة موظف</Btn></div>
      </div>

      <Table headers={["الموظف", "المنصب", "القسم", "الراتب", "تاريخ التعيين", "الحالة", "إجراء"]}
        empty={employees.length === 0 ? <EmptyState icon="👥" title="لا يوجد موظفون" /> : null}>
        {employees.map(e => (
          <tr key={e.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
            <td style={{ padding: "12px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexDirection: "row-reverse" }}>
                <div><div style={{ fontWeight: 700 }}>{e.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>{e.phone}</div></div>
                <Avatar name={e.name} size={34} />
              </div>
            </td>
            <td style={{ padding: "12px 16px" }}><Badge label={e.position} color="#2563eb" /></td>
            <td style={{ padding: "12px 16px", color: "#64748b", fontSize: 13 }}>{e.department}</td>
            <td style={{ padding: "12px 16px", fontWeight: 700, color: "#16a34a" }}>{formatCurrency(e.salary)}</td>
            <td style={{ padding: "12px 16px", color: "#64748b", fontSize: 12 }}>{e.hireDate?.split("T")[0]}</td>
            <td style={{ padding: "12px 16px" }}><Badge label={e.status} color={e.status === "نشط" ? "#16a34a" : "#ef4444"} /></td>
            <td style={{ padding: "12px 16px" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => { setForm({ name: e.name, phone: e.phone || "", nationalId: e.nationalId || "", position: e.position || "كاشير", department: e.department || "المبيعات", salary: e.salary, hireDate: e.hireDate?.split("T")[0] || "", status: e.status, address: e.address || "", notes: e.notes || "" }); setEditItem(e); setModal(true); }} style={{ background: "#eff6ff", color: "#2563eb", border: "none", borderRadius: 7, width: 30, height: 30, cursor: "pointer" }}>✏️</button>
                <button onClick={() => del(e.id)} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 7, width: 30, height: 30, cursor: "pointer" }}>🗑️</button>
              </div>
            </td>
          </tr>
        ))}
      </Table>

      {modal && (
        <Modal title={editItem ? "تعديل موظف" : "إضافة موظف جديد"} onClose={() => setModal(false)} width={560}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
            <Input label="الاسم الكامل *" value={form.name} onChange={f("name")} />
            <Input label="رقم الهاتف" value={form.phone} onChange={f("phone")} />
            <Input label="الرقم القومي" value={form.nationalId} onChange={f("nationalId")} />
            <Input label="الراتب الأساسي" type="number" value={form.salary} onChange={f("salary")} />
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>المنصب</div>
              <select value={form.position} onChange={f("position")} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                {positions.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>القسم</div>
              <select value={form.department} onChange={f("department")} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                {departments.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <Input label="تاريخ التعيين" type="date" value={form.hireDate} onChange={f("hireDate")} />
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#475569", marginBottom: 6, fontWeight: 600 }}>الحالة</div>
              <select value={form.status} onChange={f("status")} style={{ width: "100%", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "10px 14px", fontSize: 14, direction: "rtl", outline: "none", fontFamily: "inherit" }}>
                {["نشط", "إجازة", "موقوف", "منتهي الخدمة"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: "1/3" }}><Input label="العنوان" value={form.address} onChange={f("address")} /></div>
          </div>
          <div style={{ display: "flex", gap: 10 }}><Btn onClick={() => setModal(false)} outline color="#64748b">إلغاء</Btn><Btn onClick={save} color="#2563eb">💾 حفظ</Btn></div>
        </Modal>
      )}
    </div>
  );
}

// ── ATTENDANCE ────────────────────────────────────────────────
function EmployeeAttendance({ employees, attendance, setAttendance, showToast }) {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [filterMonth, setFilterMonth] = useState(today.slice(0, 7));

  const dayAttendance = attendance.filter(a => a.date?.split("T")[0] === selectedDate);
  const getStatus = (empId) => dayAttendance.find(a => a.employeeId === empId);

  const mark = async (empId, status) => {
    try {
      await attendanceApi.mark({ employeeId: empId, date: new Date(selectedDate), status, checkIn: status === "حاضر" ? new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) : null, checkOut: null });
      const res = await attendanceApi.getAll(filterMonth);
      setAttendance(res.data);
      showToast(`تم تسجيل ${status}`);
    } catch { showToast("❌ خطأ!"); }
  };

  const monthAtt = attendance.filter(a => a.date?.startsWith(filterMonth));
  const statusColors = { "حاضر": ["#dcfce7", "#16a34a"], "غائب": ["#fee2e2", "#dc2626"], "متأخر": ["#fef3c7", "#d97706"], "إجازة": ["#eff6ff", "#2563eb"] };

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 20, alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>الشهر:</span>
          <input type="month" value={filterMonth} onChange={e => { setFilterMonth(e.target.value); attendanceApi.getAll(e.target.value).then(r => setAttendance(r.data)); }}
            style={{ border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "6px 12px", fontSize: 13, outline: "none" }} />
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>تسجيل يوم:</span>
          <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
            style={{ border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "6px 12px", fontSize: 13, outline: "none" }} />
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>📝 تسجيل حضور {selectedDate}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 12 }}>
          {employees.map(e => {
            const rec = getStatus(e.id);
            const [bg, color] = statusColors[rec?.status] || ["#f8fafc", "#64748b"];
            return (
              <div key={e.id} style={{ background: bg, borderRadius: 12, padding: "14px 18px", border: `1.5px solid ${color}30` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ background: `${color}20`, color, borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>{rec?.status || "لم يُسجَّل"}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexDirection: "row-reverse" }}>
                    <div><div style={{ fontWeight: 700, fontSize: 14 }}>{e.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>{e.position}</div></div>
                    <Avatar name={e.name} size={32} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  {["حاضر", "غائب", "متأخر", "إجازة"].map(s => (
                    <button key={s} onClick={() => mark(e.id, s)}
                      style={{ flex: 1, background: rec?.status === s ? (statusColors[s]?.[1] || "#2563eb") : "#fff", color: rec?.status === s ? "#fff" : "#64748b", border: `1px solid ${statusColors[s]?.[1] || "#e2e8f0"}`, borderRadius: 7, padding: "4px 0", cursor: "pointer", fontSize: 11, fontWeight: 700, fontFamily: "inherit" }}>{s}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 16px", fontWeight: 800 }}>📊 ملخص {filterMonth}</h3>
        <Table headers={["الموظف", "حاضر", "غائب", "متأخر", "إجازة", "نسبة الحضور"]}>
          {employees.map(e => {
            const recs = monthAtt.filter(a => a.employeeId === e.id);
            const present = recs.filter(a => a.status === "حاضر").length;
            const absent = recs.filter(a => a.status === "غائب").length;
            const late = recs.filter(a => a.status === "متأخر").length;
            const leave = recs.filter(a => a.status === "إجازة").length;
            const total = present + absent + late + leave;
            const pct = total > 0 ? Math.round((present / total) * 100) : 0;
            return (
              <tr key={e.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "10px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexDirection: "row-reverse" }}>
                    <div style={{ fontWeight: 700 }}>{e.name}</div><Avatar name={e.name} size={28} />
                  </div>
                </td>
                <td style={{ padding: "10px 16px", color: "#16a34a", fontWeight: 700, textAlign: "center" }}>{present}</td>
                <td style={{ padding: "10px 16px", color: "#dc2626", fontWeight: 700, textAlign: "center" }}>{absent}</td>
                <td style={{ padding: "10px 16px", color: "#d97706", fontWeight: 700, textAlign: "center" }}>{late}</td>
                <td style={{ padding: "10px 16px", color: "#2563eb", fontWeight: 700, textAlign: "center" }}>{leave}</td>
                <td style={{ padding: "10px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ background: "#f1f5f9", borderRadius: 99, height: 6, width: 60 }}><div style={{ width: `${pct}%`, background: pct > 80 ? "#16a34a" : pct > 60 ? "#f59e0b" : "#ef4444", height: "100%", borderRadius: 99 }} /></div>
                    <span style={{ fontSize: 12, fontWeight: 700 }}>{pct}%</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
      </div>
    </div>
  );
}

// ── SALARIES ──────────────────────────────────────────────────
function EmployeeSalaries({ employees, attendance, salaries, setSalaries, showToast }) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [bonuses, setBonuses] = useState({});
  const [deductions, setDeductions] = useState({});
  const [confirmModal, setConfirmModal] = useState(false);

  const monthAtt = attendance.filter(a => a.date?.startsWith(selectedMonth));

  const calcSalary = (e) => {
    const recs = monthAtt.filter(a => a.employeeId === e.id);
    const absentDays = recs.filter(a => a.status === "غائب").length;
    const lateDays = recs.filter(a => a.status === "متأخر").length;
    const dailySalary = (e.salary || 0) / 30;
    const absentDeduction = absentDays * dailySalary;
    const lateDeduction = lateDays * (dailySalary / 2);
    const bonus = Number(bonuses[e.id] || 0);
    const extraDeduction = Number(deductions[e.id] || 0);
    const net = Math.max(0, (e.salary || 0) - absentDeduction - lateDeduction + bonus - extraDeduction);
    return { absentDays, lateDays, absentDeduction, lateDeduction, bonus, extraDeduction, net };
  };

  const payAll = async () => {
    const payload = employees.map(e => {
      const c = calcSalary(e);
      return { employeeId: e.id, month: selectedMonth, baseSalary: e.salary, ...c };
    });
    try {
      await salariesApi.payAll(payload);
      const res = await salariesApi.getAll(selectedMonth);
      setSalaries(res.data);
      showToast(`✅ تم صرف رواتب ${employees.length} موظف!`);
      setConfirmModal(false);
    } catch { showToast("❌ خطأ في الصرف!"); }
  };

  const monthPaid = salaries.filter(s => s.month === selectedMonth);
  const totalNet = employees.reduce((s, e) => s + calcSalary(e).net, 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Btn onClick={() => setConfirmModal(true)} color="#16a34a">💰 صرف رواتب الشهر</Btn>
          <input type="month" value={selectedMonth} onChange={e => { setSelectedMonth(e.target.value); salariesApi.getAll(e.target.value).then(r => setSalaries(r.data)); }}
            style={{ border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "8px 14px", fontSize: 14, outline: "none" }} />
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, color: "#64748b" }}>إجمالي رواتب {selectedMonth}</div>
          <div style={{ fontWeight: 900, fontSize: 22, color: "#2563eb" }}>{formatCurrency(totalNet)}</div>
        </div>
      </div>

      <Table headers={["الموظف", "الراتب الأساسي", "غياب", "خصم غياب", "تأخر", "مكافأة", "خصم إضافي", "الصافي"]} style={{ marginBottom: 20 }}>
        {employees.map(e => {
          const c = calcSalary(e);
          return (
            <tr key={e.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "10px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexDirection: "row-reverse" }}>
                  <div style={{ fontWeight: 700 }}>{e.name}</div><Avatar name={e.name} size={28} />
                </div>
              </td>
              <td style={{ padding: "10px 14px", fontWeight: 700 }}>{formatCurrency(e.salary)}</td>
              <td style={{ padding: "10px 14px", color: c.absentDays > 0 ? "#dc2626" : "#94a3b8", fontWeight: 700, textAlign: "center" }}>{c.absentDays}</td>
              <td style={{ padding: "10px 14px", color: "#ef4444" }}>{c.absentDeduction > 0 ? `-${formatCurrency(c.absentDeduction)}` : "-"}</td>
              <td style={{ padding: "10px 14px", color: c.lateDays > 0 ? "#d97706" : "#94a3b8", textAlign: "center" }}>{c.lateDays}</td>
              <td style={{ padding: "10px 14px" }}>
                <input type="number" value={bonuses[e.id] || ""} onChange={ev => setBonuses(p => ({ ...p, [e.id]: ev.target.value }))} placeholder="0"
                  style={{ width: 70, border: "1.5px solid #bbf7d0", borderRadius: 7, padding: "4px 8px", fontSize: 13, textAlign: "center", outline: "none" }} />
              </td>
              <td style={{ padding: "10px 14px" }}>
                <input type="number" value={deductions[e.id] || ""} onChange={ev => setDeductions(p => ({ ...p, [e.id]: ev.target.value }))} placeholder="0"
                  style={{ width: 70, border: "1.5px solid #fecaca", borderRadius: 7, padding: "4px 8px", fontSize: 13, textAlign: "center", outline: "none" }} />
              </td>
              <td style={{ padding: "10px 14px", fontWeight: 900, fontSize: 16, color: "#2563eb" }}>{formatCurrency(c.net)}</td>
            </tr>
          );
        })}
      </Table>

      {monthPaid.length > 0 && (
        <Card style={{ marginTop: 20 }}>
          <h3 style={{ margin: "0 0 16px", fontWeight: 800, color: "#16a34a" }}>✅ مدفوعات {selectedMonth}</h3>
          <Table headers={["الموظف", "الشهر", "الصافي", "تاريخ الصرف", "الحالة"]}>
            {monthPaid.map(s => (
              <tr key={s.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "8px 14px", fontWeight: 700 }}>{s.employeeName}</td>
                <td style={{ padding: "8px 14px", color: "#64748b" }}>{s.month}</td>
                <td style={{ padding: "8px 14px", fontWeight: 800, color: "#2563eb" }}>{formatCurrency(s.net)}</td>
                <td style={{ padding: "8px 14px", fontSize: 12, color: "#64748b" }}>{new Date(s.paidAt).toLocaleDateString("ar-EG")}</td>
                <td style={{ padding: "8px 14px" }}><Badge label={s.status} color="#16a34a" /></td>
              </tr>
            ))}
          </Table>
        </Card>
      )}

      {confirmModal && (
        <Modal title={`تأكيد صرف رواتب ${selectedMonth}`} onClose={() => setConfirmModal(false)} width={420}>
          <div style={{ background: "#f0fdf4", borderRadius: 12, padding: "20px", marginBottom: 20, textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>💰</div>
            <div style={{ fontWeight: 900, fontSize: 24, color: "#16a34a" }}>{formatCurrency(totalNet)}</div>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>إجمالي صافي الرواتب لـ {employees.length} موظف</div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => setConfirmModal(false)} outline color="#64748b">إلغاء</Btn>
            <Btn onClick={payAll} color="#16a34a">✅ تأكيد صرف الرواتب</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
