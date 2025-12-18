import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import StatusPill from "../components/StatusPill";

describe("StatusPill", () => {
  test("renders pending with orange background", () => {
    render(<StatusPill status="pending" />);
    const el = screen.getByText(/pending/i);
    expect(el).toBeInTheDocument();
    expect(el).toHaveStyle({ background: "#FFF7ED", color: "#F97316" });
  });

  test("renders resolved with green background", () => {
    render(<StatusPill status="resolved" />);
    const el = screen.getByText(/resolved/i);
    expect(el).toHaveStyle({ background: "#ECFDF5", color: "#22C55E" });
  });

  test("renders rejected with red background", () => {
    render(<StatusPill status="rejected" />);
    const el = screen.getByText(/rejected/i);
    expect(el).toHaveStyle({ background: "#FEF2F2", color: "#EF4444" });
  });
});
