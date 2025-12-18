// src/pages/ProjectPerformanceReport.jsx
import React, { useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { QueriesContext } from "../context/QueriesContext";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import StatusPill from "../components/StatusPill";

const COLORS = ["#34d399", "#f59e0b", "#ef4444", "#60a5fa"];

export default function ProjectPerformanceReport() {
  const { queries } = useContext(QueriesContext);
  const navigate = useNavigate();

  // 🧮 Derived metrics
  const totals = useMemo(() => {
    const total = queries.length;
    const completed = queries.filter(
      (q) =>
        q.status?.toLowerCase() === "completed" ||
        q.status?.toLowerCase() === "resolved"
    ).length;
    const pending = total - completed;

    const byPriority = queries.reduce((acc, cur) => {
      const key = cur.priority || "Unknown";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const byProject = queries.reduce((acc, cur) => {
      const key = cur.project || "Unspecified";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const resolutionRate = total ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, byPriority, byProject, resolutionRate };
  }, [queries]);

  const pieData = [
    { name: "Completed", value: totals.completed },
    { name: "Pending", value: totals.pending },
  ];

  const barData = [
    { name: "Low", count: totals.byPriority.low || 0 },
    { name: "Medium", count: totals.byPriority.medium || 0 },
    { name: "High", count: totals.byPriority.high || 0 },
    { name: "Critical", count: totals.byPriority.critical || 0 },
  ];

  // 🧾 Render UI
  return (
    <div style={{ padding: 32, background: "#f7fafc", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* 🔙 Back Button */}
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "#f3f4f6",
            border: "1px solid #d1d5db",
            padding: "6px 12px",
            borderRadius: 6,
            cursor: "pointer",
            marginBottom: 16,
            fontWeight: 600,
          }}
        >
          ← Back
        </button>

        <h2 style={{ marginBottom: 6 }}>Project Performance Report</h2>
        <p style={{ color: "#556", marginBottom: 20 }}>
          This report shows all queries from Query Summary Report and their
          performance metrics by project and priority.
        </p>

        {/* 🔹 Stat Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <StatCard title="Total Queries" value={totals.total} color="#1e293b" />
          <StatCard title="Completed" value={totals.completed} color="#10b981" />
          <StatCard title="Pending" value={totals.pending} color="#f59e0b" />
          <StatCard
            title="Resolution Rate"
            value={`${totals.resolutionRate}%`}
            color="#2563eb"
          />
        </div>

        {/* 📊 Charts */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 18,
          }}
        >
          {/* Pie Chart */}
          <div style={chartBox}>
            <h4>Queries by Status</h4>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`c-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div style={chartBox}>
            <h4>Queries by Priority</h4>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 🧩 Project Breakdown */}
        <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
          <div style={chartBox}>
            <h4>Queries by Project</h4>
            <ul style={{ marginTop: 10 }}>
              {Object.entries(totals.byProject).length ? (
                Object.entries(totals.byProject).map(([project, count]) => (
                  <li
                    key={project}
                    style={{ padding: "6px 0", borderBottom: "1px dashed #eee" }}
                  >
                    <strong>{project}</strong> — {count}
                  </li>
                ))
              ) : (
                <li>No project data available</li>
              )}
            </ul>
          </div>

          <div style={chartBox}>
            <h4>Quick Summary</h4>
            <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
              <div>Total Queries: {totals.total}</div>
              <div>Completed: {totals.completed}</div>
              <div>Pending: {totals.pending}</div>
              <div>Resolution Rate: {totals.resolutionRate}%</div>
            </div>
          </div>
        </div>

        {/* 🧾 All Queries Table */}
        <div style={chartBox}>
          <h4 style={{ marginBottom: 12 }}>All Queries</h4>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: "#2563eb", color: "#fff" }}>
                  <th style={th}>#</th>
                  <th style={th}>Title</th>
                  <th style={th}>Project</th>
                  <th style={th}>Client</th>
                  <th style={th}>Status</th>
                  <th style={th}>Priority</th>
                  <th style={th}>Created On</th>
                  <th style={th}>Assigned To</th>
                </tr>
              </thead>
              <tbody>
                {queries.map((q, i) => (
                  <tr key={q.id || i} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={td}>{i + 1}</td>
                    <td style={td}>{q.title}</td>
                    <td style={td}>{q.project || "N/A"}</td>
                    <td style={td}>{q.client || "N/A"}</td>
                    <td style={td}><StatusPill status={q.status} /></td>
                    <td style={td}>{q.priority}</td>
                    <td style={td}>{q.createdOn || q.date || "—"}</td>
                    <td style={td}>{q.assignedTo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// 🧱 Components and Styles
function StatCard({ title, value, color = "#111" }) {
  return (
    <div
      style={{
        background: "#fff",
        padding: 18,
        borderRadius: 10,
        boxShadow: "0 6px 18px rgba(2,6,23,0.04)",
      }}
    >
      <div style={{ color: "#6b7280", marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

const chartBox = {
  flex: 1,
  background: "#fff",
  padding: 16,
  borderRadius: 10,
  boxShadow: "0 6px 18px rgba(2,6,23,0.04)",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left",
};

const th = {
  padding: 12,
  borderBottom: "2px solid #ddd",
  textAlign: "left",
};

const td = {
  padding: 12,
  textAlign: "left",
  borderBottom: "1px solid #f0f0f0",
};
