import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function ContactUs() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  // ✅ Load dark mode preference from localStorage
  useEffect(() => {
    const mode = localStorage.getItem("darkMode") === "true";
    setDarkMode(mode);
  }, []);

  // ✅ Back button action
  const handleBack = () => {
    navigate("/queries");
  };

  // ✅ Handle subscribe
  const handleSubscribe = () => {
    if (!email.trim()) {
      alert("⚠️ Please enter your email before subscribing.");
    } else {
      alert(`✅ Subscribed successfully with ${email}!`);
      setEmail("");
    }
  };

  const styles = {
    container: {
      padding: "40px 20px",
      minHeight: "100vh",
      backgroundColor: darkMode ? "#0f172a" : "#f8fafc",
      color: darkMode ? "#f1f5f9" : "#1e1e2f",
      transition: "all 0.4s ease",
    },
    backButton: {
      marginBottom: "25px",
      backgroundColor: darkMode ? "#2563eb" : "#007bff",
      color: "white",
      padding: "10px 20px",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.3s ease",
      boxShadow: darkMode
        ? "0 3px 8px rgba(37,99,235,0.5)"
        : "0 3px 8px rgba(0,123,255,0.3)",
    },
    sectionWrapper: {
      display: "grid",
      gap: "30px",
    },
    section: {
      backgroundColor: darkMode ? "#1e293b" : "#ffffff",
      boxShadow: darkMode
        ? "0 4px 12px rgba(255,255,255,0.05)"
        : "0 4px 12px rgba(0,0,0,0.08)",
      borderRadius: "10px",
      padding: "25px",
      transition: "all 0.3s ease",
    },
    heading: {
      fontSize: "20px",
      fontWeight: "700",
      marginBottom: "10px",
      color: darkMode ? "#e2e8f0" : "#1e1e2f",
    },
    link: {
      color: darkMode ? "#60a5fa" : "#007bff",
      textDecoration: "none",
      transition: "color 0.2s ease",
    },
    input: {
      flex: 1,
      padding: "10px",
      border: "1px solid",
      borderColor: darkMode ? "#475569" : "#ccc",
      borderRadius: "5px",
      backgroundColor: darkMode ? "#334155" : "#fff",
      color: darkMode ? "#f1f5f9" : "#1e1e2f",
      outline: "none",
      transition: "all 0.3s ease",
    },
    subscribeButton: {
      backgroundColor: darkMode ? "#2563eb" : "#007bff",
      color: "white",
      border: "none",
      padding: "10px 20px",
      borderRadius: "5px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.3s ease",
    },
  };

  return (
    <div style={styles.container}>
      {/* ✅ Back Button */}
      <button
        onClick={handleBack}
        style={styles.backButton}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
      >
        ← Back to Queries
      </button>

      <div style={styles.sectionWrapper}>
        {/* ✅ Official Info Section */}
        <div style={styles.section}>
          <h2 style={styles.heading}>Official Info</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "30px" }}>
            <div>
              <h3>Address</h3>
              <p>Plot No 67, 2nd Floor, AIG Building</p>
              <p>Abhyankar Nagar Mukhtrji Bhavan, opp.</p>
              <p>Kala Bhavan, Nagpur, Maharashtra</p>
              <p>440010</p>
            </div>

            <div>
              <h3>Email</h3>
              <p>
                <a
                  href="mailto:info@allindianitservices.com"
                  style={styles.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  info@allindianitservices.com
                </a>
              </p>

              <h3>Phone</h3>
              <p>
                <a href="tel:+919970141477" style={styles.link}>
                  +91 9970141477
                </a>
              </p>
              <p>
                <a href="tel:+919322835783" style={styles.link}>
                  +91 9322835783
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* ✅ Subscribe Section */}
        <div style={styles.section}>
          <h2 style={styles.heading}>Subscribe</h2>
          <p>
            Transform Your Business Through Latest Technologies With All Indian IT
            Services LLP
          </p>
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "12px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              style={styles.input}
            />
            <button
              onClick={handleSubscribe}
              style={styles.subscribeButton}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = darkMode
                  ? "#1d4ed8"
                  : "#0062d9")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = darkMode
                  ? "#2563eb"
                  : "#007bff")
              }
            >
              SUBSCRIBE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
