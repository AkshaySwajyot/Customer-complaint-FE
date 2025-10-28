import React, { useState, useEffect } from "react";
import { Trash2, Plus, Grid, Box, Layers, Package, FileText, Info } from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

const fields = [
  { key: "heavy", label: "Heavy", type: "number", icon: <Box size={16} className="text-cyan-600" />, placeholder: "Enter heavy quantity" },
  { key: "commercial", label: "Commercial", type: "number", icon: <Layers size={16} className="text-cyan-600" />, placeholder: "Enter commercial quantity" },
  { key: "tina", label: "Tina", type: "number", icon: <FileText size={16} className="text-cyan-600" />, placeholder: "Enter Tina quantity" },
  { key: "looseTina", label: "Loose Tina", type: "number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter loose Tina quantity" },
  { key: "loose", label: "Loose", type: "number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter loose quantity" },
  { key: "tinaBundle", label: "Tina Bundle", type: "number", icon: <Package size={16} className="text-cyan-600" />, placeholder: "Enter Tina bundle quantity" },
  { key: "spongePellets", label: "Sponge / Pellets", type: "number", icon: <Box size={16} className="text-cyan-600" />, placeholder: "Enter sponge/pellets quantity" },
  { key: "finesDust", label: "-1MM Fines Dust", type: "number", icon: <Box size={16} className="text-cyan-600" />, placeholder: "Enter fines/dust quantity" },
  { key: "remarks", label: "Remarks", icon: <FileText size={16} className="text-cyan-600" />, placeholder: "Enter any remarks" },
];

const getEmptyRow = () => fields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {});

export default function Consumables({ rows: parentRows = [], updateParent }) {
  const [rows, setRows] = useState(parentRows.length ? parentRows : [getEmptyRow()]);

  useEffect(() => {
    const stored = localStorage.getItem("consumablesRows");
    if (stored) setRows(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("consumablesRows", JSON.stringify(rows));
    updateParent?.(rows);
  }, [rows]);

  const addRow = () => {
    const newRows = [...rows, getEmptyRow()];
    setRows(newRows);
    updateParent?.(newRows);
  };

  const deleteRow = (index) => {
    const newRows = rows.filter((_, i) => i !== index);
    const finalRows = newRows.length ? newRows : [getEmptyRow()];
    setRows(finalRows);
    updateParent?.(finalRows);
  };

  const updateCell = (rowIndex, key, value) => {
    const newRows = [...rows];
    newRows[rowIndex] = { ...newRows[rowIndex], [key]: value };
    setRows(newRows);
    updateParent?.(newRows);
  };

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="entry bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
        >
          {/* Section Header */}
          <div className="flex justify-between items-center px-6 py-4 bg-[#0D2240]/90 from-cyan-600 to-blue-500 relative">
            <h3 className="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white flex items-center gap-2">
              <Grid size={20} /> Test and Heat (Consumables) 
            </h3>
            <div className="flex gap-2 ml-auto">
              <Tippy content="Delete this entry">
                <button
                  onClick={() => deleteRow(rowIndex)}
                  className="p-1.5 rounded-full bg-red-500 hover:bg-red-600 text-white transition"
                >
                  <Trash2 size={18} />
                </button>
              </Tippy>
              {rowIndex === rows.length - 1 && (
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
  <Tippy content={f.placeholder}>
    <Info size={16} className="text-gray-400 hover:text-gray-600 cursor-pointer" />
  </Tippy>
</label>

                <input
                  type={f.type || "text"}
                  value={row[f.key] ?? ""}
                  placeholder={f.placeholder}
                  onChange={(e) => updateCell(rowIndex, f.key, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const entry = e.currentTarget.closest(".entry");
                      if (!entry) return;
                      const inputs = Array.from(entry.querySelectorAll("input"));
                      const idx = inputs.indexOf(e.currentTarget);
                      if (idx >= 0 && idx < inputs.length - 1) inputs[idx + 1].focus();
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
