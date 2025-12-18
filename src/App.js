import React, { useState, useEffect } from "react";
import { Search, Clock, CheckCircle, XCircle, Folder, MessageSquare, Shield } from "lucide-react";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, Table, TableCell, TableRow, DocumentProtection } from "docx";
import { saveAs } from "file-saver";
import StatusPill from "./components/StatusPill";
import { useLocation, useNavigate } from "react-router-dom";
import QuerySummaryReport from "./pages/QuerySummaryReport";
import "./App.css";



export default function App() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedKPIModal, setSelectedKPIModal] = useState(null);
  const [filteredKPIQueries, setFilteredKPIQueries] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    project: "DMO Project",
    status: "Pending",
    priority: "medium",
    description: "",
    assignedString: "",
    uploadfile: "",
    uploadfilename: "",
    tag: "",
  });

  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Report date range
  const [reportFromDate, setReportFromDate] = useState("");
  const [reportToDate, setReportToDate] = useState("");

  // MongoDB Query Data
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Backend health / online status
  const [backendOnline, setBackendOnline] = useState(false);

  // Auto-refresh configuration (seconds). 0 = off
  const [refreshIntervalSec, setRefreshIntervalSec] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Fetch queries from MongoDB (with retries)
  const fetchQueries = async (retries = 2, delayMs = 800) => {
    setLoading(true);
    setError(null);
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch("http://localhost:5001/api/queries");
        if (!response.ok) throw new Error(`Failed to fetch queries (${response.status})`);
        const queries = await response.json();
        // Keep data as-is from API, just add displayDate for table
        const normalized = queries.map((q) => ({
          ...q,
          displayDate: q.createdOn ? new Date(q.createdOn).toLocaleString() : ""
        }));
        setData(normalized);
        setError(null);
        setLoading(false);
        return normalized;
      } catch (err) {
        console.error("Error fetching queries (attempt", attempt, "):", err);
        setError(err.message || "Failed to fetch");
        if (attempt < retries) await new Promise((r) => setTimeout(r, delayMs));
      }
    }
    setLoading(false);
    return null;
  };

  useEffect(() => {
    fetchQueries();
  }, []);

  // Poll backend /health every 10s to update online status
  const fetchHealth = async () => {
    try {
      const r = await fetch("http://localhost:5001/health");
      if (!r.ok) throw new Error("unhealthy");
      const json = await r.json();
      setBackendOnline(!!json && (json.status === "Server is running" || json.status === "Server is running"));
    } catch (err) {
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    // initial check
    fetchHealth();
    const id = setInterval(fetchHealth, 10000);
    return () => clearInterval(id);
  }, []);

  // Auto-refresh queries every N seconds when enabled
  useEffect(() => {
    if (!refreshIntervalSec || refreshIntervalSec <= 0) return undefined;
    const id = setInterval(() => {
      fetchQueries();
    }, refreshIntervalSec * 1000);
    return () => clearInterval(id);
  }, [refreshIntervalSec]);

  const [viewQuery, setViewQuery] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  const handleAddClick = () => {
    setShowAddModal(true);
  };

  const handleFormChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    // clear validation for this field
    setFormErrors((f) => ({ ...f, [field]: null }));
  };

  const handleSubmitQuery = async () => {
    console.log("App: handleSubmitQuery invoked", { formData });
    // Client-side validation
    const errors = {};
    if (!formData.title || !formData.title.toString().trim()) errors.title = "Title is required";
    if (!formData.project || !formData.project.toString().trim()) errors.project = "Project is required";
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const newQuery = {
        title: formData.title,
        project: formData.project || "Unassigned",
        status: formData.status,
        priority: formData.priority,
        description: formData.description || "",
        assigned: formData.assignedString ? formData.assignedString.split(",").map((s) => s.trim()).filter(Boolean) : [],
        uploadfile: formData.uploadfile || "",
      };

      // Post to MongoDB via API
      const response = await fetch("http://localhost:5001/api/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newQuery),
      });

      if (!response.ok) throw new Error("Failed to save query");

      const savedQuery = await response.json();

      // Prepend saved query so UI updates immediately
      const normalized = { ...savedQuery, displayDate: savedQuery.createdOn ? new Date(savedQuery.createdOn).toLocaleString() : new Date().toLocaleString() };
      setData((d) => [normalized, ...d]);

      // Best-effort refresh in background
      fetchQueries().catch(() => { });

      setFormData({ title: "", project: "DMO Project", status: "Pending", priority: "medium", description: "", assignedString: "", uploadfile: "", uploadfilename: "", tag: "" });
      setShowAddModal(false);
      alert("Query saved successfully!");
    } catch (err) {
      console.error("Error saving query:", err);
      // Add local fallback so user sees the query immediately
      try {
        const localFallback = {
          _id: `local-${Date.now()}`,
          title: formData.title,
          project: formData.project || "Unassigned",
          status: formData.status,
          priority: formData.priority,
          description: formData.description || "",
          assigned: formData.assignedString ? formData.assignedString.split(",").map((s) => s.trim()).filter(Boolean) : [],
          uploadfile: formData.uploadfile || "",
          uploadfilename: formData.uploadfilename || "",
          tag: formData.tag || "",
          displayDate: new Date().toLocaleString(),
        };
        setData((d) => [localFallback, ...d]);
        setFormData({ title: "", project: "DMO Project", status: "Pending", priority: "medium", description: "", assignedString: "", uploadfile: "", uploadfilename: "", tag: "" });
        setShowAddModal(false);
        alert("Saved locally (server unreachable). The query was added locally.");
      } catch (e) {
        console.error("Failed to add locally:", e);
        alert("Failed to save query. Make sure the server is running on port 5000.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Compute KPI values from the `data` array so cards reflect the table below
  const overallCount = data.length;

  // Monthly count: filter by current month and year using date object
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11, so November = 10

  const monthlyCount = data.filter((d) => {
    if (!d.createdOn) return false;
    try {
      const queryDate = new Date(d.createdOn);
      return queryDate.getFullYear() === currentYear && queryDate.getMonth() === currentMonth;
    } catch {
      return false;
    }
  }).length;

  const pendingCount = data.filter((d) => (d.status || "").toLowerCase() === "pending").length;
  const inProgressCount = data.filter((d) => {
    const s = (d.status || "").toLowerCase();
    return s === "in progress" || s === "in-progress" || s === "progress" || s === "working";
  }).length;
  const resolvedCount = data.filter((d) => (d.status || "").toLowerCase() === "resolved").length;
  const rejectedCount = data.filter((d) => (d.status || "").toLowerCase() === "rejected").length;

  // Download handlers for different formats
  const downloadPDF = () => {
    const exportData = getExportData();
    if (!exportData || exportData.length === 0) {
      alert("No queries match the selected filters/selection to export.");
      return;
    }
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Query Summary Report", 20, 20);
    doc.setFontSize(10);
    if (reportFromDate || reportToDate) doc.text(`From: ${reportFromDate || "-"} | To: ${reportToDate || "-"}`, 20, 30);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 40);

    const tableData = exportData.map((q) => [
      q.title,
      q.project,
      q.status,
      q.priority,
      q.displayDate || q.created,
      (q.assigned || []).join(", "),
    ]);

    const autoTableOptions = {
      head: [["Title", "Project", "Status", "Priority", "Created", "Assigned To"]],
      body: tableData,
      startY: 50,
    };

    if (typeof doc.autoTable === "function") {
      doc.autoTable(autoTableOptions);
      doc.save(`query-report-${new Date().toISOString().slice(0, 10)}.pdf`);
      return;
    }

    // dynamic import fallback for environments where the plugin isn't attached
    import("jspdf-autotable")
      .then((mod) => {
        const plugin = mod && (mod.default || mod);
        if (typeof plugin === "function") {
          plugin(doc, autoTableOptions);
        } else if (typeof doc.autoTable === "function") {
          doc.autoTable(autoTableOptions);
        } else {
          throw new Error("jspdf-autotable plugin not available");
        }
        doc.save(`query-report-${new Date().toISOString().slice(0, 10)}.pdf`);
      })
      .catch((err) => {
        console.error("PDF export error:", err);
        alert("Error exporting PDF: " + (err && err.message ? err.message : String(err)));
      });
  };

  const downloadExcel = () => {
    const exportData = getExportData();
    if (!exportData || exportData.length === 0) {
      alert("No queries match the selected filters/selection to export.");
      return;
    }
    const ws_data = [
      ["Query Summary Report"],
      [`From: ${reportFromDate || "-"} | To: ${reportToDate || "-"}`],
      [`Generated on: ${new Date().toLocaleString()}`],
      [],
      ["Title", "Project", "Status", "Priority", "Created", "Assigned To"],
      ...exportData.map((q) => [
        q.title,
        q.project,
        q.status,
        q.priority,
        q.displayDate || q.created,
        (q.assigned || []).join(", "),
      ]),
    ];
    ws['!protect'] = {
      password: "12345",      // optional, you can remove if you want no password
      selectLockedCells: true,
      selectUnlockedCells: true
    };
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Queries");
    XLSX.writeFile(wb, `query-report-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const downloadWord = () => {
    const exportData = getExportData();
    if (!exportData || exportData.length === 0) {
      alert("No queries match the selected filters/selection to export.");
      return;
    }
    const rows = [
      new TableRow({
        children: [
          new TableCell({ children: [new Paragraph("Title")] }),
          new TableCell({ children: [new Paragraph("Project")] }),
          new TableCell({ children: [new Paragraph("Status")] }),
          new TableCell({ children: [new Paragraph("Priority")] }),
          new TableCell({ children: [new Paragraph("Created")] }),
          new TableCell({ children: [new Paragraph("Assigned To")] }),
        ],
      }),
      ...exportData.map(
        (q) =>
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph(q.title)] }),
              new TableCell({ children: [new Paragraph(q.project)] }),
              new TableCell({ children: [new Paragraph(q.status)] }),
              new TableCell({ children: [new Paragraph(q.priority)] }),
              new TableCell({ children: [new Paragraph(q.displayDate || q.created)] }),
              new TableCell({ children: [new Paragraph((q.assigned || []).join(", "))] }),
            ],
          })
      ),
    ];

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: "Query Summary Report", bold: true, size: 32 }),
            new Paragraph(`From: ${reportFromDate} | To: ${reportToDate}`),
            new Paragraph(`Generated on: ${new Date().toLocaleString()}`),
            new Paragraph(""),
            new Table({ rows }),
          ],
        },
      ],
    });

    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, `query-report-${new Date().toISOString().slice(0, 10)}.docx`);
    });
  };

  // If route is /reports/query-summary, render the standalone report page
  if (location && location.pathname === "/reports/query-summary") {
    const mapped = data.map((q) => ({
      ...q,
      created: q.displayDate || q.created || (q.createdOn ? new Date(q.createdOn).toLocaleString() : ""),
    }));
    return <QuerySummaryReport queries={mapped} onBack={() => navigate(-1)} />;
  }

  // Helper: determine which queries to export
  function getExportData() {
    // If a single query is selected via the View button, export only that
    if (viewQuery) return [viewQuery];

    // If both dates are provided, try to filter by created date
    if (reportFromDate && reportToDate) {
      const from = new Date(reportFromDate);
      const to = new Date(reportToDate);
      // Normalize to end of day for 'to'
      to.setHours(23, 59, 59, 999);

      // Parse each query's createdOn field (the source from database)
      // Fall back to created if createdOn is not available
      return data.filter((q) => {
        let dateStr = q.createdOn || q.created || q.displayDate;
        if (!dateStr) return false; // exclude if no date available

        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return false; // exclude when date not parseable
        return d >= from && d <= to;
      });
    }

    // Default: return all data (user can select a specific query first to limit)
    return data;
  }

  // KPI cards
  const kpiCards = [
    { title: "Overall Queries", value: overallCount, description: "All queries combined", icon: <Folder color="#2563EB" />, bg: "#EFF6FF", type: "overall" },
    { title: "Monthly Queries", value: monthlyCount, description: "Current month queries", icon: <MessageSquare color="#3B82F6" />, bg: "#EEF2FF", type: "monthly" },
    { title: "Pending Queries", value: pendingCount, description: "Queries still pending", icon: <Clock color="#F97316" />, bg: "#FFF7ED", type: "pending" },
    { title: "In Progress Queries", value: inProgressCount, description: "Currently being worked on", icon: <Clock color="#EAB308" />, bg: "#FEFCE8", type: "inProgress" },
    { title: "Resolved Queries", value: resolvedCount, description: "Successfully closed", icon: <CheckCircle color="#22C55E" />, bg: "#ECFDF5", type: "resolved" },
    { title: "Rejected Queries", value: rejectedCount, description: "Declined queries", icon: <XCircle color="#EF4444" />, bg: "#FEF2F2", type: "rejected" },
  ];

  // Handle KPI card click
  const handleKPICardClick = (type) => {
    let filtered = [];

    if (type === "overall") {
      filtered = data;
    } else if (type === "monthly") {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth(); // 0-11
      // Robustly compare year/month by parsing the date instead of relying on string format
      filtered = data.filter((q) => {
        if (!q.createdOn) return false;
        // Try standard Date parsing first (handles ISO strings)
        const parsed = new Date(q.createdOn);
        if (!isNaN(parsed.getTime())) {
          return parsed.getFullYear() === currentYear && parsed.getMonth() === currentMonth;
        }

        // Fallback: handle common localized formats like 'DD/MM/YYYY' or 'DD-MM-YYYY'
        const s = String(q.createdOn || "").trim();
        const parts = s.split(/[\/\-\.]/).map((p) => p.trim());
        if (parts.length === 3) {
          // detect if format is DD/MM/YYYY (common en-GB)
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          if (!isNaN(year) && !isNaN(month)) {
            return year === currentYear && month === currentMonth;
          }
        }

        return false;
      });
    } else if (type === "pending") {
      filtered = data.filter((q) => q.status?.toLowerCase() === "pending");
    } else if (type === "inProgress") {
      filtered = data.filter((q) => q.status?.toLowerCase() === "in progress" || q.status?.toLowerCase() === "in-progress" || q.status?.toLowerCase() === "working");
    } else if (type === "resolved") {
      filtered = data.filter((q) => q.status?.toLowerCase() === "resolved" || q.status?.toLowerCase() === "completed");
    } else if (type === "rejected") {
      filtered = data.filter((q) => q.status?.toLowerCase() === "rejected" || q.status?.toLowerCase() === "declined");
    }

    setFilteredKPIQueries(filtered);
    setSelectedKPIModal(type);
  };

  return (
    <div style={{
      fontFamily: "Inter, sans-serif",
      background: isDarkMode ? "#1a1a1a" : "#f9fafb",
      color: isDarkMode ? "#ffffff" : "#000000",
      minHeight: "100vh"
    }}>

      {/* ===== HEADER ===== */}
      <div style={{
        background: isDarkMode ? "#2d2d2d" : "#fff",
        borderBottom: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
        padding: "12px 40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            display: "flex",
            height: 40,
            width: 40,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 8,
            background: isDarkMode ? "#3d3d3d" : "#eef2ff"
          }}>
            <Shield size={20} color={isDarkMode ? "#ffffff" : "#1e40af"} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: isDarkMode ? "#ffffff" : "#1e1e2f" }}>TechSupport</h1>
            <p style={{ margin: 0, fontSize: "12px", color: isDarkMode ? "#cccccc" : "#6b7280" }}>User-Portal</p>
          </div>
        </div>

        {/* DARK MODE TOGGLE BUTTON */}
        <button
          onClick={toggleDarkMode}
          style={{
            background: isDarkMode ? "#4f46e5" : "#fbbf24",
            border: "none",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            cursor: "pointer",
            fontSize: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          }}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? "🌙" : "☀️"}
        </button>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{ padding: "25px 40px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", gap: "25px", alignItems: "flex-start" }}>

          {/* ===== LEFT SECTION ===== */}
          <div style={{ flex: 3 }}>
            {/* KPI CARDS */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "15px", marginBottom: "12px" }}>
              {kpiCards.map((card, i) => (
                <div
                  key={i}
                  onClick={() => handleKPICardClick(card.type)}
                  style={{
                    background: isDarkMode ? "#2d2d2d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    borderRadius: "12px",
                    border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
                    flex: "1 1 220px",
                    minWidth: "200px",
                    maxWidth: "250px",
                    padding: "16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.1)";
                    e.currentTarget.style.transform = "translateY(-4px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: "14px", fontWeight: 600, color: isDarkMode ? "#ffffff" : "#374151", marginBottom: "4px" }}>{card.title}</h4>
                    <p style={{ fontSize: "12px", color: isDarkMode ? "#cccccc" : "#6b7280", marginBottom: "6px" }}>{card.description}</p>
                    <span style={{ fontSize: "22px", fontWeight: 700, color: isDarkMode ? "#ffffff" : "#000000" }}>{card.value}</span>
                  </div>
                  <div style={{ background: card.bg, borderRadius: "50%", padding: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {card.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* Query Management Section */}
            <h2 style={{ fontSize: "22px", fontWeight: 700, marginTop: 0, marginBottom: "4px", color: isDarkMode ? "#ffffff" : "#000000" }}>Query Management</h2>
            <p style={{ color: isDarkMode ? "#cccccc" : "#6b7280", marginBottom: "20px" }}>List of all your submitted queries.</p>

            {/* Filters Section */}
            <div
              style={{
                background: isDarkMode ? "#2d2d2d" : "#fff",
                color: isDarkMode ? "#ffffff" : "#000000",
                border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
                padding: "16px 18px",
                borderRadius: "12px",
                marginBottom: "20px",
                position: "sticky",
                top: "20px",
                zIndex: 20,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "12px", color: isDarkMode ? "#ffffff" : "#000000" }}>Filters & Search</h4>
                <button
                  onClick={handleAddClick}
                  style={{
                    background: "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 16px",
                    cursor: "pointer",
                    fontWeight: 500,
                    fontSize: "14px",
                  }}
                >
                  + New Query
                </button>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ flex: 2.2, position: "relative" }}>
                  <Search size={16} style={{ position: "absolute", top: "10px", left: "10px", color: isDarkMode ? "#888" : "#9ca3af" }} />
                  <input
                    type="text"
                    placeholder="Search queries..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: "50%",
                      padding: "8px 8px 8px 30px",
                      borderRadius: "8px",
                      border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                      fontSize: "14px",
                      background: isDarkMode ? "#3d3d3d" : "#fff",
                      color: isDarkMode ? "#ffffff" : "#000000",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Queries Table */}
            <div
              style={{
                background: isDarkMode ? "#2d2d2d" : "#fff",
                color: isDarkMode ? "#ffffff" : "#000000",
                border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
                borderRadius: "12px",
                padding: "16px 18px",
              }}
            >
              <h4 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "12px", color: isDarkMode ? "#ffffff" : "#000000" }}>Queries ({data.length})</h4>

              {loading && <p style={{ color: isDarkMode ? "#cccccc" : "#6b7280" }}>Loading queries...</p>}
              {error && (
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                  <p style={{ color: "#dc2626", margin: 0 }}>Error: {error}</p>
                  <button onClick={() => fetchQueries()} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer" }}>Retry</button>
                </div>
              )}

              {!loading && data.length === 0 && (
                <p style={{ color: isDarkMode ? "#cccccc" : "#6b7280", textAlign: "center", padding: "20px" }}>No queries yet. Click "+ New Query" to create one.</p>
              )}

              {!loading && data.length > 0 && (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                  <thead>
                    <tr style={{ textAlign: "left", color: isDarkMode ? "#cccccc" : "#6b7280", borderBottom: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb" }}>
                      <th style={{ ...th, color: isDarkMode ? "#cccccc" : "#6b7280" }}>Title</th>
                      <th style={{ ...th, color: isDarkMode ? "#cccccc" : "#6b7280" }}>Project</th>
                      <th style={{ ...th, color: isDarkMode ? "#cccccc" : "#6b7280" }}>Status</th>
                      <th style={{ ...th, color: isDarkMode ? "#cccccc" : "#6b7280" }}>Created</th>
                      <th style={{ ...th, color: isDarkMode ? "#cccccc" : "#6b7280" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data
                      .filter((row) => {
                        const search = searchQuery.toLowerCase();
                        return (
                          row.title.toLowerCase().includes(search) ||
                          row.project.toLowerCase().includes(search)
                        );
                      })
                      .map((row, i) => (
                        <tr key={row._id || row.id || i} style={{ borderBottom: isDarkMode ? "1px solid #444" : "1px solid #f3f4f6" }}>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#374151" }}>{row.title}</td>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#374151" }}>
                            <span style={pill("#e0e7ff", "#3730a3")}>{row.project}</span>
                          </td>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#374151" }}>
                            <StatusPill status={row.status} />
                          </td>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#374151" }}>{row.displayDate || row.created}</td>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#374151" }}>
                            <button onClick={() => setViewQuery(row)} style={{ background: "none", border: "none", color: "#2563eb", cursor: "pointer", fontWeight: 500 }}>View</button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* ===== RIGHT REPORT SECTION ===== */}
          <div style={{ flex: 1, minWidth: "250px" }}>
            {/* Contact Support Box */}
            <div
              style={{
                background: isDarkMode ? "#2d2d2d" : "#fff",
                color: isDarkMode ? "#ffffff" : "#000000",
                border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
                borderRadius: "12px",
                padding: "14px 16px",
                marginBottom: "16px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
              }}
            >
              <h4 style={{ margin: 0, marginBottom: "6px", fontSize: "15px", fontWeight: 600, color: isDarkMode ? "#ffffff" : "#000000" }}>📞 Contact Support</h4>
              <p style={{ margin: 0, color: isDarkMode ? "#cccccc" : "#555", fontSize: "13px", marginBottom: "8px" }}>
                Need help? Reach out to our support team anytime.
              </p>
              <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: isDarkMode ? "#ffffff" : "#000000" }}>
                <strong>Email:</strong> support@techportal.com
              </p>
            </div>

            <h3 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "15px", color: isDarkMode ? "#ffffff" : "#000000" }}>Reports & Export</h3>
            <p style={{ fontSize: "13px", color: isDarkMode ? "#cccccc" : "#6b7280", marginBottom: "20px" }}>Generate detailed reports and export data for analysis and audit purposes.</p>

            {/* Generate New Report Section */}
            <div style={{
              background: isDarkMode ? "#2d2d2d" : "#fff",
              color: isDarkMode ? "#ffffff" : "#000000",
              borderRadius: "12px",
              border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
              padding: "18px",
              marginBottom: "20px"
            }}>
              <h4 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "12px", color: isDarkMode ? "#ffffff" : "#000000" }}>Generate New Report</h4>

              {/* Query Summary Report */}
              <div style={{
                background: isDarkMode ? "#3d3d3d" : "#f9fafb",
                color: isDarkMode ? "#ffffff" : "#000000",
                borderRadius: "10px",
                border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                padding: "14px",
                marginBottom: "16px",
                cursor: "default",
                transition: "none"
              }}
              >
                <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "20px", marginRight: "10px" }}>📊</span>
                  <div>
                    <h5 style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: isDarkMode ? "#ffffff" : "#374151" }}>Query Summary Report</h5>
                    <p style={{ margin: 0, fontSize: "12px", color: isDarkMode ? "#cccccc" : "#6b7280" }}></p>
                  </div>
                </div>
              </div>

              {/* Date Range Inputs */}
              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontWeight: 600, fontSize: "13px", color: isDarkMode ? "#ffffff" : "#000000" }}>From Date</label>
                <input
                  type="date"
                  value={reportFromDate}
                  onChange={(e) => setReportFromDate(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "6px",
                    border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                    fontSize: "13px",
                    boxSizing: "border-box",
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                  }}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "4px", fontWeight: 600, fontSize: "13px", color: isDarkMode ? "#ffffff" : "#000000" }}>To Date</label>
                <input
                  type="date"
                  value={reportToDate}
                  onChange={(e) => setReportToDate(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "6px",
                    border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                    fontSize: "13px",
                    boxSizing: "border-box",
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                  }}
                />
              </div>

              {/* Export Options */}
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "13px", color: isDarkMode ? "#ffffff" : "#000000" }}>Export As</label>
                <div style={{ display: "flex", gap: "8px", flexDirection: "column" }}>
                  <button
                    onClick={downloadPDF}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                      background: isDarkMode ? "#3d3d3d" : "#fff",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 500,
                      color: isDarkMode ? "#ffffff" : "#374151",
                      transition: "all 0.2s",
                    }}
                    onMouseOver={(e) => { e.target.style.background = isDarkMode ? "#4d4d4d" : "#f3f4f6"; }}
                    onMouseOut={(e) => { e.target.style.background = isDarkMode ? "#3d3d3d" : "#fff"; }}
                  >
                    📄 PDF
                  </button>
                  <button
                    onClick={downloadExcel}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                      background: isDarkMode ? "#3d3d3d" : "#fff",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 500,
                      color: isDarkMode ? "#ffffff" : "#374151",
                      transition: "all 0.2s",
                    }}
                    onMouseOver={(e) => { e.target.style.background = isDarkMode ? "#4d4d4d" : "#f3f4f6"; }}
                    onMouseOut={(e) => { e.target.style.background = isDarkMode ? "#3d3d3d" : "#fff"; }}
                  >
                    📊 Excel
                  </button>
                  <button
                    onClick={downloadWord}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "6px",
                      border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                      background: isDarkMode ? "#3d3d3d" : "#fff",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 500,
                      color: isDarkMode ? "#ffffff" : "#374151",
                      transition: "all 0.2s",
                    }}
                    onMouseOver={(e) => { e.target.style.background = isDarkMode ? "#4d4d4d" : "#f3f4f6"; }}
                    onMouseOut={(e) => { e.target.style.background = isDarkMode ? "#3d3d3d" : "#fff"; }}
                  >
                    📝 Word
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Query Modal (simplified) */}
        {showAddModal && (
          <div style={{ position: "fixed", inset: 0, background: isDarkMode ? "rgba(0,0,0,0.8)" : "rgba(243,244,246,0.9)", zIndex: 2000, overflowY: "auto" }}>
            <div style={{ maxWidth: 700, margin: "24px auto", background: isDarkMode ? "#2d2d2d" : "#fff", color: isDarkMode ? "#ffffff" : "#000000", borderRadius: 12, padding: 24, boxShadow: "0 10px 40px rgba(15,23,42,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <button onClick={() => setShowAddModal(false)} style={{ background: "transparent", border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db", padding: "8px 12px", borderRadius: 8, cursor: "pointer", fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>← Back</button>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: isDarkMode ? "#ffffff" : "#000000" }}>Add</h2>
                  <p style={{ margin: 0, color: isDarkMode ? "#cccccc" : "#6b7280", fontSize: 13 }}>Add a new query</p>
                </div>
              </div>

              <div style={{ marginTop: 8 }}>
                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleFormChange("title", e.target.value)}
                  placeholder="Enter query title"
                  style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 8,
                    border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                    fontSize: 14,
                    boxSizing: "border-box",
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    marginBottom: 12,
                  }}
                />

                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>Project Name</label>
                <select
                  value={formData.project || "DMO Project"}
                  onChange={(e) => handleFormChange("project", e.target.value)}
                  style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 8,
                    border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                    fontSize: 14,
                    boxSizing: "border-box",
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    marginBottom: 12,
                  }}
                >
                  <option value="DMO Project">DMO Project</option>
                  <option value="WMC">WMC</option>
                  <option value="Bamboo">Bamboo</option>
                  <option value="ARMS">ARMS</option>
                  <option value="moli">moli</option>
                  <option value="TEST">TEST</option>
                  <option value="Ex employee">Ex employee</option>
                  <option value="real eastate">real eastate</option>
                  <option value="DMO">DMO</option>
                  <option value="Tech Support">Tech Support</option>
                  <option value="xyz">xyz</option>
                  <option value="hig">hig</option>
                  <option value="kk">kk</option>
                </select>

                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>Status</label>
                <select
                  value={formData.status || "Pending"}
                  onChange={(e) => handleFormChange("status", e.target.value)}
                  style={{
                    width: "100%",
                    padding: 10,
                    borderRadius: 8,
                    border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                    fontSize: 14,
                    boxSizing: "border-box",
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    marginBottom: 12,
                  }}
                >
                  <option value="Pending">Pending</option>
                </select>

                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>Description</label>
                <textarea
                  value={formData.description || ""}
                  onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))}
                  placeholder="Describe the query"
                  rows={6}
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 8,
                    border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                    fontSize: 14,
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    boxSizing: "border-box",
                    marginBottom: 12,
                  }}
                />

                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>Tag</label>
                <input
                  type="text"
                  value={formData.tag || ""}
                  onChange={(e) => setFormData(f => ({ ...f, tag: e.target.value }))}
                  placeholder="Add bug, Error, Any Query"
                  style={{
                    width: "100%",
                    padding: 12,
                    borderRadius: 8,
                    border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                    fontSize: 14,
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    boxSizing: "border-box",
                    marginBottom: 12,
                  }}
                />

                <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: isDarkMode ? "#ffffff" : "#000000" }}>Upload File</label>
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files && e.target.files[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      handleFormChange("uploadfile", reader.result);
                      handleFormChange("uploadfilename", f.name);
                    };
                    reader.readAsDataURL(f);
                  }}
                  style={{ width: "100%", marginBottom: 6 }}
                />
                {formData.uploadfile && (
                  <div style={{ marginTop: 8, padding: 12, background: isDarkMode ? "#3d3d3d" : "#f3f4f6", borderRadius: 8, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 24 }}>📎</span>
                    <div>
                      <div style={{ fontWeight: 600, color: isDarkMode ? "#ffffff" : "#000000" }}>File uploaded</div>
                      <div style={{ fontSize: 12, color: isDarkMode ? "#a0a0a0" : "#6b7280" }}>{formData.uploadfilename}</div>
                    </div>
                  </div>
                )}

                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 6 }}>
                  <button type="button" onClick={handleSubmitQuery} disabled={submitting} style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: submitting ? "#93c5fd" : "#2563eb", color: "#fff", cursor: submitting ? "not-allowed" : "pointer", fontWeight: 600 }}>
                    {submitting ? "Adding..." : (isEditing ? "Save" : "Submit")}
                  </button>
                  <button onClick={() => { setIsEditing(!isEditing); }} style={{ padding: "10px 16px", borderRadius: 8, border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db", background: isDarkMode ? "#3d3d3d" : "#fff", cursor: "pointer", color: isDarkMode ? "#ffffff" : "#000000" }}>
                    Edit
                  </button>
                  <button onClick={() => setShowAddModal(false)} style={{ padding: "10px 16px", borderRadius: 8, border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db", background: isDarkMode ? "#3d3d3d" : "#fff", cursor: "pointer", color: isDarkMode ? "#ffffff" : "#000000" }}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Query - full screen details page */}
        {viewQuery && (
          <div style={{ position: "fixed", inset: 0, background: isDarkMode ? "rgba(0,0,0,0.8)" : "rgba(243,244,246,0.9)", zIndex: 2000, overflowY: "auto" }}>
            <div style={{ maxWidth: 1000, margin: "32px auto", background: isDarkMode ? "#2d2d2d" : "#fff", color: isDarkMode ? "#ffffff" : "#000000", borderRadius: 12, padding: 24, boxShadow: "0 8px 30px rgba(15, 23, 42, 0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <button
                  onClick={() => setViewQuery(null)}
                  style={{
                    background: "transparent",
                    border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db",
                    padding: "8px 12px",
                    borderRadius: 8,
                    cursor: "pointer",
                    fontSize: 14,
                    color: isDarkMode ? "#ffffff" : "#000000",
                  }}
                >
                  ← Back
                </button>
                <div>
                  {!isEditing ? (
                    <>
                      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: isDarkMode ? "#ffffff" : "#000000" }}>{viewQuery.title}</h2>
                      <p style={{ margin: 0, color: isDarkMode ? "#cccccc" : "#6b7280" }}>Project: <strong style={{ color: isDarkMode ? "#ffffff" : "#374151" }}>{viewQuery.project}</strong></p>
                    </>
                  ) : (
                    <>
                      <input
                        value={editForm?.title || ""}
                        onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                        style={{
                          fontSize: 22,
                          fontWeight: 700,
                          padding: 6,
                          borderRadius: 6,
                          border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                          background: isDarkMode ? "#3d3d3d" : "#fff",
                          color: isDarkMode ? "#ffffff" : "#000000",
                        }}
                      />
                      <p style={{ margin: "6px 0 0 0", color: isDarkMode ? "#cccccc" : "#6b7280" }}>Project: <input
                        value={editForm?.project || ""}
                        onChange={(e) => setEditForm((f) => ({ ...f, project: e.target.value }))}
                        style={{
                          padding: 6,
                          borderRadius: 6,
                          border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                          background: isDarkMode ? "#3d3d3d" : "#fff",
                          color: isDarkMode ? "#ffffff" : "#000000",
                        }}
                      /></p>
                    </>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 18 }}>
                <div style={{ background: isDarkMode ? "#3d3d3d" : "#fafafa", padding: 16, borderRadius: 8 }}>
                  <h4 style={{ margin: "0 0 8px 0", fontSize: 14, fontWeight: 700, color: isDarkMode ? "#ffffff" : "#000000" }}>Status</h4>
                  <p style={{ margin: 0, color: isDarkMode ? "#ffffff" : "#000000" }}>Pending</p>
                </div>

                <div style={{ background: isDarkMode ? "#3d3d3d" : "#fafafa", padding: 16, borderRadius: 8 }}>
                  <h4 style={{ margin: "0 0 8px 0", fontSize: 14, fontWeight: 700, color: isDarkMode ? "#ffffff" : "#000000" }}>Created</h4>
                  <p style={{ margin: 0, color: isDarkMode ? "#ffffff" : "#000000" }}>{viewQuery.created}</p>
                </div>
              </div>

              <div style={{ marginTop: 20 }}>
                <h3 style={{ margin: "0 0 8px 0", color: isDarkMode ? "#ffffff" : "#000000" }}>Description</h3>
                <div style={{ background: isDarkMode ? "#3d3d3d" : "#fff", border: isDarkMode ? "1px solid #555" : "1px solid #e6eefc", padding: 14, borderRadius: 8, minHeight: 120 }}>
                  {!isEditing ? (
                    <p style={{ margin: 0, color: isDarkMode ? "#ffffff" : "#374151" }}>{viewQuery.description || "No additional details provided."}</p>
                  ) : (
                    <textarea
                      value={editForm.description || ""}
                      onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                      style={{
                        width: "100%",
                        minHeight: 120,
                        padding: 8,
                        borderRadius: 6,
                        border: isDarkMode ? "1px solid #555" : "1px solid #e5e7eb",
                        background: isDarkMode ? "#4d4d4d" : "#fff",
                        color: isDarkMode ? "#ffffff" : "#000000",
                      }}
                    />
                  )}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
                {!isEditing ? (
                  <>
                    <button onClick={() => { setEditForm({ ...viewQuery, assignedString: (viewQuery.assigned || []).join(", ") }); setIsEditing(true); }} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #2563eb", background: "#2563eb", color: "#fff", cursor: "pointer" }}>Edit</button>
                    <button onClick={() => setViewQuery(null)} style={{ padding: "8px 14px", borderRadius: 8, border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db", background: isDarkMode ? "#3d3d3d" : "#fff", cursor: "pointer", color: isDarkMode ? "#ffffff" : "#000000" }}>Close</button>
                  </>
                ) : (
                  <>
                    <button onClick={async () => {
                      // Save edits to backend
                      try {
                        const payload = {
                          title: editForm.title,
                          project: editForm.project,
                          status: editForm.status,
                          priority: editForm.priority,
                          description: editForm.description || "",
                          assigned: editForm.assignedString ? editForm.assignedString.split(",").map(s => s.trim()).filter(Boolean) : [],
                        };

                        const id = editForm._id || editForm.id;
                        if (!id) throw new Error("Missing query id");

                        const res = await fetch(`http://localhost:5000/api/queries/${id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(payload),
                        });

                        if (!res.ok) throw new Error(`Failed to update (${res.status})`);
                        const updated = await res.json();

                        // Update local state with server response
                        setData(prev => prev.map(d => (d._id === updated._id || d.id === updated._id ? updated : d)));
                        setViewQuery(updated);
                        setIsEditing(false);
                        setEditForm(null);
                      } catch (err) {
                        console.error("Save edit error", err);
                        alert("Could not save changes: " + (err.message || err));
                      }
                    }} style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#059669", color: "#fff", cursor: "pointer" }}>Save</button>
                    <button onClick={() => { setIsEditing(false); setEditForm(null); }} style={{ padding: "8px 14px", borderRadius: 8, border: isDarkMode ? "1px solid #555" : "1px solid #d1d5db", background: isDarkMode ? "#3d3d3d" : "#fff", cursor: "pointer", color: isDarkMode ? "#ffffff" : "#000000" }}>Cancel</button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* KPI Modal - Shows filtered queries when KPI card clicked */}
        {selectedKPIModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 2000,
            }}
            onClick={() => setSelectedKPIModal(null)}
          >
            <div
              style={{
                background: isDarkMode ? "#2d2d2d" : "white",
                color: isDarkMode ? "#ffffff" : "#000000",
                borderRadius: "12px",
                padding: "24px",
                maxWidth: "900px",
                width: "90%",
                maxHeight: "80vh",
                overflowY: "auto",
                boxShadow: "0 20px 25px rgba(0, 0, 0, 0.15)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 600, color: isDarkMode ? "#ffffff" : "#1f2937" }}>
                  {selectedKPIModal === "overall" && `Overall Queries (${filteredKPIQueries.length})`}
                  {selectedKPIModal === "monthly" && `Monthly Queries (${filteredKPIQueries.length})`}
                  {selectedKPIModal === "pending" && `Pending Queries (${filteredKPIQueries.length})`}
                  {selectedKPIModal === "inProgress" && `In Progress Queries (${filteredKPIQueries.length})`}
                  {selectedKPIModal === "resolved" && `Resolved Queries (${filteredKPIQueries.length})`}
                  {selectedKPIModal === "rejected" && `Rejected Queries (${filteredKPIQueries.length})`}
                </h2>
                <button
                  onClick={() => setSelectedKPIModal(null)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "24px",
                    cursor: "pointer",
                    color: isDarkMode ? "#ffffff" : "#6b7280",
                    padding: "0",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Modal Content - Table */}
              {filteredKPIQueries.length > 0 ? (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                    <thead>
                      <tr style={{ borderBottom: isDarkMode ? "2px solid #444" : "2px solid #e5e7eb", background: isDarkMode ? "#3d3d3d" : "#f9fafb" }}>
                        <th style={{ ...th, textAlign: "left", color: isDarkMode ? "#ffffff" : "#000000" }}>#</th>
                        <th style={{ ...th, textAlign: "left", color: isDarkMode ? "#ffffff" : "#000000" }}>Title</th>
                        <th style={{ ...th, textAlign: "left", color: isDarkMode ? "#ffffff" : "#000000" }}>Project</th>
                        <th style={{ ...th, textAlign: "center", color: isDarkMode ? "#ffffff" : "#000000" }}>Status</th>
                        <th style={{ ...th, textAlign: "center", color: isDarkMode ? "#ffffff" : "#000000" }}>Priority</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredKPIQueries.map((query, idx) => (
                        <tr key={query._id || idx} style={{ borderBottom: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb", transition: "background 0.2s" }}>
                          <td style={{ ...td, fontWeight: 600, color: isDarkMode ? "#ffffff" : "#1f2937" }}>{idx + 1}</td>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#000000" }}>{query.title || "N/A"}</td>
                          <td style={{ ...td, color: isDarkMode ? "#ffffff" : "#000000" }}>
                            <span style={{ ...pill("#dbeafe", "#0369a1") }}>
                              {query.project || "General"}
                            </span>
                          </td>
                          <td style={{ ...td, textAlign: "center" }}>
                            <StatusPill status={query.status} />
                          </td>
                          <td style={{ ...td, textAlign: "center" }}>
                            <span
                              style={{
                                ...pill(
                                  getPriorityColor(query.priority).bg,
                                  getPriorityColor(query.priority).text
                                ),
                              }}
                            >
                              {query.priority || "Low"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "40px", color: isDarkMode ? "#cccccc" : "#6b7280" }}>
                  <p style={{ fontSize: "16px", margin: "0" }}>No queries found</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== STYLES ===== */
const th = { padding: "10px", fontWeight: 600, fontSize: "13px" };
const td = { padding: "10px" };
const pill = (bg, color) => ({ background: bg, color, borderRadius: "9999px", padding: "2px 8px", fontSize: "12px", fontWeight: 500 });

function getPriorityColor(priority) {
  switch (priority) {
    case "critical":
      return { bg: "#fee2e2", text: "#b91c1c" };
    case "medium":
      return { bg: "#fef9c3", text: "#a16207" };
    case "high":
      return { bg: "#fef3c7", text: "#92400e" };
    default:
      return { bg: "#e0f2fe", text: "#075985" };
  }
}

