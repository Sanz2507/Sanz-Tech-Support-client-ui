import React, { useState } from "react";
import StatusPill from "../components/StatusPill";
import { upload } from "@testing-library/user-event/dist/upload";

export default function Queries() {
  const [queries, setQueries] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [format, setFormat] = useState("PDF");
  const [viewQuery, setViewQuery] = useState(null);
  const [quickAddStatus, setQuickAddStatus] = useState("pending");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", uploadfile: "", uploadfilename: "", tag: "" });
  const [editingId, setEditingId] = useState(null);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleAddQuery = () => {
    setShowAddForm(true);
    setEditingId(null);
    setFormData({ title: "", description: "", uploadfile: "" });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = () => {
    if (!formData.title.trim()) {
      alert("Please enter a query title");
      return;
    }
    
    if (editingId) {
      // Edit existing query
      setQueries(queries.map(q => q.id === editingId ? { ...q, ...formData } : q));
    } else {
      // Add new query
      const newQuery = {
        id: Date.now(),
        title: formData.title,
        project: "Unassigned",
        description: formData.description,
        uploadfile: formData.uploadfile,
        status: "pending",
        priority: "Medium",
        assigned: "—",
      };
      setQueries([newQuery, ...queries]);
    }
    
    setShowAddForm(false);
    setFormData({ title: "", description: "", screenshot: "" });
  };

  const handleEditQuery = (query) => {
    setEditingId(query.id);
    setFormData({ 
      title: query.title, 
      description: query.description || "", 
      screenshot: query.screenshot || "" 
    });
    setShowAddForm(true);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setFormData({ title: "", description: "", uploadfile: "" });
  };

  // Helper to map status -> pill colors (match KPI icon colors)
  const getStatusColors = (s) => {
    const status = (s || "").toString().toLowerCase();
    if (status === "pending") return { bg: "#FFF7ED", color: "#F97316" };
    if (status === "in progress" || status === "in-progress" || status === "working") return { bg: "#FEFCE8", color: "#EAB308" };
    if (status === "resolved" || status === "completed") return { bg: "#ECFDF5", color: "#22C55E" };
    if (status === "rejected" || status === "declined") return { bg: "#FEF2F2", color: "#EF4444" };
    return { bg: "#F3F4F6", color: "#374151" };
  };

  const pillStyle = (bg, color) => ({ background: bg, color, borderRadius: 9999, padding: "4px 10px", fontSize: 12, fontWeight: 500, display: "inline-block" });

  return (
    <div style={{
      padding: "30px",
      background: isDarkMode ? "#1a1a1a" : "#f9fafb",
      color: isDarkMode ? "white" : "black",
      minHeight: "100vh",
      fontFamily: "Inter, sans-serif",
    }}>
      
      {/* SIMPLE DARK MODE TOGGLE - TOP RIGHT */}
      <div style={{ position: "fixed", top: "20px", right: "20px", zIndex: 1000 }}>
        <button
          onClick={toggleDarkMode}
          style={{
            background: isDarkMode ? "#4f46e5" : "#fbbf24",
            border: "none",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            cursor: "pointer",
            fontSize: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
          }}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? "🌙" : "☀️"}
        </button>
      </div>

      <h2 style={{ marginBottom: "5px" }}>Query Management</h2>
      <p style={{ color: isDarkMode ? "#ccc" : "#555", marginBottom: "20px" }}>
        Track and manage all support queries across projects.
      </p>

      <div style={{ display: "flex", alignItems: "flex-start", gap: "25px", flexWrap: "wrap" }}>
        {/* LEFT SIDE */}
        <div style={{ flex: "1 1 65%" }}>
          <div style={{
            background: isDarkMode ? "#2d2d2d" : "#fff",
            color: isDarkMode ? "white" : "black",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
            marginBottom: "20px",
            border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <input
                type="text"
                placeholder="🔍 Search queries..."
                style={{
                  padding: "8px",
                  borderRadius: "8px",
                  border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                  background: isDarkMode ? "#3d3d3d" : "#fff",
                  color: isDarkMode ? "white" : "black",
                }}
              />
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <select 
                  value={quickAddStatus} 
                  onChange={(e) => setQuickAddStatus(e.target.value)} 
                  style={{ 
                    padding: 8, 
                    borderRadius: 8, 
                    border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                    background: isDarkMode ? "#3d3d3d" : "#fff",
                    color: isDarkMode ? "white" : "black",
                  }}
                >
                  <option value="pending">Pending</option>
                  <option value="in progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <button
                  onClick={handleAddQuery}
                  style={{
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 16px",
                    cursor: "pointer",
                  }}
                >
                  + New Query
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div style={{
            background: isDarkMode ? "#2d2d2d" : "#fff",
            color: isDarkMode ? "white" : "black",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
            border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
          }}>
            <h4 style={{ marginBottom: "10px" }}>Queries ({queries.length})</h4>
            {queries.length === 0 ? (
              <p style={{ color: isDarkMode ? "#999" : "#777" }}>No queries yet.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: isDarkMode ? "#3d3d3d" : "#f1f5f9" }}>
                    <th style={{ padding: "8px" }}>Title</th>
                    <th style={{ padding: "8px" }}>Project</th>
                    <th style={{ padding: "8px" }}>Status</th>
                    <th style={{ padding: "8px" }}>Priority</th>
                    <th style={{ padding: "8px" }}>Assigned</th>
                    <th style={{ padding: "8px" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {queries.map((q) => (
                    <tr key={q.id}>
                      <td style={{ padding: "8px" }}>{q.title}</td>
                      <td style={{ padding: "8px" }}>{q.project}</td>
                      <td style={{ padding: "8px" }}>
                        <StatusPill status={q.status} />
                      </td>
                      <td style={{ padding: "8px" }}>{q.priority}</td>
                      <td style={{ padding: "8px" }}>{q.assigned}</td>
                      <td style={{ padding: "8px" }}>
                        <button
                          onClick={() => setViewQuery(q)}
                          style={{
                            color: "#2563eb",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                          }}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div style={{ flex: "1 1 30%", minWidth: "300px" }}>
          {/* Contact Box */}
          <div style={{
            background: isDarkMode ? "#2d2d2d" : "#fff",
            color: isDarkMode ? "white" : "black",
            border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "20px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
            position: "sticky",
            top: "20px",
            alignSelf: "flex-start",
            zIndex: 20,
          }}>
            <h4 style={{ marginBottom: "6px" }}>📞 Contact Support</h4>
            <p style={{ fontSize: "14px", color: isDarkMode ? "#ccc" : "#555", marginBottom: "10px" }}>
              Need help with your queries? Get in touch with our support team.
            </p>
            <p style={{ fontSize: "14px" }}>
              <strong>Email:</strong> support@techportal.com
            </p>
            <p style={{ fontSize: "14px" }}>
              <strong>Phone:</strong> +91 98765 43210
            </p>
          </div>

          {/* Reports Section */}
          <div style={{
            background: isDarkMode ? "#2d2d2d" : "#fff",
            color: isDarkMode ? "white" : "black",
            border: isDarkMode ? "1px solid #444" : "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}>
            <h3 style={{ marginBottom: "8px" }}>📊 Reports & Export</h3>
            <p style={{ fontSize: "14px", color: isDarkMode ? "#ccc" : "#555" }}>
              Generate detailed reports and export data for analysis and audits.
            </p>

            <label style={{ fontSize: "14px" }}>From Date</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              style={{
                width: "100%",
                marginBottom: "10px",
                padding: "8px",
                borderRadius: "8px",
                border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                background: isDarkMode ? "#3d3d3d" : "#fff",
                color: isDarkMode ? "white" : "black",
              }}
            />

            <label style={{ fontSize: "14px" }}>To Date</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              style={{
                width: "100%",
                marginBottom: "10px",
                padding: "8px",
                borderRadius: "8px",
                border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                background: isDarkMode ? "#3d3d3d" : "#fff",
                color: isDarkMode ? "white" : "black",
              }}
            />

            <label style={{ fontSize: "14px" }}>Export As</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              style={{
                width: "100%",
                marginBottom: "10px",
                padding: "8px",
                borderRadius: "8px",
                border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                background: isDarkMode ? "#3d3d3d" : "#fff",
                color: isDarkMode ? "white" : "black",
              }}
            >
              <option value="PDF">PDF</option>
              <option value="Excel">Excel</option>
              <option value="Word">Word</option>
            </select>

            <button
              style={{
                width: "100%",
                padding: "10px",
                background: "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Generate Report
            </button>
          </div>
        </div>
      </div>

      {/* Add New Query Form Modal */}
      {showAddForm && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ 
            background: isDarkMode ? "#2d2d2d" : "#fff", 
            color: isDarkMode ? "#ffffff" : "#000000", 
            borderRadius: "12px", 
            padding: "30px", 
            width: "90%",
            maxWidth: "500px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
          }}>
            <h2 style={{ marginTop: 0, marginBottom: "20px" }}>Add New Query</h2>
            
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, fontSize: "14px" }}>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                placeholder="Enter query title"
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                  background: isDarkMode ? "#3d3d3d" : "#fff",
                  color: isDarkMode ? "white" : "black",
                  boxSizing: "border-box",
                  fontSize: "14px",
                }}
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, fontSize: "14px" }}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                placeholder="Describe your query in detail..."
                rows="5"
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                  background: isDarkMode ? "#3d3d3d" : "#fff",
                  color: isDarkMode ? "white" : "black",
                  boxSizing: "border-box",
                  fontSize: "14px",
                  fontFamily: "Inter, sans-serif",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, fontSize: "14px" }}>Tag</label>
              <input
                type="text"
                name="tag"
                value={formData.tag || ""}
                onChange={(e) => setFormData(prev => ({ ...prev, tag: e.target.value }))}
                placeholder="Add bug, Error, Any Query"
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: isDarkMode ? "1px solid #555" : "1px solid #ddd",
                  background: isDarkMode ? "#3d3d3d" : "#fff",
                  color: isDarkMode ? "white" : "black",
                  boxSizing: "border-box",
                  fontSize: "14px",
                  fontFamily: "Inter, sans-serif",
                }}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, fontSize: "14px" }}>Upload File</label>
              <input
                type="file"
                onChange={(e) => {
                  const f = e.target.files && e.target.files[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => setFormData(prev => ({ ...prev, uploadfile: reader.result, uploadfilename: f.name }));
                  reader.readAsDataURL(f);
                }}
                style={{ width: "100%", marginBottom: 6 }}
              />
              {formData.uploadfile && (
                <div style={{ marginTop: 8, padding: 12, background: "#f3f4f6", borderRadius: 8, display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 24 }}>📎</span>
                  <div>
                    <div style={{ fontWeight: 600, color: "#000000" }}>File uploaded</div>
                    <div style={{ fontSize: 12, color: "#6b7280" }}>{formData.uploadfilename}</div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={handleCancelForm}
                style={{
                  padding: "10px 20px",
                  background: isDarkMode ? "#555" : "#e5e7eb",
                  color: isDarkMode ? "white" : "black",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFormSubmit}
                style={{
                  padding: "10px 20px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                {editingId ? "Edit" : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Query Modal */}
      {viewQuery && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ 
            background: isDarkMode ? "#2d2d2d" : "#fff", 
            color: isDarkMode ? "#ffffff" : "#000000", 
            borderRadius: "10px", 
            padding: "20px", 
            width: "350px" 
          }}>
            <h3>{viewQuery.title}</h3>
            <p><b>Project:</b> {viewQuery.project}</p>
            <p><b>Status:</b> <span style={pillStyle(getStatusColors(viewQuery.status).bg, getStatusColors(viewQuery.status).color)}>{viewQuery.status}</span></p>
            <p><b>Priority:</b> {viewQuery.priority}</p>
            {viewQuery.description && <p><b>Description:</b> {viewQuery.description}</p>}
            {viewQuery.screenshot && (
              <div style={{ marginTop: 8 }}>
                <h4 style={{ margin: "0 0 6px 0" }}>Upload File</h4>
                {viewQuery.uploadfile.startsWith && typeof viewQuery.screenshot === 'string' && viewQuery.screenshot.startsWith('data:') ? (
                  <img src={viewQuery.uploadfile} alt="uploadfile" style={{ maxWidth: '100%', maxHeight: 360, borderRadius: 8 }} />
                ) : (
                  <a href={viewQuery.uploadfile} target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb" }}>View</a>
                )}
              </div>
            )}
            <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
              <button
                onClick={() => handleEditQuery(viewQuery)}
                style={{
                  flex: 1,
                  background: "#f59e0b",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
              <button
                onClick={() => setViewQuery(null)}
                style={{
                  flex: 1,
                  background: "#2563eb",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}