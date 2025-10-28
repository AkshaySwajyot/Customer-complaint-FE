// src/components/steps/D1FormTeam.jsx
import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  Trash2,
  CalendarDays,
  UserCircle2,
  Info,
  Eye,
  X,
} from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import axios from "axios";
import Drawer from "../Drawer";
import FinalPreview from "./FinalPreview";

export default function D1FormTeam({ eventId, updateParent }) {
  const [rows, setRows] = useState([
    {
      eventId: eventId || "",
      teamLeader: "",
      dateFormed: "",
      responsibilities: "",
      suppliers: [{ name: "", role: "", department: "", contact: "" }],
      customers: [],
      showCustomers: false,
    },
  ]);
  const [recordId, setRecordId] = useState(null);
  const [existingData, setExistingData] = useState({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    const fetchRecord = async () => {
      if (!eventId) return;
      try {
        const res = await axios.get(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data/${eventId}`);
        if (res.data?.data) {
          const eventData = res.data.data;
          if (eventData.content?.d1 && Array.isArray(eventData.content.d1) && eventData.content.d1.length > 0) {
            const d1Data = eventData.content.d1[0];
            setRecordId(eventData.id || eventData.eventNo);
            setExistingData(eventData);
            setRows([d1Data]);
          }
        }
      } catch (err) {
        console.error("Error fetching existing event:", err);
      }
    };
    fetchRecord();
  }, [eventId]);

  const updateRows = (newRows) => setRows(newRows);

  const handleChange = (index, e) => {
    const newRows = [...rows];
    newRows[index][e.target.name] = e.target.value;
    updateRows(newRows);
  };

  const handleMemberChange = (rowIndex, type, memberIndex, e) => {
    const newRows = [...rows];
    newRows[rowIndex][type][memberIndex][e.target.name] = e.target.value;
    updateRows(newRows);
  };

  const addMember = (rowIndex, type) => {
    const newRows = [...rows];
    newRows[rowIndex][type].push({ name: "", role: "", department: "", contact: "" });
    updateRows(newRows);
  };

  const removeMember = (rowIndex, type, memberIndex) => {
    const newRows = [...rows];
    newRows[rowIndex][type].splice(memberIndex, 1);
    updateRows(newRows);
  };

  const toggleCustomers = (rowIndex, checked) => {
    const newRows = [...rows];
    newRows[rowIndex].showCustomers = checked;
    if (!checked) newRows[rowIndex].customers = [];
    updateRows(newRows);
  };

  const handleSubmit = async () => {
    try {
      const payload = { d1: rows };
      const formData = new FormData();
      formData.append('jsonContent', JSON.stringify(payload));
      if (recordId) {
        const eventNo = rows[0].eventId || recordId;
        await axios.put(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data/${eventNo}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert("D1 form updated successfully!");
      } else {
        const res = await axios.post("https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data", formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data?.data?.id) {
          setRecordId(res.data.data.id);
          const newRows = [...rows];
          newRows[0].eventId = res.data.data.id;
          setRows(newRows);
        }
        alert("D1 form saved successfully!");
      }
      if (updateParent) updateParent(rows);
    } catch (err) {
      console.error(err);
      alert("Failed to submit D1 form.");
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto px-2 sm:px-4">
      {/* Header - Responsive */}
      <div className="relative bg-[#2242a1]/80 text-white px-4 py-3 sm:px-6 sm:py-4 rounded-t-2xl border-t-4 sm:border-t-[10px] border-[#ee161f]/80 shadow">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h2 className="text-base sm:text-lg md:text-xl font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white/90" />
            D1 – Form the Team
            {eventId && (
              <span className="text-xs sm:text-sm font-normal bg-white/20 px-2 py-0.5 rounded-full">
                {eventId}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="flex items-center gap-1 sm:gap-2 bg-white/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg hover:bg-white/20 transition text-xs sm:text-sm"
          >
            <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
            Preview Full Report
          </button>
        </div>
      </div>
      
      {/* Form - Responsive */}
      <div className="bg-white p-4 sm:p-6 rounded-b-2xl shadow-lg border border-gray-100 space-y-4 sm:space-y-6">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="space-y-4">
            {/* Event ID */}
            <div>
              <label className="font-semibold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                Event ID
                <Tippy content="Enter the Event Number from D0 Plan">
                  <Info className="w-4 h-4 text-gray-400 cursor-pointer" />
                </Tippy>
              </label>
              <input
                type="text"
                name="eventId"
                value={row.eventId}
                onChange={(e) => handleChange(rowIndex, e)}
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-500"
              />
            </div>
            {/* Team Leader */}
            <div>
              <label className="font-semibold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                <UserCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                Team Leader
              </label>
              <input
                type="text"
                name="teamLeader"
                value={row.teamLeader}
                onChange={(e) => handleChange(rowIndex, e)}
                placeholder="Enter Team Leader Name"
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-500"
              />
            </div>
            {/* Date Formed */}
            <div>
              <label className="font-semibold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                <CalendarDays className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                Date Formed
              </label>
              <input
                type="date"
                name="dateFormed"
                value={row.dateFormed}
                onChange={(e) => handleChange(rowIndex, e)}
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-500"
              />
            </div>
            {/* Responsibilities */}
            <div>
              <label className="font-semibold text-gray-800 text-sm sm:text-base">
                Team Responsibilities
              </label>
              <textarea
                name="responsibilities"
                value={row.responsibilities}
                onChange={(e) => handleChange(rowIndex, e)}
                rows="3"
                placeholder="Define team scope and responsibilities..."
                className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-green-500"
              />
            </div>
            {/* Suppliers */}
            <div className="space-y-2">
              <h3 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                Suppliers (Mandatory)
              </h3>
              {row.suppliers.map((member, memberIndex) => (
                <div
                  key={memberIndex}
                  className="grid grid-cols-1 md:grid-cols-4 gap-2 sm:gap-4 items-center bg-gray-50 p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200"
                >
                  {["name", "role", "department", "contact"].map((field) => (
                    <input
                      key={field}
                      type="text"
                      name={field}
                      placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                      value={member[field]}
                      onChange={(e) =>
                        handleMemberChange(rowIndex, "suppliers", memberIndex, e)
                      }
                      className="rounded-lg border border-gray-300 px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm shadow-sm focus:ring-2 focus:ring-green-500"
                    />
                  ))}
                  {row.suppliers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMember(rowIndex, "suppliers", memberIndex)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={16} className="sm:w-5 sm:h-5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addMember(rowIndex, "suppliers")}
                className="mt-2 flex items-center gap-2 text-green-600 hover:text-green-800 font-medium text-xs sm:text-sm"
              >
                <UserPlus size={16} className="sm:w-4 sm:h-4" />
                Add Supplier
              </button>
            </div>
            {/* Customers Checkbox */}
            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                checked={row.showCustomers}
                onChange={(e) => toggleCustomers(rowIndex, e.target.checked)}
                id={`customer-checkbox-${rowIndex}`}
                className="w-4 h-4"
              />
              <label htmlFor={`customer-checkbox-${rowIndex}`} className="font-semibold text-gray-800 text-sm sm:text-base">
                Add Customers
              </label>
            </div>
            {/* Customers Fields */}
            {row.showCustomers && (
              <div className="space-y-2 mt-2">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                  Customers
                </h3>
                {row.customers.map((member, memberIndex) => (
                  <div
                    key={memberIndex}
                    className="grid grid-cols-1 md:grid-cols-4 gap-2 sm:gap-4 items-center bg-gray-50 p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200"
                  >
                    {["name", "role", "department", "contact"].map((field) => (
                      <input
                        key={field}
                        type="text"
                        name={field}
                        placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                        value={member[field]}
                        onChange={(e) =>
                          handleMemberChange(rowIndex, "customers", memberIndex, e)
                        }
                        className="rounded-lg border border-gray-300 px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm shadow-sm focus:ring-2 focus:ring-blue-500"
                      />
                    ))}
                    {row.customers.length > 0 && (
                      <button
                        type="button"
                        onClick={() => removeMember(rowIndex, "customers", memberIndex)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} className="sm:w-5 sm:h-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addMember(rowIndex, "customers")}
                  className="mt-2 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-xs sm:text-sm"
                >
                  <UserPlus size={16} className="sm:w-4 sm:h-4" />
                  Add Customer
                </button>
              </div>
            )}
          </div>
        ))}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSubmit}
            className="mt-4 px-4 py-2 sm:px-6 sm:py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 text-sm sm:text-base"
          >
            Submit D1
          </button>
        </div>
      </div>

      {/* ✅ DRAWER PREVIEW */}
      <Drawer
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title="Full 8D Report Preview"
        children={<FinalPreview eventId={eventId || rows[0].eventId} />}
      />
    </div>
  );
}