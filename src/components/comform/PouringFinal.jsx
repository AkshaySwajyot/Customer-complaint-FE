import React, { useState, useEffect } from "react";
import { Trash2, Plus, Grid, Clock, Thermometer, Package, Info } from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

// Field definitions for Pouring & Final
const fields = [
  { key: "pouringTime", label: "Pouring Time", type: "time", tooltip: "Select pouring time", icon: <Clock size={16} className="text-cyan-600" />, placeholder: "Select pouring time" },
  { key: "in", label: "In", type: "number", tooltip: "Enter input value", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter 'In' value" },
  { key: "final2", label: "Final", type: "number", tooltip: "Enter final value", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter final value" },
  { key: "difference", label: "Difference", readOnly: true, tooltip: "Auto-calculated as Final - In", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Auto-calculated" },
  { key: "ph", label: "PH", type: "number", tooltip: "Enter PH value", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter PH value" },
  { key: "waterLevel", label: "Water Level", tooltip: "Enter water level", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter water level" },
  { key: "tankNo", label: "Tank No", tooltip: "Tank number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter tank number" },
  { key: "ladleNo", label: "Ladle No", tooltip: "Ladle number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter ladle number" },
];

const getEmptyRow = () => fields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {});

export default function PouringFinal({ rows: initialRows = [], updateParent }) {
  const [rows, setRows] = useState(initialRows.length ? initialRows : [getEmptyRow()]);

  useEffect(() => {
    const stored = localStorage.getItem("pouringRows");
    if (stored) setRows(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("pouringRows", JSON.stringify(rows));
    updateParent?.(rows);
  }, [rows]);

  const addRow = () => setRows(prev => [...prev, getEmptyRow()]);

  const deleteRow = (index) => {
    const newRows = rows.filter((_, i) => i !== index);
    setRows(newRows.length ? newRows : [getEmptyRow()]);
  };

  const updateCell = (rowIndex, key, value) => {
    const newRows = [...rows];
    newRows[rowIndex][key] = value;

    // Auto-calc difference
    const f = parseFloat(newRows[rowIndex].final2);
    const i = parseFloat(newRows[rowIndex].in);
    newRows[rowIndex].difference = (!isNaN(f) && !isNaN(i)) ? (f - i).toFixed(2) : "";

    setRows(newRows);
  };

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      {rows.map((row, idx) => (
        <div
          key={idx}
          className="entry bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
        >
          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 bg-[#0D2240]/90 from-cyan-600 to-blue-500 relative">
            <h3 className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white flex items-center gap-3">
              <Grid size={28} /> Test & Heat (Pouring & Final) 
            </h3>
            

            <div className="flex gap-2 ml-auto">
              <Tippy content="Delete this entry">
                <button
                  onClick={() => deleteRow(idx)}
                  className="p-1.5 rounded-full bg-red-500 hover:bg-red-600 text-white transition"
                >
                  <Trash2 size={18} />
                </button>
              </Tippy>
              {idx === rows.length - 1 && (
                <Tippy content="Add new entry">
                  <button
                    onClick={addRow}
                    className="p-1.5 rounded-full bg-green-500 hover:bg-green-600 text-white transition"
                  >
                    <Plus size={18} />
                  </button>
                </Tippy>
              )}
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 p-6">
            {fields.map((f) => (
              <div key={f.key} className="flex flex-col text-sm">
                <label className="font-semibold text-lg text-gray-800 mb-1 flex items-center gap-2">
  {f.icon}
  <span>{f.label}</span>
  {f.tooltip && (
    <Tippy content={f.tooltip}>
      <Info size={16} className="text-gray-400 hover:text-gray-600 cursor-pointer" />
    </Tippy>
  )}
</label>

                <input
  type={f.type || "text"}
  value={row[f.key] ?? ""}
  placeholder={f.placeholder}
  readOnly={f.readOnly || false}
  onChange={(e) => updateCell(idx, f.key, e.target.value)}
  onKeyDown={(e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const entry = e.currentTarget.closest(".entry");
      if (!entry) return;
      const inputs = Array.from(entry.querySelectorAll("input")).filter(inp => !inp.readOnly);
      const i = inputs.indexOf(e.currentTarget);
      if (i >= 0 && i < inputs.length - 1) inputs[i + 1].focus();
    }
  }}
  className={`border rounded-lg px-3 py-2 text-sm transition focus:ring-2 focus:ring-cyan-400 focus:outline-none ${
    f.readOnly
      ? "bg-gray-100 cursor-not-allowed font-semibold text-gray-700"
      : "bg-white hover:border-cyan-400"
  }`}
/>

              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
