// 🟢 FIXED: BackButton.jsx — Navigates to /moc, or refreshes if already there
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function BackButton({ label = "Back", className = "" }) {
  const navigate = useNavigate();
  const location = useLocation(); // 👈 Get current route

  const handleBack = () => {
    if (location.pathname === "/moc") {
      // 👇 If already on /moc, refresh the page
      window.location.reload();
    } else {
      // 👇 Otherwise, go to /moc
      navigate('/moc');
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-blue-300 bg-blue-300 hover:bg-blue-700 text-white transition-all duration-200 hover:shadow-md ${className}`}
      aria-label="Go back"
    >
      <span aria-hidden>←</span>
      <span>{label}</span>
    </button>
  );
}