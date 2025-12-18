import React from "react";

function normalize(s) {
  if (!s && s !== "") return "";
  return s.toString().trim().toLowerCase();
}

function titleCase(s) {
  if (!s) return "";
  return s
    .toString()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function StatusPill({ status }) {
  const s = normalize(status);
  let bg = "#F3F4F6";
  let color = "#374151";

  if (s === "pending") {
    bg = "#FFF7ED"; color = "#F97316";
  } else if (s === "in progress" || s === "in-progress" || s === "working") {
    bg = "#FEFCE8"; color = "#EAB308";
  } else if (s === "resolved" || s === "completed") {
    bg = "#ECFDF5"; color = "#22C55E";
  } else if (s === "rejected" || s === "declined") {
    bg = "#FEF2F2"; color = "#EF4444";
  }

  const style = {
    background: bg,
    color,
    borderRadius: 9999,
    padding: "4px 10px",
    fontSize: 12,
    fontWeight: 500,
    display: "inline-block",
  };

  return <span style={style}>{titleCase(status || s)}</span>;
}
