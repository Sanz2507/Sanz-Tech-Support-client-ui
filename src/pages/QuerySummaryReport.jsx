import React from "react";
import StatusPill from "../components/StatusPill";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function QuerySummaryReport({ queries = [], onBack }) {
  const exportPDF = async () => {
    if (!queries || queries.length === 0) {
      alert("No queries to export");
      return;
    }

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      let yPosition = 15;

      doc.setFontSize(18);
      doc.setFont(undefined, "bold");
      doc.text("Query Summary Report", pageWidth / 2, yPosition, { align: "center" });
      yPosition += 10;

      doc.setFontSize(10);
      doc.setFont(undefined, "normal");
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, yPosition);
      yPosition += 5;
      doc.text(`Total Queries: ${queries.length}`, 15, yPosition);
      yPosition += 10;

      const tableData = queries.map((q, idx) => [
        idx + 1,
        q.title || "",
        q.project || "",
        q.status || "",
        q.priority || "",
        q.created || "",
        Array.isArray(q.assigned) ? q.assigned.join(", ") : q.assigned || "",
      ]);

      // Try to use doc.autoTable; if the plugin isn't attached for some builds,
      // dynamically import and call the plugin (autoTable(doc, options)).
      const autoTableOptions = {
        head: [["#", "Title", "Project", "Status", "Priority", "Created", "Assigned To"]],
        body: tableData,
        startY: yPosition,
        margin: { top: 10, right: 10, bottom: 10, left: 10 },
        headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: "bold" },
        bodyStyles: { textColor: [51, 65, 85] },
        alternateRowStyles: { fillColor: [248, 250, 252] },
      };

      if (typeof doc.autoTable === "function") {
        doc.autoTable(autoTableOptions);
      } else {
        // dynamic import fallback
        try {
          const mod = await import("jspdf-autotable");
          const plugin = mod && (mod.default || mod);
          if (typeof plugin === "function") {
            // some builds export the plugin as a function that takes (doc, options)
            plugin(doc, autoTableOptions);
          } else if (typeof doc.autoTable === "function") {
            doc.autoTable(autoTableOptions);
          } else {
            throw new Error("jspdf-autotable plugin not available");
          }
        } catch (err) {
          throw err;
        }
      }

      doc.save(`Query-Summary-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error("PDF export error:", error);
      alert("Error exporting PDF: " + error.message);
    }
  };

  const exportExcel = () => {
    if (!queries || queries.length === 0) {
      alert("No queries to export");
      return;
    }

    try {
      const ws_data = [
        ["Query Summary Report"],
        [`Generated on: ${new Date().toLocaleString()}`],
        [`Total Queries: ${queries.length}`],
        [],
        ["#", "Title", "Project", "Status", "Priority", "Created", "Assigned To"],
        ...queries.map((q, idx) => [
          idx + 1,
          q.title || "",
          q.project || "",
          q.status || "",
          q.priority || "",
          q.created || "",
          Array.isArray(q.assigned) ? q.assigned.join(", ") : q.assigned || "",
        ]),
      ];

      const ws = XLSX.utils.aoa_to_sheet(ws_data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Queries");
      XLSX.writeFile(wb, `Query-Summary-Report-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      console.error("Excel export error:", error);
      alert("Error exporting Excel: " + error.message);
    }
  };

  const exportWord = () => {
    if (!queries || queries.length === 0) {
      alert("No queries to export");
      return;
    }

    try {
      let content = "Query Summary Report\n";
      content += `Generated on: ${new Date().toLocaleString()}\n`;
      content += `Total Queries: ${queries.length}\n\n`;
      content += "=".repeat(100) + "\n\n";

      queries.forEach((q, idx) => {
        content += `${idx + 1}. ${q.title}\n`;
        content += `   Project: ${q.project || "N/A"}\n`;
        content += `   Status: ${q.status || "N/A"}\n`;
        content += `   Priority: ${q.priority || "N/A"}\n`;
        content += `   Created: ${q.created || "N/A"}\n`;
        content += `   Assigned To: ${Array.isArray(q.assigned) ? q.assigned.join(", ") : q.assigned || "N/A"}\n`;
        content += "-".repeat(100) + "\n\n";
      });

      const blob = new Blob([content], { type: "application/msword;charset=utf-8" });
      saveAs(blob, `Query-Summary-Report-${new Date().toISOString().slice(0, 10)}.doc`);
    } catch (error) {
      console.error("Word export error:", error);
      alert("Error exporting Word: " + error.message);
    }
  };

  return (
    <div style={{ background: "#f3f4f6", minHeight: "100vh", padding: "30px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", background: "#fff", borderRadius: 12, boxShadow: "0 6px 20px rgba(0,0,0,0.1)", padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <button
            onClick={onBack || (() => window.history.back())}
            style={{
              background: "transparent",
              border: "1px solid #d1d5db",
              padding: "8px 12px",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            ← Back
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "#1f2937" }}>Query Summary Report</h1>
            <p style={{ margin: "4px 0 0 0", fontSize: 14, color: "#6b7280" }}>Download and manage all query reports.</p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          <button onClick={exportPDF} style={{ background: "#2563eb", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>⬇️ PDF</button>
          <button onClick={exportExcel} style={{ background: "#059669", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>⬇️ Excel</button>
          <button onClick={exportWord} style={{ background: "#7c3aed", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>⬇️ Word</button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: "#1f2937" }}>All Queries ({queries.length})</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>#</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>Title</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>Project</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>Status</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>Priority</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>Created</th>
                <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: "#374151" }}>Assigned To</th>
              </tr>
            </thead>
            <tbody>
              {!queries || queries.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: 20, textAlign: "center", color: "#6b7280" }}>No queries found.</td>
                </tr>
              ) : (
                queries.map((q, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <td style={{ padding: 12, color: "#374151" }}>{idx + 1}</td>
                    <td style={{ padding: 12, color: "#374151", fontWeight: 500 }}>{q.title}</td>
                    <td style={{ padding: 12, color: "#374151" }}><span style={{ background: "#dbeafe", color: "#1e40af", padding: "4px 8px", borderRadius: 4, fontSize: 12, fontWeight: 500 }}>{q.project}</span></td>
                    <td style={{ padding: 12, color: "#374151" }}><StatusPill status={q.status} /></td>
                    <td style={{ padding: 12, color: "#374151" }}><span style={{ background: q.priority === "critical" ? "#fee2e2" : "#fef3c7", color: q.priority === "critical" ? "#b91c1c" : "#92400e", padding: "4px 8px", borderRadius: 4, fontSize: 12, fontWeight: 500 }}>{q.priority}</span></td>
                    <td style={{ padding: 12, color: "#374151" }}>{q.created}</td>
                    <td style={{ padding: 12, color: "#374151" }}>{Array.isArray(q.assigned) ? q.assigned.join(", ") : q.assigned || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
