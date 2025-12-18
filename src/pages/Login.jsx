import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ✅ Detect dark mode from NavBar preference
  useEffect(() => {
    const mode = localStorage.getItem("darkMode") === "true";
    setDarkMode(mode);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("⚠️ Please fill in both fields.");
      return;
    }
    alert(`✅ Welcome back, ${email}!`);
    navigate("/reports"); // redirect after login
  };

  const styles = {
    container: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "90vh",
      backgroundColor: darkMode ? "#0f172a" : "#f8fafc",
      color: darkMode ? "#f1f5f9" : "#1e1e2f",
      transition: "all 0.4s ease",
    },
    card: {
      display: "flex",
      flexDirection: "row",
      backgroundColor: darkMode ? "#1e293b" : "#ffffff",
      borderRadius: "16px",
      boxShadow: darkMode
        ? "0 4px 20px rgba(255,255,255,0.08)"
        : "0 4px 20px rgba(0,0,0,0.1)",
      width: "80%",
      maxWidth: "850px",
      overflow: "hidden",
      transition: "all 0.3s ease",
    },
    left: {
      flex: 1,
      background: darkMode
        ? "linear-gradient(135deg, #2563eb, #1e40af)"
        : "linear-gradient(135deg, #007bff, #635bff)",
      color: "white",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      padding: "40px",
    },
    logoIcon: {
      backgroundColor: "white",
      color: "#2563eb",
      borderRadius: "12px",
      width: "70px",
      height: "70px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
      marginBottom: "15px",
    },
    logoText: {
      fontSize: "28px",
      fontWeight: "700",
    },
    subtitle: {
      fontSize: "16px",
      opacity: 0.85,
    },
    right: {
      flex: 1,
      padding: "40px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    },
    title: {
      fontSize: "26px",
      fontWeight: "700",
      marginBottom: "20px",
      color: darkMode ? "#f8fafc" : "#1e1e2f",
    },
    input: {
      width: "100%",
      padding: "12px",
      marginBottom: "15px",
      border: "1px solid",
      borderColor: darkMode ? "#475569" : "#ccc",
      borderRadius: "8px",
      backgroundColor: darkMode ? "#334155" : "#fff",
      color: darkMode ? "#f1f5f9" : "#1e1e2f",
      fontSize: "15px",
      outline: "none",
      transition: "all 0.3s ease",
    },
    button: {
      background: darkMode
        ? "linear-gradient(90deg, #2563eb, #1d4ed8)"
        : "linear-gradient(90deg, #007bff, #635bff)",
      color: "white",
      padding: "12px",
      border: "none",
      borderRadius: "8px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.3s ease",
    },
    registerLink: {
      marginTop: "15px",
      textAlign: "center",
      color: darkMode ? "#60a5fa" : "#007bff",
      textDecoration: "none",
      fontWeight: "500",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* ✅ Left side (Logo / Info) */}
        <div style={styles.left}>
          <div style={styles.logoIcon}>
            <ShieldCheck size={36} />
          </div>
          <div style={styles.logoText}>TechSupport</div>
          <div style={styles.subtitle}>User-Portal</div>
        </div>

        {/* ✅ Right side (Login form) */}
        <div style={styles.right}>
          <h2 style={styles.title}>Welcome Back 👋</h2>
          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
            />
            <button
              type="submit"
              style={styles.button}
              onMouseEnter={(e) =>
                (e.currentTarget.style.opacity = "0.85")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.opacity = "1")
              }
            >
              Login
            </button>
          </form>

          <a
            href="/register"
            style={styles.registerLink}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.8")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Don’t have an account? Register
          </a>
        </div>
      </div>
    </div>
  );
}
