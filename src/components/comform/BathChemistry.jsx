import React, { useState, useEffect } from "react";
import { Trash2, Plus, Grid, Thermometer, Clock, Activity, Info } from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

// Field definitions
const fields = [
  { key: "patchingNo", label: "Patching No", tooltip: "Enter patching number", icon: <Grid size={16} className="text-cyan-600" />, placeholder: "Enter patching number" },
  { key: "bathTime", label: "Bath Time", type: "number", tooltip: "Duration of bath time", icon: <Clock size={16} className="text-cyan-600" />, placeholder: "Enter bath time" },
  { key: "bathC", label: "Bath C %", type: "number", tooltip: "Carbon % during bath", icon: <Activity size={16} className="text-cyan-600" />, placeholder: "Enter bath C %" },
  { key: "finalC", label: "Final C% (0.80 - 0.90)", type: "number", tooltip: "Final carbon percentage", icon: <Activity size={16} className="text-cyan-600" />, placeholder: "Enter final C %" },
  { key: "mn", label: "Mn % (0.70 - 0.80)", type: "number", tooltip: "Manganese percentage", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter Mn %" },
  { key: "s", label: "S % (0.040 Max)", type: "number", tooltip: "Sulphur percentage", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter S %" },
  { key: "p", label: "P % (0.045 Max)", type: "number", tooltip: "Phosphorus percentage", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter P %" },
  { key: "si", label: "Si % (0.60 - 0.70)", type: "number", tooltip: "Silicon percentage", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter Si %" },
  { key: "cr", label: "Cr %", type: "number", tooltip: "Chromium percentage", icon: <Thermometer size={16} className="text-cyan-600" />, placeholder: "Enter Cr %" },
];

const getEmptyRow = () => fields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {});

export default function BathChemistry({ rows: parentRows = [], updateParent }) {
  const [rows, setRows] = useState(parentRows.length ? parentRows : [getEmptyRow()]);

  useEffect(() => {
    const stored = localStorage.getItem("bathRows");
    if (stored) setRows(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("bathRows", JSON.stringify(rows));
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
            <h3 className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white flex items-center gap-2">
  <Grid size={28} />Test & Heat(Bath & Chemistry) 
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
