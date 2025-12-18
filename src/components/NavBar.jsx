import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  FileText,
  ClipboardList,
  PhoneCall,
  LogIn,
  UserPlus,
  ShieldCheck,
} from "lucide-react";

export default function NavBar() {
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const navigate = useNavigate();

  // ✅ Load preferences
  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode") === "true";
    const savedFont = localStorage.getItem("fontSize");
    if (savedFont) setFontSize(parseInt(savedFont));
    setDarkMode(savedMode);
  }, []);

  // ✅ Apply theme globally
  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? "#0f172a" : "#f8fafc";
    document.body.style.color = darkMode ? "#f5f5f5" : "#1e1e2f";
    document.body.style.fontSize = `${fontSize}px`;
    document.body.style.transition = "all 0.3s ease";
    localStorage.setItem("darkMode", darkMode);
    localStorage.setItem("fontSize", fontSize);
  }, [darkMode, fontSize]);

  const toggleDarkMode = () => setDarkMode(!darkMode);
  const increaseFont = () => setFontSize((s) => Math.min(s + 2, 24));
  const decreaseFont = () => setFontSize((s) => Math.max(s - 2, 12));

  const styles = {
    nav: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "12px 25px",
      background: darkMode
        ? "linear-gradient(90deg, #1e293b, #334155)"
        : "linear-gradient(90deg, #007bff, #635bff)",
      color: "white",
      boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
      position: "sticky",
      top: 0,
      zIndex: 1000,
    },
    logoSection: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      cursor: "pointer",
    },
    logoIcon: {
      width: "40px",
      height: "40px",
      borderRadius: "10px",
      backgroundColor: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
    },
    logoText: {
      display: "flex",
      flexDirection: "column",
      lineHeight: "1.2",
    },
    title: {
      fontSize: "18px",
      fontWeight: "700",
      color: "#ffffff",
    },
    subtitle: {
      fontSize: "13px",
      color: "#e0e0e0",
      fontWeight: "500",
      letterSpacing: "0.3px",
    },
    center: {
      display: "flex",
      alignItems: "center",
      gap: "25px",
    },
    navItem: {
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontWeight: "600",
      color: "white",
      cursor: "pointer",
      transition: "opacity 0.2s ease",
    },
    right: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    btn: {
      background: "white",
      color: darkMode ? "#222" : "#007bff",
      border: "none",
      borderRadius: "6px",
      padding: "6px 12px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.2s ease",
    },
    authBtn: {
      background: "transparent",
      border: "1px solid white",
      borderRadius: "8px",
      padding: "6px 14px",
      color: "white",
      fontWeight: "600",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "5px",
      transition: "all 0.2s ease",
    },
  };

  return (
    <nav style={styles.nav}>
      {/* ✅ Logo Section */}
      <div style={styles.logoSection} onClick={() => navigate("/")}>
        <div style={styles.logoIcon}>
          <ShieldCheck color="#2563eb" size={22} /> {/* Blue Icon */}
        </div>
        <div style={styles.logoText}>
          <span style={styles.title}>TechSupport</span>
          <span style={styles.subtitle}>User Portal</span>
        </div>
      </div>

      {/* ✅ Navigation Center */}
      
        <div
          style={styles.navItem}
          onClick={() => navigate("/queries")}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          <ClipboardList size={18} /> Queries
        </div>
      

      {/* ✅ Controls */}
      <div style={styles.right}>
       


      </div>
    </nav>
  );
}
