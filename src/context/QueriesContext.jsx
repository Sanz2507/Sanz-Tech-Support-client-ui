import React, { createContext, useState, useEffect } from "react";

export const QueriesContext = createContext();

export function QueriesProvider({ children }) {
  const [queries, setQueries] = useState([]);

  // ✅ Load queries from backend + localStorage on startup
  useEffect(() => {
    const local = localStorage.getItem("queriesData");
    if (local) {
      setQueries(JSON.parse(local));
    }

    // Fetch from backend (MongoDB)
    fetch("http://localhost:5000/api/queries")
      .then((res) => res.json())
      .then((data) => {
        setQueries(data);
        localStorage.setItem("queriesData", JSON.stringify(data));
      })
      .catch((err) => console.error("Error loading queries:", err));
  }, []);

  // ✅ Save to localStorage when updated
  useEffect(() => {
    localStorage.setItem("queriesData", JSON.stringify(queries));
  }, [queries]);

  // ✅ Add new query (updates backend + localStorage)
  const addQuery = async (newQuery) => {
    try {
      const res = await fetch("http://localhost:5000/api/queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newQuery,
          createdOn: new Date().toLocaleDateString("en-GB"),
        }),
      });

      const saved = await res.json();
      const updated = [...queries, saved];
      setQueries(updated);
      localStorage.setItem("queriesData", JSON.stringify(updated));
    } catch (err) {
      console.error("Error adding query:", err);
    }
  };

  // ✅ Delete query (also remove from backend)
  const deleteQuery = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/queries/${id}`, {
        method: "DELETE",
      });
      const updated = queries.filter((q) => q._id !== id);
      setQueries(updated);
      localStorage.setItem("queriesData", JSON.stringify(updated));
    } catch (err) {
      console.error("Error deleting query:", err);
    }
  };

  return (
    <QueriesContext.Provider value={{ queries, addQuery, deleteQuery }}>
      {children}
    </QueriesContext.Provider>
  );
}
