import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import Query from "./models/Query.js";

const app = express();
app.use(cors());
app.use(express.json());

// ✅ MongoDB connect with error handling
mongoose.connect("mongodb://127.0.0.1:27017/techsupport", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Fetch all queries
app.get("/api/queries", async (req, res) => {
  try {
    const queries = await Query.find();
    res.json(queries);
  } catch (err) {
    console.error("Error fetching queries:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Add new query
app.post("/api/queries", async (req, res) => {
  try {
    const newQuery = new Query(req.body);
    await newQuery.save();
    res.json(newQuery);
  } catch (err) {
    console.error("Error saving query:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Update a query
app.put("/api/queries/:id", async (req, res) => {
  try {
    const updated = await Query.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("Error updating query:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

app.listen(5001, () => console.log("✅ Server running on port 5001"));
