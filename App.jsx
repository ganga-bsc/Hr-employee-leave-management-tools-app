import { useState, useMemo } from "react";

const INITIAL_LEAVES = [
  { id: 1, employee: "Priya Ramesh", department: "Engineering", type: "Sick Leave", from: "2026-06-10", to: "2026-06-11", days: 2, reason: "Fever and rest", status: "Approved", applied: "2026-06-08" },
  { id: 2, employee: "Arjun Mehta", department: "Marketing", type: "Casual Leave", from: "2026-06-18", to: "2026-06-18", days: 1, reason: "Personal work", status: "Pending", applied: "2026-06-15" },
  { id: 3, employee: "Sneha Iyer", department: "HR", type: "Annual Leave", from: "2026-07-01", to: "2026-07-05", days: 5, reason: "Family vacation", status: "Pending", applied: "2026-06-20" },
  { id: 4, employee: "Karan Singh", department: "Finance", type: "Sick Leave", from: "2026-05-22", to: "2026-05-23", days: 2, reason: "Medical appointment", status: "Rejected", applied: "2026-05-20" },
  { id: 5, employee: "Divya Nair", department: "Engineering", type: "Annual Leave", from: "2026-06-25", to: "2026-06-30", days: 6, reason: "Wedding ceremony", status: "Approved", applied: "2026-06-10" },
  { id: 6, employee: "Rahul Verma", department: "Operations", type: "Casual Leave", from: "2026-07-08", to: "2026-07-08", days: 1, reason: "Bank work", status: "Pending", applied: "2026-06-22" },
];

const LEAVE_TYPES = ["Sick Leave", "Casual Leave", "Annual Leave", "Maternity Leave", "Paternity Leave"];
const DEPARTMENTS = ["Engineering", "Marketing", "HR", "Finance", "Operations", "Design"];
const STATUS_CONFIG = {
  Approved: { bg: "#d1fae5", color: "#065f46", dot: "#10b981" },
  Rejected: { bg: "#fee2e2", color: "#991b1b", dot: "#ef4444" },
  Pending:  { bg: "#fef9c3", color: "#854d0e", dot: "#eab308" },
};

const today = new Date().toISOString().split("T")[0];

export default function LeaveManagementTool() {
  const [leaves, setLeaves] = useState(INITIAL_LEAVES);
  const [view, setView] = useState("dashboard"); // dashboard | apply
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterDept, setFilterDept] = useState("All");
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    employee: "", department: "", type: LEAVE_TYPES[0],
    from: today, to: today, reason: "",
  });

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const calcDays = (from, to) => {
    const d = (new Date(to) - new Date(from)) / 86400000 + 1;
    return d > 0 ? d : 0;
  };

  const handleApply = () => {
    if (!form.employee.trim() || !form.department || !form.from || !form.to || !form.reason.trim()) {
      showToast("Please fill in all fields.", "error"); return;
    }
    if (new Date(form.to) < new Date(form.from)) {
      showToast("End date must be on or after start date.", "error"); return;
    }
    const newLeave = {
      id: Date.now(),
      employee: form.employee.trim(),
      department: form.department,
      type: form.type,
      from: form.from,
      to: form.to,
      days: calcDays(form.from, form.to),
      reason: form.reason.trim(),
      status: "Pending",
      applied: today,
    };
    setLeaves(prev => [newLeave, ...prev]);
    setForm({ employee: "", department: "", type: LEAVE_TYPES[0], from: today, to: today, reason: "" });
    showToast("Leave request submitted successfully!");
    setView("dashboard");
  };

  const updateStatus = (id, status) => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    showToast(`Request ${status.toLowerCase()} successfully.`);
  };

  const filtered = useMemo(() => leaves.filter(l => {
    const empMatch = l.employee.toLowerCase().includes(filterEmployee.toLowerCase());
    const statusMatch = filterStatus === "All" || l.status === filterStatus;
    const deptMatch = filterDept === "All" || l.department === filterDept;
    return empMatch && statusMatch && deptMatch;
  }), [leaves, filterEmployee, filterStatus, filterDept]);

  const stats = useMemo(() => ({
    total: leaves.length,
    pending: leaves.filter(l => l.status === "Pending").length,
    approved: leaves.filter(l => l.status === "Approved").length,
    rejected: leaves.filter(l => l.status === "Rejected").length,
  }), [leaves]);

  const uniqueDepts = ["All", ...Array.from(new Set(leaves.map(l => l.department)))];

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", minHeight: "100vh", background: "#f1f5f9", color: "#1e293b" }}>
      {/* Header */}
      <header style={{ background: "#1e3a5f", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, boxShadow: "0 2px 8px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 22, color: "#60a5fa" }}>📋</span>
          <span style={{ fontWeight: 700, fontSize: 18, color: "#fff", letterSpacing: "-0.3px" }}>LeaveTrack</span>
          <span style={{ fontSize: 12, color: "#93c5fd", marginLeft: 6, background: "#1e40af", padding: "2px 8px", borderRadius: 20 }}>HR Portal</span>
        </div>
        <nav style={{ display: "flex", gap: 8 }}>
          {[["dashboard", "📊 Dashboard"], ["apply", "✏️ Apply Leave"]].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={{
              background: view === v ? "#3b82f6" : "transparent",
              color: view === v ? "#fff" : "#93c5fd",
              border: "none", borderRadius: 8, padding: "7px 18px",
              fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all .2s"
            }}>{label}</button>
          ))}
        </nav>
      </header>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 18, right: 24, zIndex: 999,
          background: toast.type === "error" ? "#ef4444" : "#10b981",
          color: "#fff", padding: "12px 22px", borderRadius: 10,
          fontWeight: 600, fontSize: 14, boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
          animation: "slideIn .2s ease"
        }}>{toast.msg}</div>
      )}

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {/* DASHBOARD VIEW */}
        {view === "dashboard" && (
          <>
            {/* Stats Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { label: "Total Requests", value: stats.total, color: "#3b82f6", bg: "#eff6ff", icon: "📁" },
                { label: "Pending", value: stats.pending, color: "#d97706", bg: "#fffbeb", icon: "⏳" },
                { label: "Approved", value: stats.approved, color: "#059669", bg: "#ecfdf5", icon: "✅" },
                { label: "Rejected", value: stats.rejected, color: "#dc2626", bg: "#fef2f2", icon: "❌" },
              ].map(c => (
                <div key={c.label} style={{ background: c.bg, borderRadius: 14, padding: "20px 22px", border: `1.5px solid ${c.color}22`, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{c.icon}</div>
                  <div style={{ fontSize: 30, fontWeight: 800, color: c.color }}>{c.value}</div>
                  <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500, marginTop: 2 }}>{c.label}</div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div style={{ background: "#fff", borderRadius: 14, padding: "18px 22px", marginBottom: 20, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: "#475569", marginRight: 4 }}>🔍 Filters</span>
              <input
                placeholder="Search employee name…"
                value={filterEmployee}
                onChange={e => setFilterEmployee(e.target.value)}
                style={inputStyle({ width: 200 })}
              />
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={inputStyle()}>
                {["All", "Pending", "Approved", "Rejected"].map(s => <option key={s}>{s}</option>)}
              </select>
              <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={inputStyle()}>
                {uniqueDepts.map(d => <option key={d}>{d}</option>)}
              </select>
              {(filterEmployee || filterStatus !== "All" || filterDept !== "All") && (
                <button onClick={() => { setFilterEmployee(""); setFilterStatus("All"); setFilterDept("All"); }}
                  style={{ background: "#f1f5f9", border: "none", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, color: "#64748b", fontWeight: 600 }}>
                  ✕ Clear
                </button>
              )}
              <span style={{ marginLeft: "auto", fontSize: 13, color: "#94a3b8" }}>{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
            </div>

            {/* Leave Table */}
            <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 1px 6px rgba(0,0,0,0.08)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
                    {["Employee", "Department", "Leave Type", "Duration", "Days", "Reason", "Applied", "Status", "Actions"].map(h => (
                      <th key={h} style={{ padding: "13px 16px", textAlign: "left", fontWeight: 700, color: "#475569", fontSize: 12, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={9} style={{ textAlign: "center", padding: "48px 16px", color: "#94a3b8", fontSize: 15 }}>
                      No leave requests match your filters.
                    </td></tr>
                  ) : filtered.map((l, i) => {
                    const sc = STATUS_CONFIG[l.status];
                    return (
                      <tr key={l.id} style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "#fff" : "#fafbfc", transition: "background .15s" }}>
                        <td style={{ padding: "13px 16px" }}>
                          <div style={{ fontWeight: 700, color: "#1e293b" }}>{l.employee}</div>
                        </td>
                        <td style={{ padding: "13px 16px", color: "#64748b" }}>{l.department}</td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ background: "#ede9fe", color: "#5b21b6", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{l.type}</span>
                        </td>
                        <td style={{ padding: "13px 16px", color: "#475569", fontSize: 13 }}>
                          {fmtDate(l.from)}<br /><span style={{ color: "#94a3b8" }}>to {fmtDate(l.to)}</span>
                        </td>
                        <td style={{ padding: "13px 16px", fontWeight: 700, color: "#1e293b" }}>{l.days}d</td>
                        <td style={{ padding: "13px 16px", color: "#64748b", maxWidth: 150 }}>
                          <span title={l.reason} style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.reason}</span>
                        </td>
                        <td style={{ padding: "13px 16px", color: "#94a3b8", fontSize: 12 }}>{fmtDate(l.applied)}</td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ background: sc.bg, color: sc.color, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 5 }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: sc.dot, display: "inline-block" }} />
                            {l.status}
                          </span>
                        </td>
                        <td style={{ padding: "13px 16px" }}>
                          {l.status === "Pending" ? (
                            <div style={{ display: "flex", gap: 6 }}>
                              <button onClick={() => updateStatus(l.id, "Approved")}
                                style={{ background: "#d1fae5", color: "#065f46", border: "none", borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>✓ Approve</button>
                              <button onClick={() => updateStatus(l.id, "Rejected")}
                                style={{ background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>✕ Reject</button>
                            </div>
                          ) : (
                            <span style={{ color: "#cbd5e1", fontSize: 12 }}>—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* APPLY LEAVE VIEW */}
        {view === "apply" && (
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.09)", overflow: "hidden" }}>
              <div style={{ background: "linear-gradient(120deg, #1e3a5f 0%, #1e40af 100%)", padding: "28px 32px" }}>
                <h2 style={{ color: "#fff", margin: 0, fontSize: 22, fontWeight: 800 }}>Apply for Leave</h2>
                <p style={{ color: "#93c5fd", margin: "6px 0 0", fontSize: 14 }}>Fill in the details below to submit your leave request.</p>
              </div>
              <div style={{ padding: "32px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>Employee Name</Label>
                    <input placeholder="e.g. Priya Ramesh" value={form.employee}
                      onChange={e => setForm(f => ({ ...f, employee: e.target.value }))}
                      style={inputStyle({ width: "100%", boxSizing: "border-box" })} />
                  </div>
                  <div>
                    <Label>Department</Label>
                    <select value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} style={inputStyle({ width: "100%", boxSizing: "border-box" })}>
                      <option value="">Select department</option>
                      {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label>Leave Type</Label>
                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} style={inputStyle({ width: "100%", boxSizing: "border-box" })}>
                      {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label>From Date</Label>
                    <input type="date" value={form.from} min={today}
                      onChange={e => setForm(f => ({ ...f, from: e.target.value }))}
                      style={inputStyle({ width: "100%", boxSizing: "border-box" })} />
                  </div>
                  <div>
                    <Label>To Date</Label>
                    <input type="date" value={form.to} min={form.from || today}
                      onChange={e => setForm(f => ({ ...f, to: e.target.value }))}
                      style={inputStyle({ width: "100%", boxSizing: "border-box" })} />
                  </div>
                  {form.from && form.to && calcDays(form.from, form.to) > 0 && (
                    <div style={{ gridColumn: "1/-1", background: "#eff6ff", borderRadius: 10, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 18 }}>🗓️</span>
                      <span style={{ color: "#1d4ed8", fontWeight: 700, fontSize: 14 }}>
                        {calcDays(form.from, form.to)} day{calcDays(form.from, form.to) !== 1 ? "s" : ""} requested
                      </span>
                    </div>
                  )}
                  <div style={{ gridColumn: "1/-1" }}>
                    <Label>Reason</Label>
                    <textarea placeholder="Brief reason for leave…" value={form.reason} rows={3}
                      onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                      style={{ ...inputStyle({ width: "100%", boxSizing: "border-box" }), resize: "vertical", minHeight: 80 }} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button onClick={handleApply} style={{
                    flex: 1, background: "linear-gradient(120deg,#1e40af,#3b82f6)", color: "#fff",
                    border: "none", borderRadius: 10, padding: "13px", fontWeight: 800, fontSize: 15,
                    cursor: "pointer", boxShadow: "0 2px 8px rgba(59,130,246,.35)"
                  }}>Submit Request →</button>
                  <button onClick={() => setView("dashboard")} style={{
                    background: "#f1f5f9", color: "#64748b", border: "none", borderRadius: 10,
                    padding: "13px 20px", fontWeight: 600, cursor: "pointer", fontSize: 15
                  }}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateY(-10px) } to { opacity:1; transform:translateY(0) } }
        input:focus, select:focus, textarea:focus { outline: 2px solid #3b82f6 !important; outline-offset: 1px; }
        tr:hover td { background: #f0f7ff !important; }
      `}</style>
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontWeight: 600, fontSize: 13, color: "#475569", marginBottom: 6 }}>{children}</div>;
}

function inputStyle(extra = {}) {
  return {
    background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 9,
    padding: "9px 13px", fontSize: 14, color: "#1e293b", width: "auto", ...extra
  };
}

function fmtDate(d) {
  if (!d) return "";
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}
