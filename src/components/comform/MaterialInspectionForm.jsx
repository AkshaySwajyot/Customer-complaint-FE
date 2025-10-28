// src/components/comform/InspectionForm.jsx
import React, { useEffect, useState, useMemo, useRef} from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Logo from '../../assets/RenewsysLogo.png';
import signatureImg from "../../assets/OperatorSign.png";
import {
  ClipboardList,
  FileText,
  Calendar,
  Layers,
  CheckSquare,
  Tag,
  ClipboardCheck,
  Save,
  Ruler,
  Repeat,
  Eye,
  Factory
} from "lucide-react";

// 📊 INSPECTION ROWS DATA (22 ITEMS)
const TEST_PARAMETERS = [
  {
    id: 1,
    title:   "Visual Defects & Slippery Check on Glass",
    frequency: "Initial start 1st to 4th roll & 1 roll per shift i.e. At the start of shift or For Job change over (Recipe, thickness, width)",
    method: "Visual",
    spec: "No Foreign matters, color, texture & No Undulance on Roll dia CD spread σ should be ≤ 20. No edge humps.\nNo Slippery",
  },
  {
    id: 2,
    title: "Thickness",
    frequency: "Initial start 1st to 4th roll & 1 roll per shift i.e. At the start of shift or For Job change over (Recipe, thickness, width)",
    method: "QAD/TMD/003",
    spec: "As Per W.O +10 %, -5% (µ)",
  },
  {
    id: 3,
    title: "Roll Width",
    frequency: "Initial start 1st to 4th roll & 1 roll per shift i.e. At the start of shift or For Job change over (Recipe, thickness, width)",
    method: "QAD/TMD/006",
    spec: "As Per W.O +1.0/-0 (mm)",
  },
  {
    id: 4,
    title: "Thermal Shrinkage",
    frequency: "Initial start 1st to 4th roll & 1 roll per shift i.e. At the start of shift or For Job change over (Recipe, thickness, width)",
    method: "QAD/TMD/004",
    spec: "MD ≤2%\nTD ≤1%",
  },
  {
    id: 5,
    title: "DSC",
    frequency: "Initial start 1st to 3rd roll &\n1 roll per shift i.e. At the start of shift or For Job change over (Recipe)",
    method: "QAD/TMD/001",
    spec: "10-20 J/gm",
  },
  {
    id: 6,
    title: "Gel Content (Soxhlet)",
    frequency: "For regular, 1 roll / night shift or For Job change over (Recipe) irrespective of shift for OK roll",
    method: "QAD/TMD/002",
    spec: "≥70%",
  },
  {
    id: 7,
    title: "Adhesion (Peel bond) with Glass",
    frequency: "Mixed roll & 1st to 2nd roll of start and 1 roll per shift (At the start of shift)",
    method: "QAD/TMD/007",
    spec: "≥100 N/cm",
  },
  {
    id: 8,
    title: "Adhesion (Peel bond) with Back sheet",
    frequency: "Mixed roll & 1st to 2nd roll of start and 1 roll per shift (At the start of shift)",
    method: "QAD/TMD/007",
    spec: "≥100 N/cm",
  },
  {
    id: 9,
    title: "UV cut-off wavelength",
    frequency: "Mixed roll & 1st to 2nd roll of start and 1 roll per shift (At the start of shift)",
    method: "QAD/TMD/005",
    spec: "360±30nm (For E360)\n230±30nm (For EUVT)",
  },
  {
    id: 10,
    title: "Optical Transmittance",
    frequency: "Mixed roll & 1st to 2nd roll of start and 1 roll per shift (At the start of shift)",
    method: "QAD/TMD/005",
    spec: "≥91%",
  },
  {
    id: 11,
    title: "Yellowness Index-YI (Before PCT)",
    frequency: "Mixed roll & 1st to 2nd roll of start and 1 roll per shift (At the start of shift)",
    method: "QAD/TMD/005",
    spec: "<1.0",
  },
  {
    id: 12,
    title: "YI (After PCT)",
    frequency: "01 sample / WO",
    method: "QAD/TMD/005",
    spec: "<3.0",
  },
  {
    id: 13,
    title: "Volume Resistivity",
    frequency: "01 roll / shift",
    method: "RND/SOP/008",
    spec: "≥1×10¹⁵ Ω·cm",
  },
  {
    id: 14,
    title: "Tensile Strength",
    frequency: "One roll/day (at start of Night shift)",
    method: "RND/SOP/003",
    spec: "15 MPa ±4",
  },
  {
    id: 15,
    title: "Elongation at Break",
    frequency: "One roll/day (at start of Night shift)",
    method: "RND/SOP/003",
    spec: "≥600%",
  },
  {
    id: 16,
    title: "Shore Hardness",
    frequency: "One roll/day (at start of Night shift)",
    method: "RND/SOP/007",
    spec: "65±5 [Shore \"A\"]",
  },
  {
    id: 17,
    title: "COF",
    frequency: "One roll/day (at start of Night shift)",
    method: "QAD/TMD/028",
    spec: "≥0.9",
  },
  {
    id: 18,
    title: "Tearing Strength",
    frequency: "01 roll / shift",
    method: "-",
    spec: "≥11 MPa",
  },
  {
    id: 19,
    title: "Fitness - Packing Material",
    frequency: "01 roll / shift",
    method: "-",
    spec: "Fitment Height should be Ok with C-Box, No Box deformation, Proper Pallet as per approved design\nNo visual Defect",
  },
  {
    id: 20,
    title: "Hot Spot Test & Backsheet Peel off testing",
    frequency: "One roll/day (at start of First shift)",
    method: "RND/SOP/011",
    spec: "Scotch tape - No Delamination on Backsheet",
  },
  {
    id: 21,
    title: "Surface Resistivity",
    frequency: "01 roll / week",
    method: "RND/SOP/008",
    spec: "≥1×10¹⁴ Ω/sq",
  },
  {
    id: 22,
    title: "Crosslinking Degree (by Swelling Test)",
    frequency: "01 roll / batch",
    method: "QAD/TMD/009",
    spec: "≥75%",
  },
];

// ✅ Convert to inspectionRowsData
const inspectionRowsData = TEST_PARAMETERS.map(item => ({
  ...item,
  sn: String(item.id),
  parameter: item.title
}));

const staticRows = inspectionRowsData.map(row => ({
  ...row,
  sn: parseInt(row.sn)
}));

export default function InspectionForm({ onClose, editInspectionId }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [inspectionId, setInspectionId] = useState(editInspectionId || null);
  const [savedRows, setSavedRows] = useState({});
  const [showPreviewDrawer, setShowPreviewDrawer] = useState(false);
  const [viewType, setViewType] = useState("normal");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
const workOrderInputRef = useRef(null);
const rollNoInputRef = useRef(null);
  const initialRows = inspectionRowsData.reduce((acc, row) => {
    acc[row.sn] = { actual: "", remarks: "" };
    return acc;
  }, {});

  const [formData, setFormData] = useState({
    product: "",
    line: "",
    date: new Date().toISOString().split('T')[0],
    shift: "",
    workOrder: "",
    rollNo: "",
    rows: initialRows,
    checkedBy: "",
    role: "",
    checkedDate: new Date().toISOString().split('T')[0],
    checkedTime: new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
  });

  // Load user and existing inspection
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setFormData(prev => ({
          ...prev,
          checkedBy: user.name || user.username || "",
          role: user.role || ""
        }));
      } catch (error) {
        console.warn("Invalid user data in localStorage");
      }
    }
    if (editInspectionId) {
      loadExistingInspection(editInspectionId);
    }
  }, [editInspectionId]);

  const loadExistingInspection = async (id) => {
    try {
      setIsLoading(true);
      const response = await axios.get(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/public/json-data/${id}`);
      if (response.data.success) {
        const existingData = JSON.parse(response.data.data.jsonContent);
        setFormData(prev => ({
          ...prev,
          product: existingData.product || "",
          line: existingData.line || "",
          date: existingData.date || "",
          shift: existingData.shift || "",
          workOrder: existingData.workOrder || "",
          rollNo: existingData.rollNo || "",
          rows: existingData.rows || initialRows,
          checkedBy: existingData.checkedBy || prev.checkedBy,
          role: existingData.role || prev.role,
          checkedDate: existingData.checkedDate || prev.checkedDate,
          checkedTime: existingData.checkedTime || prev.checkedTime,
        }));
        const saved = {};
        if (existingData.rows) {
          Object.keys(existingData.rows).forEach(sn => {
            if (existingData.rows[sn].actual?.trim()) {
              saved[sn] = true;
            }
          });
        }
        setSavedRows(saved);
        const nextStep = getNextPendingStep(existingData.rows);
        setStep(nextStep);
      }
    } catch (error) {
      console.error("Error loading inspection:", error);
      alert("Failed to load inspection data.");
    } finally {
      setIsLoading(false);
    }
  };

  const getNextPendingStep = (rows = formData.rows) => {
    for (let i = 1; i <= inspectionRowsData.length; i++) {
      const sn = inspectionRowsData[i - 1].sn;
      if (!rows[sn]?.actual?.trim()) return i;
    }
    return 1;
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowLeft' && step > 0) {
        e.preventDefault();
        setDirection(-1);
        setStep(prev => prev - 1);
      } else if (e.key === 'ArrowRight' && step < inspectionRowsData.length) {
        e.preventDefault();
        setDirection(1);
        setStep(prev => prev + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [step]);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleRowChange = (sn, field, value) => {
    setFormData(prev => ({
      ...prev,
      rows: {
        ...prev.rows,
        [sn]: { ...prev.rows[sn], [field]: value }
      }
    }));
  };

  // Start new inspection
  const handleStart = async () => {
    const { product, line, date, shift, workOrder, rollNo } = formData;
    if (!product || !line || !date || !shift || !workOrder || !rollNo) {
      alert("Please fill all basic information fields");
      return;
    }
    const storedUser = localStorage.getItem('user');
    let userObj = storedUser ? JSON.parse(storedUser) : null;

    const fullRows = {};
    inspectionRowsData.forEach(row => {
      fullRows[row.sn] = {
        parameter: row.parameter,
        frequency: row.frequency,
        method: row.method,
        spec: row.spec,
        actual: "",
        remarks: ""
      };
    });

    const now = new Date();
    const payload = {
      product: formData.product,
      line: formData.line,
      date: formData.date,
      shift: formData.shift,
      workOrder: formData.workOrder,
      rollNo: formData.rollNo,
      rows: fullRows,
      checkedBy: userObj?.name || userObj?.username || "",
      role: userObj?.role || "INITIATOR",
      checkedDate: now.toISOString().split('T')[0],
      checkedTime: now.toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      formName: "InProcess & Final Inspection Report For POE Encapsulant",
      status: "OPEN"
    };

    try {
      setIsLoading(true);
      const res = await axios.post("https://qsutrarmsclm.hub.swajyot.co.in:8441/api/public/json-data", payload);
      if (res.data.success) {
        const id = res.data.data.id;
        setInspectionId(id);
        setStep(1);
        setDirection(1);
        alert("✅ Inspection started! You can now fill the parameters.");
      } else {
        alert("Failed to start inspection: " + res.data.message);
      }
    } catch (err) {
      console.error("Start error:", err);
      alert("Failed to start. Check console.");
    } finally {
      setIsLoading(false);
    }
  };
const moveCursorToEnd = (input) => {
  if (input) {
    setTimeout(() => {
      const { value } = input;
      input.setSelectionRange(value.length, value.length);
    }, 0);
  }
};
  // Save individual row
  const handleSaveRow = async () => {
    if (!inspectionId) {
      alert("No inspection ID found. Please start the inspection first.");
      return;
    }
    const sn = inspectionRowsData[step - 1].sn;
    const { actual, remarks } = formData.rows[sn];
    if (!actual?.trim()) {
      alert("Please enter actual value before saving");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axios.post(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/public/json-data/${inspectionId}/rows`, {
        rows: { [sn]: { actual: actual.trim(), remarks: remarks.trim() } }
      });
      if (response.data.success) {
        setSavedRows(prev => ({ ...prev, [sn]: true }));
        alert("✅ Row saved successfully!");
        const nextStep = getNextPendingStep();
        if (nextStep !== step) {
          setDirection(1);
          setStep(nextStep);
        }
      } else {
        throw new Error(response.data.message || "Save failed");
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("Save failed: " + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  // Final submit
  const handleSubmit = async () => {
    if (!inspectionId) return;

    // Save any unsaved rows with data
    const unsavedRowsWithData = inspectionRowsData.filter(row => {
      const rowData = formData.rows[row.sn];
      return rowData?.actual && rowData.actual.trim() !== "" && !savedRows[row.sn];
    });

    if (unsavedRowsWithData.length > 0) {
      try {
        const rowUpdates = {};
        unsavedRowsWithData.forEach(row => {
          const rowData = formData.rows[row.sn];
          rowUpdates[row.sn] = {
            actual: rowData.actual.trim(),
            remarks: rowData.remarks.trim()
          };
        });
        await axios.post(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/public/json-data/${inspectionId}/rows`, {
          rows: rowUpdates
        });
      } catch (saveError) {
        console.error("Error saving unsaved rows:", saveError);
        alert("Failed to save some row data. Please try again.");
        return;
      }
    }

    // Check for any unfilled rows (including Row 6)
    const unfilledRows = inspectionRowsData.filter(row => {
      const r = formData.rows[row.sn];
      return !r?.actual || r.actual.trim() === "";
    });

    if (unfilledRows.length > 0) {
      if (!confirm(`You have ${unfilledRows.length} unfilled parameters. Do you want to submit anyway?`)) {
        return;
      }
    }

    try {
      setIsLoading(true);
      const response = await axios.post(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/public/json-data/${inspectionId}/rows`, {
        status: "SUBMITTED"
      });
      if (response.data.success) {
        alert("✅ Inspection submitted successfully!");
        if (onClose) onClose();
        else navigate('/dashboard');
      } else {
        throw new Error(response.data.message || "Submission failed");
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Submission failed: " + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreview = () => {
    if (!inspectionId && step === 0) {
      alert("Please start the inspection first.");
      return;
    }
    setShowPreviewDrawer(true);
  };

  const handleContinue = () => {
    const nextStep = getNextPendingStep();
    setStep(nextStep);
    setDirection(1);
  };

  const getStepStatus = (index) => {
    if (index === 0) {
      const { product, line, date, shift, workOrder, rollNo } = formData;
      if (!product && !line && !date && !shift && !workOrder && !rollNo) return "empty";
      if (product && line && date && shift && workOrder && rollNo) return "complete";
      return "pending";
    } else {
      const sn = inspectionRowsData[index - 1].sn;
      const rowData = formData.rows[sn];
      if (!rowData?.actual?.trim()) return "pending";
      return "complete";
    }
  };

  const getStepClasses = (index) => {
    const status = getStepStatus(index);
    if (step === index) return "bg-blue-600 text-white border-blue-600";
    if (status === "complete") return "bg-green-500 text-white border-green-500";
    if (status === "pending") return "bg-indigo-200 text-black border-orange-300";
    return "bg-white text-gray-800 border-gray-400";
  };

  const variants = {
    enter: (dir) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1, transition: { duration: 0.4 } },
    exit: (dir) => ({ x: dir > 0 ? -300 : 300, opacity: 0, transition: { duration: 0.4 } }),
  };

  const isRowSaved = step > 0 && savedRows[inspectionRowsData[step - 1].sn];

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6 relative mt-20 flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
 <div className="max-w-6xl mx-auto p-6 pt-12 relative">
        <h1 className="text-4xl text-center mb-10 capitalize text-gray-900">
       In  process  Final   Inspection <br/> for  EPE  Encapsulant
CONSERV E2P 360     CONSERV E2P UVT
      </h1>

      {/* Step Toggle Buttons */}
      <div className="flex gap-1 overflow-x-auto justify-center mb-6">
        <button
          className={`w-8 h-8 flex items-center justify-center rounded-full border-2 text-sm font-bold flex-shrink-0 ${getStepClasses(0)}`}
          onClick={() => { setDirection(0); setStep(0); }}
        >
          H
        </button>
        {inspectionRowsData.map((row) => (
          <button
            key={row.sn}
            className={`w-8 h-8 flex items-center justify-center rounded-full border-2 text-sm font-bold flex-shrink-0 ${getStepClasses(parseInt(row.sn))}`}
            onClick={() => {
              setDirection(parseInt(row.sn) > step ? 1 : -1);
              setStep(parseInt(row.sn));
            }}
          >
            {row.sn}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200"
        >
          <div className="w-full bg-white rounded-full-3xl shadow-lg">
            {/* Top accent bar — soft teal to coral */}
<div className="h-2 bg-gradient-to-r from-teal-500 via-amber-400 to-teal-500"></div>

{/* Main header — deep indigo to soft blue */}
<div className="bg-gradient-to-r from-indigo-700 to-blue-400 text-center py-4 flex justify-center items-center gap-4 border-b border-indigo-800 rounded-t-xl relative">
              <img src={Logo} alt="Logo" className="absolute left-8 top-1/2 transform -translate-y-1/2 h-14 w-18" />
              <ClipboardList size={28} className="text-white" />
              <h2 className="text-2xl md:text-3xl font-semibold capitalize text-white">
                {step === 0 ? "Basic Info" : inspectionRowsData[step - 1].parameter}
              </h2>
            </div>
          </div>
          <div className="p-8 text-lg space-y-6">
            {step === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Product, Line, Date, Shift, Work Order, Roll No — same as before */}
                <div>
                  <label className="block text-gray-700 font-medium mb-1">Product</label>
                  <div className="flex items-center gap-3">
                    <Tag size={22} className="text-gray-600 flex-shrink-0" />
<input
  type="text"
  value={formData.product}
  onChange={(e) => handleChange("product", e.target.value)}
  className="border border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none"
  placeholder="Enter product name"
  autoFocus
/>                  </div>
                </div>
                <div className="w-full">
                  <label className="block text-gray-700 font-medium mb-1 flex items-center gap-2"><Factory size={18} className="text-gray-600" /> Line</label>
                  <select value={formData.line} onChange={(e) => handleChange("line", e.target.value)} className="border border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none">
                    <option value="">Select Line</option>
                    <option value="BE-1">BE-1</option>
                    <option value="BE-2">BE-2</option>
                    <option value="BE-3">BE-3</option>
                    <option value="BE-4">BE-4</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-1">Date</label>
                  <div className="flex items-center gap-3">
                    <Calendar size={22} className="text-gray-600 flex-shrink-0" />
                    <input type="date" value={formData.date} onChange={(e) => handleChange("date", e.target.value)} className="border border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-1">Shift</label>
                  <div className="flex items-center gap-3">
                    <Layers size={22} className="text-gray-600 flex-shrink-0" />
                    <select value={formData.shift} onChange={(e) => handleChange("shift", e.target.value)} className="border border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none">
                      <option value="">Select Shift</option>
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Night">Night</option>
                    </select>
                  </div>
                </div>
               {/* Work Order */}
<div>
  <label className="block text-gray-700 font-medium mb-1">Work Order No</label>
  <div className="flex items-center gap-3">
    <FileText size={22} className="text-gray-600 flex-shrink-0" />
    <input
      ref={workOrderInputRef}
      type="text"
      value={formData.workOrder || "#"}
      onChange={(e) => handleChange("workOrder", e.target.value)}
      onFocus={(e) => moveCursorToEnd(e.target)}
      className="border border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none"
    />
  </div>
</div>

{/* Roll No */}
<div>
  <label className="block text-gray-700 font-medium mb-1">Roll No</label>
  <div className="flex items-center gap-3">
    <FileText size={22} className="text-gray-600 flex-shrink-0" />
    <input
      ref={rollNoInputRef}
      type="text"
      value={formData.rollNo || "#"}
      onChange={(e) => handleChange("rollNo", e.target.value)}
      onFocus={(e) => moveCursorToEnd(e.target)}
      className="border border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none"
    />
  </div>

                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {/* BASIC INFO SUMMARY */}
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-300 divide-y divide-gray-300 text-sm">
                    <thead className="bg-blue-100">
                      <tr>
                        <th className="px-2 py-1.5 font-medium text-gray-700 border border-gray-300 text-center"><Tag size={14} className="text-gray-600" /> Product</th>
                        <th className="px-2 py-1.5 font-medium text-gray-700 border border-gray-300 text-center"><Factory size={14} className="text-gray-600" /> Line</th>
                        <th className="px-2 py-1.5 font-medium text-gray-700 border border-gray-300 text-center"><Calendar size={14} className="text-gray-600" /> Date</th>
                        <th className="px-2 py-1.5 font-medium text-gray-700 border border-gray-300 text-center"><CheckSquare size={14} className="text-gray-600" /> Shift</th>
                        <th className="px-2 py-1.5 font-medium text-gray-700 border border-gray-300 text-center"><ClipboardList size={14} className="text-gray-600" /> Work Order NO</th>
                        <th className="px-2 py-1.5 font-medium text-gray-700 border border-gray-300 text-center"><FileText size={14} className="text-gray-600" /> Roll No</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-300">
                      <tr>
                        <td className="px-2 py-1.5 border border-gray-300 text-gray-800 text-center">{formData.product || "—"}</td>
                        <td className="px-2 py-1.5 border border-gray-300 text-gray-800 text-center">{formData.line || "—"}</td>
                        <td className="px-2 py-1.5 border border-gray-300 text-gray-800 text-center">{formData.date?.split('-').reverse().join('/') || "—"}</td>
                        <td className="px-2 py-1.5 border border-gray-300 text-gray-800 text-center">{formData.shift || "—"}</td>
                        <td className="px-2 py-1.5 border border-gray-300 text-gray-800 text-center">{formData.workOrder || "—"}</td>
                        <td className="px-2 py-1.5 border border-gray-300 text-gray-800 text-center">{formData.rollNo || "—"}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* STATIC REFERENCE DATA */}
                <div className="p-0.1 border-gray-300 rounded-lg overflow-hidden">
                  <table className="w-full text-lg border-collapse">
                    <thead className="bg-blue-100">
                      <tr>
                        <th className="p-3 text-center border border-gray-300 font-medium"><Repeat size={20} /> Frequency / Sampling Plan</th>
                        <th className="p-3 text-center border border-gray-300 font-medium"><FileText size={20} /> Test Method</th>
                        <th className="p-3 text-center border border-gray-300 font-medium"><Ruler size={20} /> Specification</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-3 text-center border border-gray-300 align-middle whitespace-pre-line bg-white">{inspectionRowsData[step - 1].frequency}</td>
                        <td className="p-3 text-center border border-gray-300 align-middle bg-white">{inspectionRowsData[step - 1].method || "—"}</td>
                        <td className="p-3 text-center border border-gray-300 align-middle whitespace-pre-line bg-white">{inspectionRowsData[step - 1].spec}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* USER INPUTS */}
                <div>
                  <label className="block text-gray-700 font-medium mb-1">Actuals & Roll #</label>
                  <div className="flex items-center gap-3">
                    <ClipboardCheck size={22} className="text-gray-600 flex-shrink-0" />
                    <input
                      type="text"
                      value={formData.rows[inspectionRowsData[step - 1].sn]?.actual || ""}
                      onChange={(e) => handleRowChange(inspectionRowsData[step - 1].sn, "actual", e.target.value)}
                      disabled={isRowSaved}
                      placeholder="e.g., 0.52mm, Roll# BE01-2024"
                      className={`border ${isRowSaved ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'} border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-1">Remarks</label>
                  <div className="flex items-center gap-3">
                    <FileText size={22} className="text-gray-600 flex-shrink-0" />
                    <input
                      type="text"
                      value={formData.rows[inspectionRowsData[step - 1].sn]?.remarks || ""}
                      onChange={(e) => handleRowChange(inspectionRowsData[step - 1].sn, "remarks", e.target.value)}
                      disabled={isRowSaved}
                      placeholder="Optional remarks"
                      className={`border ${isRowSaved ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'} border-gray-300 p-3 rounded-lg w-full text-base focus:ring-2 focus:ring-yellow-400 focus:outline-none`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 items-center relative">
              {step > 0 && (
                <button
                  className="px-6 py-2 bg-blue-600 rounded-lg text-white text-2xl font-bold hover:bg-blue-700 transition flex items-center justify-center disabled:bg-gray-400"
                  onClick={() => { setDirection(-1); setStep(step - 1); }}
                  disabled={isLoading}
                >
                  ←
                </button>
              )}
              {step === 0 && (
                <div className="flex-1 flex justify-center gap-4">
                  {editInspectionId ? (
                    <button
                      className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition shadow-md disabled:bg-gray-400"
                      onClick={handleContinue}
                      disabled={isLoading}
                    >
                      Continue Editing
                    </button>
                  ) : (
                    <button
                      className="px-6 py-2 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition shadow-md disabled:bg-gray-400"
                      onClick={handleStart}
                      disabled={isLoading}
                    >
                      {isLoading ? "Starting..." : "Start Inspection"}
                    </button>
                  )}
                </div>
              )}
              {step > 0 && (
                <div className="flex gap-4">
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded flex items-center gap-1 hover:bg-blue-700 transition disabled:bg-gray-400"
                    onClick={handlePreview}
                    disabled={isLoading}
                  >
                    <Eye size={16} /> Preview
                  </button>
                  {step < inspectionRowsData.length && (
                    <button
                      className="px-4 py-2 bg-green-600 text-white rounded flex items-center gap-1 hover:bg-green-700 transition disabled:bg-gray-400"
                      onClick={handleSaveRow}
                      disabled={isRowSaved || isLoading}
                    >
                      <Save size={16} /> {isLoading ? "Saving..." : "Save"}
                    </button>
                  )}
                  {step < inspectionRowsData.length ? (
                    <button
                      className="px-6 py-2 bg-blue-600 text-white text-2xl font-bold rounded-lg hover:bg-blue-700 transition shadow-md flex items-center justify-center disabled:bg-gray-400"
                      onClick={() => { setDirection(1); setStep(step + 1); }}
                      disabled={isLoading}
                    >
                      →
                    </button>
                  ) : (
                    <button
                      className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition shadow-md disabled:bg-gray-400"
                      onClick={handleSubmit}
                      disabled={isLoading}
                    >
                      {isLoading ? "Submitting..." : "Final Submit"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* PREVIEW DRAWER — same as before, using inspectionRowsData and staticRows */}
      <AnimatePresence>
        {showPreviewDrawer && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black z-40" onClick={() => setShowPreviewDrawer(false)} />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.4 }}
              className="fixed top-0 right-0 w-full md:w-[90%] lg:w-[80%] h-screen bg-white z-50 overflow-y-auto"
            >
              <div className="p-6 h-full">
                <div className="flex justify-end mb-4 gap-2">
                  <button className={`px-4 py-1 rounded ${viewType === "normal" ? "bg-blue-500 text-white" : "bg-gray-200"}`} onClick={() => setViewType("normal")}>
                    <Eye size={16} /> Normal
                  </button>
                  <button className={`px-4 py-1 rounded ${viewType === "report" ? "bg-blue-500 text-white" : "bg-gray-200"}`} onClick={() => setViewType("report")}>
                    <FileText size={16} /> Report
                  </button>
                  <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => setShowPreviewDrawer(false)}>Close</button>
                </div>

                {/* NORMAL & REPORT VIEWS — identical to your original, using inspectionRowsData and staticRows */}
                {viewType === "normal" && (
                  <div className="max-w-6xl p-6 bg-gradient-to-b from-blue-300 via-blue-900 to-blue-900 rounded-xl shadow-xl">
                    <div className="bg-orange-100 rounded-2xl shadow-2xl overflow-hidden p-4 space-y-4">
                      <div className="flex justify-center mb-2"><img src={Logo} alt="Logo" className="h-20" /></div>
                      <div className="w-full bg-blue-900 text-white p-2 flex justify-between items-center">
                        <h2 className="text-1xl tracking-wide text-center w-full">In-Process First Inspection Report For POE Encapsulant</h2>
                        <p>{formData.date || "—"}</p>
                      </div>
                      <div className="grid grid-cols-4 gap-x-2 gap-y-1 border-b pb-1 mb-3 text-sm">
                        <p><strong>Product:</strong> {formData.product || "—"}</p>
                        <p><strong>Line:</strong> {formData.line || "-"}</p>
                        <p><strong>Date:</strong> {formData.checkedDate || new Date().toLocaleDateString()}</p>
                        <p><strong>Shift:</strong> {formData.shift || "-"}</p>
                        <p className="col-span-4"><strong>Work Order #:</strong> {formData.workOrder || "-"}</p>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border border-black table-fixed">
                          <thead className="bg-gray-300">
                            <tr>
                              <th className="border px-1 py-1 w-6">SN</th>
                              <th className="border px-1 py-1 w-32">Test Parameter</th>
                              <th className="border px-1 py-1 w-28">Frequency</th>
                              <th className="border px-1 py-1 w-16">Method</th>
                              <th className="border px-1 py-1 w-24">Specification</th>
                              <th className="border px-1 py-1" colSpan={5}>Actuals & Roll #</th>
                              <th className="border px-1 py-1 w-16">Remarks</th>
                            </tr>
                          </thead>
                          <tbody>
                            {inspectionRowsData.map((row) => {
                              const actual = formData.rows[row.sn]?.actual || "—";
                              const remarks = formData.rows[row.sn]?.remarks || "—";
                              const shouldSpan = [1, 7, 14].includes(parseInt(row.sn));
                              return (
                                <tr key={row.sn}>
                                  <td className="border px-1 py-1 text-center w-6">{row.sn}{row.sn === "6" ? "**" : row.sn === "12" ? "***" : ""}</td>
                                  <td className="border px-1 py-1 w-32">{row.parameter}</td>
                                  {shouldSpan && <td className="border px-1 py-1 w-28" rowSpan={row.sn === "1" ? 4 : row.sn === "7" ? 5 : row.sn === "14" ? 4 : 1}>{row.frequency}</td>}
                                  {!shouldSpan && <td className="border px-1 py-1 w-28">{row.frequency}</td>}
                                  <td className="border px-1 py-1 w-16">{row.method || "—"}</td>
                                  <td className="border px-1 py-1 w-24 whitespace-pre-line">{row.spec}</td>
                                  <td className="border px-1 py-1 w-10 text-center">{actual}</td>
                                  <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                  <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                  <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                  <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                  <td className="border px-1 py-1 w-16">{remarks}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      <div className="text-[9px] mt-1 border-t pt-1 italic">Note: * indicates Major, ** indicates Critical & *** indicates test only for Renewsys, HYD customer</div>
                      <table className="w-full border text-xs">
                        <tbody>
                          <tr>
                            <td className="w-1/2 border px-2 py-1">
                              <p><strong>Checked by:</strong> {formData.checkedBy || "—"}</p>
                              <p><strong>Date:</strong> {formData.checkedDate || "—"}</p>
                              <p><strong>Time:</strong> {formData.checkedTime || "—"}</p>
                            </td>
                            <td className="w-1/2 border px-2 py-1">
                              <p><strong>Approved by:</strong> —</p>
                              <img src={signatureImg} alt="Signature" className="h-10 mt-1" />
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {viewType === "report" && (
                  <div className="border-4 border-gray-800 rounded-lg p-3 space-y-5">
                    {/* Report header, table, footer — same logic using staticRows */}
                    <div className="border">
                      <div className="grid grid-cols-[1fr_2.5fr_1.2fr] divide-x">
                        <div className="p-3 flex justify-center"><img src={Logo} alt="Logo" className="h-4" /></div>
                        <div className="px-6 py-1 text-center">
                          <p className="text-lg font-semibold">In  process  and Final   Inspection <br/>  for  EPE  Encapsulant
CONSERV E2P 360     CONSERV E2P UVT</p>
                        </div>
                        <div className="p-1">
                          <table className="w-full text-xs border-l">
                            <tbody>
                              <tr><td className="border px-2 py-0.5 font-bold bg-gray-100">Format No.</td><td className="border px-2 py-0.5">QAD/F/131E</td></tr>
                              <tr><td className="border px-2 py-0.5 font-bold bg-gray-100">Revision No.</td><td className="border px-2 py-0.5">10</td></tr>
                              <tr><td className="border px-2 py-0.5 font-bold bg-gray-100">Date</td><td className="border px-2 py-0.5">{formData.date || "25/02/2025"}</td></tr>
                              <tr><td className="border px-2 py-0.5 font-bold bg-gray-100">Page</td><td className="border px-2 py-0.5">1 of 1</td></tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-1 border-b pb-1 mb-3 text-xs">
                      <p><strong>Product:</strong> {formData.product || "POE Encapsulant"}</p>
                      <p><strong>Line:</strong> {formData.line || "-"}</p>
                      <p><strong>Date:</strong> {formData.checkedDate || new Date().toLocaleDateString()}</p>
                      <p><strong>Shift:</strong> {formData.shift || "-"}</p>
                      <p className="col-span-4"><strong>Work Order #:</strong> {formData.workOrder || "-"}</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[10px] border table-fixed">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="border px-1 py-1 w-6">SN</th>
                            <th className="border px-1 py-1 w-32">Test Parameter</th>
                            <th className="border px-1 py-1 w-28">Frequency</th>
                            <th className="border px-1 py-1 w-16">Method</th>
                            <th className="border px-1 py-1 w-24">Specification</th>
                            <th className="border px-1 py-1" colSpan={5}>Actuals & Roll #</th>
                            <th className="border px-1 py-1 w-16">Remarks</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staticRows.map((row) => {
                            const actual = formData.rows[String(row.sn)]?.actual || "—";
                            const remarks = formData.rows[String(row.sn)]?.remarks || "—";
                            const shouldSpan = [1, 7, 14].includes(row.sn);
                            return (
                              <tr key={row.sn}>
                                <td className="border px-1 py-1 text-center w-6">{row.sn}{row.sn === 6 ? "**" : row.sn === 12 ? "***" : ""}</td>
                                <td className="border px-1 py-1 w-32">{row.parameter}</td>
                                {shouldSpan && <td className="border px-1 py-1 w-28" rowSpan={row.sn === 1 ? 4 : row.sn === 7 ? 5 : row.sn === 14 ? 4 : 1}>{row.frequency}</td>}
                                {!shouldSpan && <td className="border px-1 py-1 w-28">{row.frequency || "—"}</td>}
                                <td className="border px-1 py-1 w-16">{row.method || "—"}</td>
                                <td className="border px-1 py-1 w-24 whitespace-pre-line">{row.spec}</td>
                                <td className="border px-1 py-1 w-10 text-center">{actual}</td>
                                <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                <td className="border px-0.5 py-1 w-4 text-center">—</td>
                                <td className="border px-1 py-1 w-14">{remarks}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="text-[9px] mt-1 border-t pt-1 italic">Note: * indicates Major, ** indicates Critical & *** indicates test only for Renewsys, HYD customer</div>
                    <table className="w-full border text-xs">
                      <tbody>
                        <tr>
                          <td className="w-1/2 border px-2 py-1">
                            <p><strong>Checked by:</strong> {formData.checkedBy || "—"}</p>
                            <p><strong>Date:</strong> {formData.checkedDate || "—"}</p>
                            <p><strong>Time:</strong> {formData.checkedTime || "—"}</p>
                          </td>
                          <td className="w-1/2 border px-2 py-1">
                            <p><strong>Approved by:</strong> —</p>
                            <img src={signatureImg} alt="Signature" className="h-10 mt-1" />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}