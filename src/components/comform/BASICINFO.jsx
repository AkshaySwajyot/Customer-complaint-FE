import React, { useState, useEffect } from "react";
import { Trash2, Plus, Info, Thermometer, Calendar, Clock, Grid } from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

const fields = [
  { key: "hsl", label: "T H.SL. No", tooltip: "Track HSL number", icon: <Grid size={16} className="text-cyan-600" />, placeholder: "Enter HSL No" },
  { key: "sl", label: "SL/ No", tooltip: "Serial Number", icon: <Grid size={16} className="text-cyan-600" />, placeholder: "Enter SL No" },
  { key: "date", label: "Date", type: "date", tooltip: "Select date", icon: <Calendar size={16} className="text-cyan-600" />, placeholder: "Select date" },
  { key: "heatOnTime", label: "Heat-On Time", type: "time", tooltip: "Heating start time", icon: <Clock size={16} className="text-cyan-600" />, placeholder: "HH:MM" },
  { key: "heatOffTime", label: "Heat Off Time", type: "time", tooltip: "Heating end time", icon: <Clock size={16} className="text-cyan-600" />, placeholder: "HH:MM" },
  { key: "heatTotalTime", label: "Heat Total Time (Min)", readOnly: true, tooltip: "Calculated automatically", icon: <Clock size={16} className="text-cyan-600" />, placeholder: "Auto-calculated" },
  { key: "kgPerMin", label: "Kg/Minutes", readOnly: true, tooltip: "Calculated automatically", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Auto-calculated" },
  { key: "metalTemp", label: "Metal Temp", tooltip: "Enter metal temperature", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter metal temp" },
];

export default function BASICINFO({ rows: initialRows = [], metalRows = [], updateParent }) {

  const createEmptyRow = () => fields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {});
  const [rows, setRows] = useState(initialRows.length ? initialRows : [createEmptyRow()]);

  // Load stored rows
  useEffect(() => {
    const stored = localStorage.getItem("basicInfoRows");
    if (stored) setRows(JSON.parse(stored));
  }, []);

  // Save rows to localStorage and update parent
  useEffect(() => {
    localStorage.setItem("basicInfoRows", JSON.stringify(rows));
    updateParent?.(rows);
  }, [rows]);

  const addRow = () => setRows(prev => [...prev, createEmptyRow()]);
  const deleteRow = index => {
    const newRows = rows.filter((_, i) => i !== index);
    setRows(newRows.length ? newRows : [createEmptyRow()]);
  };

  const updateCell = (rowIndex, key, value) => {
  const newRows = [...rows];
  const row = newRows[rowIndex];
  row[key] = value;

  // Calculate Heat Total Time
  if (key === "heatOnTime" || key === "heatOffTime") {
    const on = new Date(`1970-01-01T${row.heatOnTime}`);
    const off = new Date(`1970-01-01T${row.heatOffTime}`);
    row.heatTotalTime = !isNaN(on.getTime()) && !isNaN(off.getTime())
      ? Math.max((off - on) / 60000, 0).toFixed(2)
      : "";
  }

  // Calculate Kg/Minutes using latest MetalElectric metalQty
  if (row.heatTotalTime && parseFloat(row.heatTotalTime) > 0) {
    // NEW - use parent state
const latestMetalQty =
  metalRows && metalRows.length > 0
    ? parseFloat(metalRows[metalRows.length - 1].metalQty || 0)
    : 0;



    row.kgPerMin = latestMetalQty > 0
      ? (latestMetalQty / parseFloat(row.heatTotalTime)).toFixed(2)
      : "";
  } else {
    row.kgPerMin = "";
  }

  setRows(newRows);
  updateParent?.(newRows); // so FinalPreview will always get updated dynamically
};


// Recalculate Kg/Minutes when metalRows change
useEffect(() => {
  if (!rows.length) return;

  const latestMetalQty =
    metalRows && metalRows.length > 0
      ? parseFloat(metalRows[metalRows.length - 1].metalQty || 0)
      : 0;

  if (latestMetalQty > 0) {
    const updated = rows.map(row => {
      if (row.heatTotalTime && parseFloat(row.heatTotalTime) > 0) {
        return {
          ...row,
          kgPerMin: (latestMetalQty / parseFloat(row.heatTotalTime)).toFixed(2),
        };
      }
      return { ...row, kgPerMin: "" };
    });

    setRows(updated);
    updateParent?.(updated);
  }
}, [metalRows]);  // 👈 this triggers whenever Metal & Electric data changes


  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      {rows.map((row, idx) => (
        <div key={idx} className="entry bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 bg-[#0D2240]/90 from-cyan-600 to-blue-500 relative">
            <h3 className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white flex items-center gap-3">
              <Grid size={28} /> Test & Heat (Basic Info) 
            </h3>
            <div className="flex gap-2 ml-auto">
              <Tippy content="Delete this entry">
                <button onClick={() => deleteRow(idx)} className="p-1.5 rounded-full bg-red-500 hover:bg-red-600 text-white transition">
                  <Trash2 size={18} />
                </button>
              </Tippy>
              {idx === rows.length - 1 && (
                <Tippy content="Add new entry">
                  <button onClick={addRow} className="p-1.5 rounded-full bg-green-500 hover:bg-green-600 text-white transition">
                    <Plus size={18} />
                  </button>
                </Tippy>
              )}
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 p-6">
            {fields.map(f => (
              <div key={f.key} className="flex flex-col text-sm">
                <label className="font-semibold text-lg text-gray-800 mb-1 flex items-center gap-2">
                  {f.icon}<span>{f.label}</span>
                  {f.tooltip && <Tippy content={f.tooltip}><Info size={16} className="text-gray-400 hover:text-gray-600 cursor-pointer" /></Tippy>}
                </label>
                <input
                  type={f.type || "text"}
                  value={row[f.key] ?? ""}
                  placeholder={f.placeholder}
                  readOnly={f.readOnly || false}
                  onChange={e => updateCell(idx, f.key, e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const entry = e.currentTarget.closest(".entry");
                      if (!entry) return;
                      const inputs = Array.from(entry.querySelectorAll("input:not([readonly])"));
                      const currentIndex = inputs.indexOf(e.currentTarget);
                      if (currentIndex >= 0 && currentIndex < inputs.length - 1) inputs[currentIndex + 1].focus();
                    }
                  }}
                  className={`border rounded-lg px-3 py-2 text-sm transition focus:ring-2 focus:ring-cyan-400 focus:outline-none ${f.readOnly ? "bg-gray-100 cursor-not-allowed" : "bg-white hover:border-cyan-400"}`}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
