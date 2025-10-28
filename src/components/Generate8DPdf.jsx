// src/components/Generate8DPdf.jsx
import React from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from "../assets/image.jpg"; // Ensure this path is correct

// User-friendly field definitions — same as FinalPreview.jsx
const stepFields = {
  d0: [
    { key: "eventNo", label: "Event ID" },
    { key: "plantLine", label: "Plant / Line" },
    { key: "partName", label: "Part Name" },
    { key: "lotSerial", label: "Lot / Serial" },
    { key: "defectCode", label: "Defect Code" },
    { key: "dateDiscovered", label: "Date Discovered" },
    { key: "reportedBy", label: "Reported By" },
    { key: "personName", label: "Person Name" },
    { key: "department", label: "Department" },
    { key: "companyName", label: "Company" },
    { key: "contactPerson", label: "Contact Person" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Primary Email" },
    { key: "additionalEmails", label: "Team Members" },
  ],
  d2: [
    { key: "problemStatement", label: "Problem Statement" },
    { key: "what", label: "WHAT" },
    { key: "why", label: "WHY" },
    { key: "where", label: "WHERE" },
    { key: "when", label: "WHEN" },
    { key: "who", label: "WHO" },
    { key: "how", label: "HOW" },
    { key: "howMuch", label: "Impact (HOW MUCH)" },
  ],
  d3: [
    { key: "problemStatement", label: "Problem Statement" },
    { key: "hasContainment", label: "Containment Actions?" },
    { key: "actions", label: "Containment Actions" },
  ],
  d4: [
    { key: "rootCauseSummary", label: "Root Cause Summary" },
    { key: "businessProcessFlaws", label: "Business Process Flaws?" },
    { key: "whyNotDetected", label: "Why Not Detected?" },
  ],
  d5: [
    { key: "actions", label: "Corrective Actions" },
  ],
  d6: [
    { key: "implementationDate", label: "Implementation Date & Time" },
    { key: "communicatedToStakeholders", label: "Communicated to Stakeholders?" },
    { key: "notes", label: "Notes / Comments" },
  ],
  d7: [
    { key: "additionalMeasuresNeeded", label: "Additional Measures Needed?" },
    { key: "lessonsLearned", label: "Lessons Learned" },
    { key: "proceduresUpdated", label: "Procedures Updated?" },
  ],
  d8: [
    { key: "rewardDescription", label: "Reward Description" },
    { key: "additionalRecommendations", label: "Additional Recommendations" },
    { key: "teamLeaderName", label: "Team Leader Name" },
    { key: "signatureDate", label: "Signature Date & Time" },
  ],
};

const steps = ["D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"];

// Helper: Format value for PDF
const formatPdfValue = (value) => {
  if (value == null || value === "" || value === "-") return "—";

  // Handle dates and datetimes
  if (typeof value === "string") {
    // ISO datetime: "2025-10-04T10:30:00"
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
      try {
        return new Date(value).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {}
    }
    // Date only: "2025-10-04"
    else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      try {
        return new Date(value).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      } catch {}
    }
  }

  // Handle arrays
  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    // Array of strings (e.g., emails)
    if (value.every(item => typeof item === "string")) {
      return value.join(", ");
    }
    // Array of action objects (e.g., { action: "..." })
    if (value[0] && typeof value[0] === "object") {
      return value
        .map(item => item.action || item.text || JSON.stringify(item))
        .join("; ");
    }
    return value.join(", ");
  }

  // Handle objects (fallback)
  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
};

export default function Generate8DPdf({ title, formData }) {
  const generatePdf = () => {
    const pdf = new jsPDF("p", "pt", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();

    // ----------- HEADER WITH LOGO -----------
    try {
      pdf.addImage(logo, "JPEG", 40, 20, 60, 60); // Adjust size/position as needed
    } catch (err) {
      console.warn("Logo not loaded:", err);
    }
    pdf.setFontSize(20);
    pdf.setTextColor(40);
    pdf.text("8D Problem Solving Report", pageWidth / 2, 50, { align: "center" });

    const eventNo = formData?.d0?.[0]?.eventNo || "EVT-001";
    pdf.setFontSize(12);
    pdf.text(`Event Number: ${eventNo}`, pageWidth / 2, 70, { align: "center" });
    pdf.line(40, 80, pageWidth - 40, 80);

    // ----------- EVENT INFO -----------
    const owner = formData?.d0?.[0]?.reportedBy || "N/A";
    const status = formData?.status || "Open";
    const created = formData?.d0?.[0]?.dateDiscovered
      ? new Date(formData.d0[0].dateDiscovered).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

    autoTable(pdf, {
      startY: 90,
      body: [
        ["Owner", owner, "Status", status],
        ["Severity", "Medium", "Created", created],
      ],
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 5, textColor: 40 },
      headStyles: { fillColor: [245, 245, 245], textColor: 40, fontStyle: "bold" },
      columnStyles: { 0: { cellWidth: 100 }, 1: { cellWidth: 150 }, 2: { cellWidth: 100 }, 3: { cellWidth: 150 } },
    });

    // ----------- Dates Helper -----------
    const d0Planned = new Date(formData?.d0?.[0]?.plannedCompletion || new Date());
    const d0Actual = new Date(formData?.d0?.[0]?.actualCompletion || new Date());
    const addDays = (date, days) => {
      const copy = new Date(date);
      copy.setDate(copy.getDate() + days);
      return copy;
    };
    const formatDate = (date) => {
      if (!date || isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    };

    // ----------- STEPS D0–D8 -----------
    steps.forEach((s, idx) => {
      const stepKey = s.toLowerCase();
      const stepData = formData[stepKey] || [];
      const hasData = stepData.length > 0 && stepData[0] && Object.keys(stepData[0]).length > 0;

      let plannedDate = stepData[0]?.plannedCompletion
        ? new Date(stepData[0].plannedCompletion)
        : idx === 0
        ? d0Planned
        : idx === 1 || idx === 2
        ? addDays(d0Planned, 2)
        : addDays(d0Planned, 3);

      let actualDate = stepData[0]?.actualCompletion
        ? new Date(stepData[0].actualCompletion)
        : idx === 0
        ? d0Actual
        : idx === 1 || idx === 2
        ? addDays(d0Actual, 2)
        : addDays(d0Actual, 3);

      const startY = pdf.lastAutoTable ? pdf.lastAutoTable.finalY + 15 : 130;

      // Step Header
      autoTable(pdf, {
        startY,
        head: [[`${s} Step`, "Planned Completion", "Actual Completion"]],
        body: [["", formatDate(plannedDate), formatDate(actualDate)]],
        theme: "grid",
        styles: { fontSize: 10, cellPadding: 5, textColor: 40 },
        headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: "bold" },
      });

      if (s === "D1" && hasData) {
        const d1 = stepData[0];

        // --- Part 1: Key D1 Fields ---
        const keyFields = [
          { label: "Team Leader", value: d1.teamLeader || "—" },
          { label: "Date Formed", value: formatPdfValue(d1.dateFormed) },
          { label: "Team Responsibilities", value: formatPdfValue(d1.responsibilities) },
        ];

        autoTable(pdf, {
          startY: pdf.lastAutoTable.finalY + 5,
          head: [["Field", "Value"]],
          body: keyFields.map(f => [f.label, f.value]),
          styles: { fontSize: 9, cellPadding: 3, textColor: 40 },
          headStyles: { fillColor: [230, 230, 230], textColor: 40, fontStyle: "bold" },
        });

        // --- Part 2: Team Members Table ---
        const allMembers = [];

        if (Array.isArray(d1.suppliers) && d1.suppliers.length > 0) {
          d1.suppliers.forEach(s => allMembers.push({
            type: "Supplier",
            name: s.name || "—",
            role: s.role || "—",
            department: s.department || "—",
            contact: s.contact || "—"
          }));
        }

        if (Array.isArray(d1.customers) && d1.customers.length > 0) {
          d1.customers.forEach(c => allMembers.push({
            type: "Customer",
            name: c.name || "—",
            role: c.role || "—",
            department: c.department || "—",
            contact: c.contact || "—"
          }));
        }

        if (allMembers.length > 0) {
          autoTable(pdf, {
            startY: pdf.lastAutoTable.finalY + 8,
            head: [["Type", "Name", "Role", "Department", "Contact"]],
            body: allMembers.map(m => [m.type, m.name, m.role, m.department, m.contact]),
            styles: { fontSize: 8, cellPadding: 2.5, textColor: 40 },
            headStyles: { fillColor: [230, 230, 230], textColor: 40, fontStyle: "bold" },
          });
        }

      } else {
        // Use stepFields if defined, else generic (avoid system fields)
        const fields = stepFields[stepKey];
        let tableBody = [];

        if (fields && hasData) {
          const item = stepData[0];
          fields.forEach(field => {
            const value = item[field.key];
            tableBody.push([field.label, formatPdfValue(value)]);
          });
        } else if (hasData) {
          const systemFields = new Set([
            'id', 'eventId', 'createdDate', 'updatedDate', 'companyLogo', 'memberType', 'type', 'actionText', 'rating', 'plannedCompletion', 'actualCompletion'
          ]);
          const item = stepData[0];
          Object.entries(item).forEach(([k, v]) => {
            if (systemFields.has(k)) return;
            tableBody.push([k, formatPdfValue(v)]);
          });
        } else {
          tableBody.push(["No data available", "—"]);
        }

        autoTable(pdf, {
          startY: pdf.lastAutoTable.finalY + 5,
          head: [["Field", "Value"]],
          body: tableBody,
          styles: { fontSize: 9, cellPadding: 3, textColor: 40 },
          headStyles: { fillColor: [230, 230, 230], textColor: 40, fontStyle: "bold" },
        });
      }
    });

    // ----------- FOOTER -----------
    const pageCount = pdf.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(100);
      pdf.text(`Page ${i} of ${pageCount}`, pageWidth - 60, 820);
    }

    pdf.save(`${title || "8D_Report"}.pdf`);
  };

  return (
    <button
      onClick={generatePdf}
      className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
    >
      Download PDF
    </button>
  );
}