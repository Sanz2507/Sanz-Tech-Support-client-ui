import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, BarChart3 } from "lucide-react"; // ✅ Icons (lucide-react)

export default function Reports() {
  const navigate = useNavigate();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [format, setFormat] = useState("PDF");

  const handleGenerate = () => {
    if (!from || !to) {
      alert("Please select both From and To dates");
      return;
    }
    alert(`Report generated in ${format} format from ${from} to ${to}`);
  };

  // ✅ Inline Styles
  const styles = {
    container: {
      maxWidth: "950px",
      margin: "60px auto",
      padding: "30px",
      textAlign: "center",
      background: "linear-gradient(135deg, #f8faff 0%, #f3f5ff 100%)",
      borderRadius: "16px",
      boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
    },
    title: {
      fontSize: "30px",
      fontWeight: "700",
      color: "#1e1e2f",
      marginBottom: "8px",
    },
    subtitle: {
      fontSize: "15px",
      color: "#666",
      marginBottom: "35px",
    },
    card: {
      background: "#ffffff",
      borderRadius: "14px",
      boxShadow: "0 6px 16px rgba(0,0,0,0.06)",
      padding: "30px",
      textAlign: "left",
    },
    sectionTitle: {
      fontSize: "20px",
      fontWeight: "600",
      color: "#1e1e2f",
      marginBottom: "20px",
      borderBottom: "2px solid #e3e3e3",
      paddingBottom: "8px",
    },
    reportTypes: {
      display: "flex",
      justifyContent: "space-between",
      gap: "20px",
      flexWrap: "wrap",
    },
    reportTypeCard: {
      flex: "1 1 45%",
      background: "#f9f9fb",
      border: "1px solid #e3e3e3",
      borderRadius: "12px",
      padding: "20px",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      textAlign: "left",
    },
    reportCardHeader: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      color: "#007bff",
      marginBottom: "8px",
    },
    reportCardText: {
      color: "#555",
      fontSize: "14px",
      lineHeight: "1.5",
    },
    filtersRow: {
      display: "flex",
      gap: "20px",
      marginTop: "30px",
      flexWrap: "wrap",
    },
    filterGroup: {
      flex: "1 1 45%",
      display: "flex",
      flexDirection: "column",
    },
    label: {
      fontWeight: "600",
      marginBottom: "5px",
      color: "#333",
    },
    input: {
      padding: "10px",
      borderRadius: "8px",
      border: "1px solid #ccc",
      fontSize: "14px",
    },
    select: {
      padding: "10px",
      borderRadius: "8px",
      border: "1px solid #ccc",
      fontSize: "14px",
    },
    button: {
      background: "linear-gradient(90deg, #007bff, #635bff)",
      color: "white",
      padding: "14px 20px",
      border: "none",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: "600",
      marginTop: "25px",
      width: "100%",
      fontSize: "16px",
      transition: "all 0.3s ease",
    },
  };

  return (
    <div style={styles.container}>
      {/* Compact Contact Box (added) */}
      <div
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "12px 16px",
          marginBottom: "18px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
          textAlign: "left",
        }}
      >
        <h4 style={{ margin: 0, marginBottom: "6px", fontSize: "16px" }}>📞 Contact Support</h4>
        <p style={{ margin: 0, color: "#555", fontSize: "13px" }}>
          Need help with reports? Reach out to our support team.
        </p>
        <p style={{ margin: "8px 0 0 0", fontSize: "13px" }}>
          <strong>Email:</strong> support@techportal.com
        </p>
        <p style={{ margin: "4px 0 0 0", fontSize: "13px" }}>
          <strong>Phone:</strong> +91 9322835783
        </p>
      </div>
      <h1 style={styles.title}>📊 Reports & Export</h1>
      <p style={styles.subtitle}>
        Generate detailed reports and export data for analysis and audit purposes.
      </p>

      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Generate New Report</h2>

        {/* Report Type Cards */}
        <div style={styles.reportTypes}>
          <div
            style={{ ...styles.reportTypeCard, cursor: "default" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow = "none")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow = "none")
            }
          >
            <div style={styles.reportCardHeader}>
              <FileText size={22} />
              <h3 style={{ margin: 0 }}>Query Summary Report</h3>
            </div>
            <p style={styles.reportCardText}>
              Overview of all queries with status, priority, and resolution metrics. (static)
            </p>
          </div>

          
            
            
          </div>
        </div>

        {/* Date & Export Format (All in One Line) */}
        <div style={styles.filtersRow}>
          <div style={styles.filterGroup}>
            <label style={styles.label}>From Date</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.label}>To Date</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.label}>Export Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              style={styles.select}
            >
              <option value="PDF">PDF</option>
              <option value="Excel">Excel</option>
              <option value="CSV">CSV</option>
            </select>
          </div>
        </div>

        {/* Generate Button */}
        <button
          style={styles.button}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          onClick={handleGenerate}
        >
          🚀 Generate Report
        </button>
      </div>
    
  );
}
