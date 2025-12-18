import mongoose from "mongoose";

const querySchema = new mongoose.Schema({
  title: { type: String, required: true },
  project: { type: String, required: true },
  status: { type: String, default: "Pending" },
  priority: { type: String, default: "Low" },
  description: { type: String },
  assigned: { type: [String], default: [] },
  createdOn: { type: Date, default: Date.now },
});

export default mongoose.model("Query", querySchema);
