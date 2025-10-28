// src/components/FinalPreview.jsx
import React from "react";

export default function FinalPreview({ formData, approvals }) {
  const stepsOrder = [
    "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"
  ];

  const stepTitles = {
    d0: "D0 – Plan & Contain",
    d1: "D1 – Form the Team",
    d2: "D2 – Describe the Problem",
    d3: "D3 – Interim Containment Actions",
    d4: "D4 – Root Cause Analysis",
    d5: "D5 – Permanent Corrective Actions",
    d6: "D6 – Implement & Validate PCAs",
    d7: "D7 – Prevent Recurrence",
    d8: "D8 – Close & Recognize",
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg max-w-4xl mx-auto my-6 border border-gray-200">
      <h1 className="text-2xl font-bold text-center mb-6">8D Report - Final Preview</h1>

      {/* Step-wise Data */}
      {stepsOrder.map((stepKey) => {
        const rows = formData[stepKey];
        return (
          <div key={stepKey} className="mb-8">
            <h2 className="text-xl font-semibold mb-4 border-b pb-1">{stepTitles[stepKey]}</h2>
            {rows && rows.length > 0 ? (
              rows.map((row, idx) => (
                <div key={idx} className="bg-gray-50 p-4 mb-3 rounded-lg shadow-sm border">
                  {Object.entries(row).map(([key, value]) => (
                    <div key={key} className="flex mb-1">
                      <span className="font-semibold w-48">{key}:</span>
                      <span>{value || "-"}</span>
                    </div>
                  ))}
                </div>
              ))
            ) : (
              <p className="text-gray-500 italic">No data filled for this step.</p>
            )}
          </div>
        );
      })}


    </div>
  );
}
