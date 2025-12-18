import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Laptop, Globe, Headphones } from "lucide-react";
import StatusPill from "../components/StatusPill";
import logo from "../assets/logo.png"; // ✅ Correct import

export default function Home() {
  const navigate = useNavigate();
  const [queries, setQueries] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedKPI, setSelectedKPI] = useState(null);
  const [filteredQueries, setFilteredQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Detect dark mode from NavBar
  useEffect(() => {
    const mode = localStorage.getItem("darkMode") === "true";
    setDarkMode(mode);
  }, []);

  // ✅ Fetch queries from backend
  useEffect(() => {
    const fetchQueries = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/queries");
        if (!response.ok) throw new Error("Failed to fetch queries");
        const data = await response.json();
        console.log("✅ Queries fetched successfully:", data.length, "queries");
        setQueries(data);
        setLoading(false);
      } catch (err) {
        console.error("❌ Error fetching queries:", err);
        setLoading(false);
      }
    };

    fetchQueries();
  }, []);

  // Calculate KPI metrics
  const kpiData = useMemo(() => {
    const total = queries.length;
    const pending = queries.filter(
      (q) =>
        q.status?.toLowerCase() !== "completed" &&
        q.status?.toLowerCase() !== "resolved"
    ).length;
    const completed = queries.filter(
      (q) =>
        q.status?.toLowerCase() === "completed" ||
        q.status?.toLowerCase() === "resolved"
    ).length;
    const highPriority = queries.filter(
      (q) =>
        q.priority?.toLowerCase() === "high" ||
        q.priority?.toLowerCase() === "critical"
    ).length;
    const resolved = queries.filter(
      (q) => q.status?.toLowerCase() === "resolved"
    ).length;
    const resolutionRate = total ? Math.round((completed / total) * 100) : 0;

    return { total, pending, completed, highPriority, resolved, resolutionRate };
  }, [queries]);

  // Handle KPI card click
  const handleKPIClick = (type) => {
    console.log("KPI Card clicked:", type);
    console.log("All queries available:", queries.length);
    
    let filtered = [];
    
    if (type === "total") {
      filtered = queries;
    } else if (type === "pending") {
      filtered = queries.filter(
        (q) =>
          q.status?.toLowerCase() !== "completed" &&
          q.status?.toLowerCase() !== "resolved"
      );
    } else if (type === "completed") {
      filtered = queries.filter(
        (q) =>
          q.status?.toLowerCase() === "completed" ||
          q.status?.toLowerCase() === "resolved"
      );
    } else if (type === "highPriority") {
      filtered = queries.filter(
        (q) =>
          q.priority?.toLowerCase() === "high" ||
          q.priority?.toLowerCase() === "critical"
      );
    } else if (type === "resolved") {
      filtered = queries.filter(
        (q) => q.status?.toLowerCase() === "resolved"
      );
    }
    
    console.log("Filtered queries:", filtered.length, filtered);
    setFilteredQueries(filtered);
    setSelectedKPI(type);
  };

  const styles = {
    container: {
      minHeight: "100vh",
      backgroundColor: darkMode ? "#0f172a" : "#f9fafb",
      color: darkMode ? "#e2e8f0" : "#1e293b",
      transition: "all 0.4s ease",
      fontFamily: "'Inter', sans-serif",
    },
    hero: {
      textAlign: "center",
      padding: "100px 20px 60px",
      background: darkMode
        ? "linear-gradient(135deg, #1e3a8a, #0f172a)"
        : "linear-gradient(135deg, #3b82f6, #60a5fa)",
      color: "white",
    },
    logoBox: {
      display: "inline-flex",
      alignItems: "center",
      gap: "10px",
      marginBottom: "15px",
    },
    logoCircle: {
      width: "60px",
      height: "60px",
      borderRadius: "50%",
      backgroundColor: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      fontSize: "42px",
      fontWeight: "700",
      margin: "10px 0 5px",
    },
    subtitle: {
      fontSize: "18px",
      opacity: 0.9,
      marginBottom: "30px",
    },
    buttonRow: {
      display: "flex",
      justifyContent: "center",
      flexWrap: "wrap",
      gap: "15px",
    },
    navButton: {
      backgroundColor: "white",
      color: "#2563eb",
      border: "none",
      padding: "12px 28px",
      borderRadius: "8px",
      fontWeight: "600",
      fontSize: "15px",
      cursor: "pointer",
      boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
      transition: "all 0.3s ease",
    },
    section: {
      padding: "80px 20px 60px",
      textAlign: "center",
    },
    sectionTitle: {
      fontSize: "30px",
      fontWeight: "700",
      color: darkMode ? "#60a5fa" : "#2563eb",
      marginBottom: "40px",
    },
    cardGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
      gap: "25px",
      padding: "0 40px",
    },
    card: {
      backgroundColor: darkMode ? "#1e293b" : "#ffffff",
      borderRadius: "14px",
      padding: "30px 20px",
      boxShadow: darkMode
        ? "0 4px 15px rgba(255,255,255,0.05)"
        : "0 4px 15px rgba(0,0,0,0.1)",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
      cursor: "pointer",
    },
    iconBox: {
      width: "60px",
      height: "60px",
      borderRadius: "50%",
      backgroundColor: darkMode ? "#2563eb33" : "#007bff22",
      color: darkMode ? "#60a5fa" : "#007bff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 15px",
    },
    cardTitle: {
      fontSize: "18px",
      fontWeight: "600",
      marginBottom: "8px",
    },
    cardText: {
      fontSize: "14px",
      opacity: 0.8,
      lineHeight: "1.6",
    },
    footer: {
      backgroundColor: darkMode ? "#1e293b" : "#e2e8f0",
      color: darkMode ? "#cbd5e1" : "#1e293b",
      textAlign: "center",
      padding: "20px",
      fontSize: "14px",
      marginTop: "60px",
    },
  };

  const cards = [
    {
      icon: <Laptop size={26} />,
      title: "IT Consulting",
      text: "Expert advice and strategies for digital transformation and optimized IT solutions.",
    },
    {
      icon: <Globe size={26} />,
      title: "Digital Marketing",
      text: "Boost your brand visibility and reach with targeted marketing campaigns.",
    },
    {
      icon: <Headphones size={26} />,
      title: "24/7 Support",
      text: "Round-the-clock assistance from our experienced technical support team.",
    },
  ];

  return (
    <div style={styles.container}>
      {/* ✅ Hero Section */}
      <div style={styles.hero}>
        <div style={styles.logoBox}>
          <div style={styles.logoCircle}>
            <img
              src={logo}
              alt="Logo"
              style={{ width: "45px", height: "45px", borderRadius: "50%" }}
            />
          </div>
          <h1 style={styles.title}>All Indian IT Services</h1>
        </div>
        <p style={styles.subtitle}>Reliable IT Solutions for Modern Businesses</p>

        <div style={styles.buttonRow}>
          {[
            { label: "Login", path: "/login" },
            { label: "Reports", path: "/reports" },
            { label: "Queries", path: "/queries" },
            { label: "Contact Us", path: "/contact" },
          ].map((btn, i) => (
            <button
              key={i}
              style={styles.navButton}
              onMouseEnter={(e) => (e.target.style.backgroundColor = "#e2e8f0")}
              onMouseLeave={(e) => (e.target.style.backgroundColor = "white")}
              onClick={() => navigate(btn.path)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* ✅ Services Section */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Query Management KPIs</h2>
        <div style={styles.cardGrid}>
          <KPICard 
            title="Total Queries" 
            value={kpiData.total} 
            color="#1e293b"
            bgColor="#f1f5f9"
            onClick={() => handleKPIClick("total")}
            darkMode={darkMode}
          />
          <KPICard 
            title="Pending" 
            value={kpiData.pending} 
            color="#f59e0b"
            bgColor="#fffbeb"
            onClick={() => handleKPIClick("pending")}
            darkMode={darkMode}
          />
          <KPICard 
            title="Completed" 
            value={kpiData.completed} 
            color="#10b981"
            bgColor="#ecfdf5"
            onClick={() => handleKPIClick("completed")}
            darkMode={darkMode}
          />
          <KPICard 
            title="High Priority" 
            value={kpiData.highPriority} 
            color="#ef4444"
            bgColor="#fef2f2"
            onClick={() => handleKPIClick("highPriority")}
            darkMode={darkMode}
          />
          <KPICard 
            title="Resolved" 
            value={kpiData.resolved} 
            color="#8b5cf6"
            bgColor="#faf5ff"
            onClick={() => handleKPIClick("resolved")}
            darkMode={darkMode}
          />
          <KPICard
            title="Resolution Rate"
            value={`${kpiData.resolutionRate}%`}
            color="#2563eb"
            bgColor="#eff6ff"
            onClick={() => {}}
            darkMode={darkMode}
          />
        </div>
      </div>

      {/* Modal for filtered queries */}
      {selectedKPI && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setSelectedKPI(null)}
        >
          <div
            style={{
              background: darkMode ? "#1e293b" : "#fff",
              borderRadius: 12,
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              padding: 28,
              maxWidth: 900,
              maxHeight: "80vh",
              overflowY: "auto",
              width: "90%",
              color: darkMode ? "#e2e8f0" : "#1f2937",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
                {selectedKPI === "total" && "All Queries"}
                {selectedKPI === "pending" && "Pending Queries"}
                {selectedKPI === "completed" && "Completed Queries"}
                {selectedKPI === "highPriority" && "High Priority Queries"}
                {selectedKPI === "resolved" && "Resolved Queries"}
                {" "}({filteredQueries.length})
              </h2>
              <button
                onClick={() => setSelectedKPI(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 24,
                  cursor: "pointer",
                  color: darkMode ? "#cbd5e1" : "#6b7280",
                }}
              >
                ✕
              </button>
            </div>

            {filteredQueries.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: darkMode ? "#cbd5e1" : "#6b7280" }}>
                <p style={{ fontSize: 16, margin: 0 }}>No queries found in this category.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                  <thead>
                    <tr style={{ background: darkMode ? "#0f172a" : "#f3f4f6" }}>
                      <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: darkMode ? "#60a5fa" : "#374151" }}>#</th>
                      <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: darkMode ? "#60a5fa" : "#374151" }}>Title</th>
                      <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: darkMode ? "#60a5fa" : "#374151" }}>Project</th>
                      <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: darkMode ? "#60a5fa" : "#374151" }}>Status</th>
                      <th style={{ padding: 12, textAlign: "left", fontWeight: 600, borderBottom: "2px solid #e5e7eb", color: darkMode ? "#60a5fa" : "#374151" }}>Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQueries.map((q, idx) => (
                      <tr key={idx} style={{ borderBottom: `1px solid ${darkMode ? "#334155" : "#e5e7eb"}` }}>
                        <td style={{ padding: 12, color: darkMode ? "#cbd5e1" : "#374151" }}>{idx + 1}</td>
                        <td style={{ padding: 12, color: darkMode ? "#cbd5e1" : "#374151", fontWeight: 500 }}>{q.title}</td>
                        <td style={{ padding: 12, color: darkMode ? "#cbd5e1" : "#374151" }}>
                          <span style={{ background: "#dbeafe", color: "#1e40af", padding: "4px 8px", borderRadius: 4, fontSize: 12, fontWeight: 500 }}>{q.project}</span>
                        </td>
                        <td style={{ padding: 12, color: darkMode ? "#cbd5e1" : "#374151" }}>
                          <StatusPill status={q.status} />
                        </td>
                        <td style={{ padding: 12, color: darkMode ? "#cbd5e1" : "#374151" }}>
                          <span style={{ background: q.priority?.toLowerCase() === "critical" ? "#fee2e2" : "#fef3c7", color: q.priority?.toLowerCase() === "critical" ? "#b91c1c" : "#92400e", padding: "4px 8px", borderRadius: 4, fontSize: 12, fontWeight: 500 }}>
                            {q.priority}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ✅ Footer */}
      <div style={styles.footer}>
        © {new Date().getFullYear()} All Indian IT Services LLP — All Rights Reserved.
      </div>
    </div>
  );
}

// KPI Card Component
function KPICard({ title, value, color, bgColor, onClick, darkMode }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: darkMode ? "#1e293b" : bgColor,
        border: `2px solid ${color}`,
        borderRadius: 14,
        padding: 30,
        cursor: "pointer",
        transition: "all 0.3s ease",
        boxShadow: darkMode
          ? "0 4px 15px rgba(255,255,255,0.05)"
          : "0 4px 15px rgba(0,0,0,0.1)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = darkMode
          ? "0 8px 25px rgba(255,255,255,0.1)"
          : "0 8px 25px rgba(0,0,0,0.15)";
        e.currentTarget.style.transform = "translateY(-8px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = darkMode
          ? "0 4px 15px rgba(255,255,255,0.05)"
          : "0 4px 15px rgba(0,0,0,0.1)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <p style={{ margin: "0 0 12px 0", fontSize: 12, color: color, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>
        {title}
      </p>
      <p style={{ margin: 0, fontSize: 42, fontWeight: 800, color }}>
        {value}
      </p>
    </div>
  );
}
