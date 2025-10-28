import React, { useState, useEffect } from "react";
import { Trash2, Plus, Grid, Thermometer, Activity, Package, Info } from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

// Field definitions
const fields = [
  { key: "rpm", label: "RPM", type: "number", icon: <Grid size={16} className="text-cyan-600" />, placeholder: "Enter RPM" },
  { key: "metalQty", label: "Metal Quantity", type: "number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter metal quantity" },
  { key: "electricUnit", label: "Electric Unit", type: "number", icon: <Activity size={16} className="text-cyan-600" />, placeholder: "Enter electric unit" },
  { key: "cpc", label: "CPC", icon: <Activity size={16} className="text-cyan-600" />, placeholder: "Enter CPC" },
  { key: "mn2", label: "Mn", type: "number", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter Mn %" },
  { key: "si2", label: "Si", type: "number", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter Si %" },
  { key: "al", label: "Al", type: "number", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter Al %" },
  { key: "perliteOre", label: "Perlite Ore", type: "number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter perlite ore" },
];

const getEmptyRow = () => fields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {});

export default function MetalElectric({ rows: initialRows = [], updateParent }) {
  const [rows, setRows] = useState(initialRows.length ? initialRows : [getEmptyRow()]);

  useEffect(() => {
    const stored = localStorage.getItem("metalElectricRows");
    if (stored) setRows(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("metalElectricRows", JSON.stringify(rows));
    if (updateParent) updateParent(rows);
  }, [rows]);

  const addRow = () => setRows([...rows, getEmptyRow()]);

  const deleteRow = (index) => {
    const newRows = rows.filter((_, i) => i !== index);
    setRows(newRows.length ? newRows : [getEmptyRow()]);
    updateParent?.(newRows);
  };

  const updateCell = (rowIndex, key, value) => {
    const newRows = [...rows];
    newRows[rowIndex][key] = value;
    setRows(newRows);
    updateParent?.(newRows);
  };

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      {rows.map((row, idx) => (
        <div
          key={idx}
          className="entry bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-[#0D2240]/90 from-cyan-600 to-blue-500 relative">
            {/* Centered Title */}
            <h3 className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white flex items-center gap-3">
              <Grid size={28} /> Test & Heat (Metal & Electric) 
            </h3>
            

            {/* Buttons on right */}
            <div className="ml-auto flex gap-2">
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
  <Tippy content={`Enter ${f.label}`}>
    <Info size={16} className="text-gray-400 hover:text-gray-600 cursor-pointer" />
  </Tippy>
</label>

                <input
                  type={f.type || "text"}
                  value={row[f.key] ?? ""}
                  placeholder={f.placeholder}
                  onChange={(e) => updateCell(idx, f.key, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const entry = e.currentTarget.closest(".entry");
                      if (!entry) return;
                      const inputs = Array.from(entry.querySelectorAll("input"));
                      const i = inputs.indexOf(e.currentTarget);
                      if (i >= 0 && i < inputs.length - 1) inputs[i + 1].focus();
                    }
                  }}
                  className="border rounded-lg px-3 py-2 text-sm transition focus:ring-2 focus:ring-cyan-400 focus:outline-none bg-white hover:border-cyan-400"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
