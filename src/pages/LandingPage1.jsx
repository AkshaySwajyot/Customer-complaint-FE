// src/pages/LandingPage1.jsx
import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Grid,
  X,
  CalendarDays,
  Trash2,
  Search,
  BarChart3,
  PieChart as PieIcon,
  ListChecks,
  RefreshCw,
  Users,
  AlertCircle,
  Users2,
} from "lucide-react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import FinalPreview from "../components/steps/FinalPreview";
import Drawer from "../components/Drawer";
import ForumThreadView from "../components/forum/ForumThreadView";
import { useAuth } from "../components/context/AuthContext";

const steps = ["D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"];

// Map step index to DB column name
const stepIdColumns = {
  0: 'd0_id',
  1: 'd1_id',
  2: 'd2_id',
  3: 'd3_id',
  4: 'd4_id',
  5: 'd5_id',
  6: 'd6_id',
  7: 'd7_id',
  8: 'd8_id',
};

function getNextStep(eventData) {
  // Check each step in order
  for (let i = 0; i < steps.length; i++) {
    const idColumn = stepIdColumns[i];
    // If step ID is null or undefined → this is next step
    if (!eventData[idColumn]) {
      return steps[i];
    }
  }
  return "D8"; // All steps filled
}

function getStepSummary(eventData) {
  const summary = {};
  let completedSteps = 0;
  steps.forEach((step, index) => {
    const idColumn = stepIdColumns[index];
    const isFilled = eventData[idColumn] != null; // Not null = step saved
    if (isFilled) completedSteps++;
    summary[step] = {
      filled: isFilled,
      complete: isFilled, // Since we're using DB ID, filled = complete
      summary: isFilled ? "Completed" : "Not started",
    };
  });
  return { summary, completedSteps, totalSteps: steps.length };
}

const statusColors = {
  "Open": "#3b82f6",
  "Closed": "#10b981",
  "Initiated": "#f59e0b",
  "Draft": "#6b7280",
  "Submitted": "#8b5cf6",
  "Approval Pending": "#f59e0b",
  "In Progress": "#3b82f6",
  "Rejected": "#ef4444",
  "Approved": "#10b981",
};

export default function LandingPage1() {
  const navigate = useNavigate();
  const { isInitiator, isHOD, user } = useAuth();
  const [events, setEvents] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [activeEventId, setActiveEventId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [stepSort, setStepSort] = useState("None");
  const [viewLimit, setViewLimit] = useState("All");
  const [loading, setLoading] = useState(false);
  const [forumDrawerOpen, setForumDrawerOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(null);

  const createNew8D = () => {
    navigate("/eightdflow", {
      state: {
        eventId: null,
        step: "D0",
      },
    });
  };

  const fetchFullRecordData = async (eventNo) => {
    try {
      const response = await axios.get(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data/${eventNo}`);
      if (response.data?.success) {
        return response.data.data.content || {};
      }
    } catch (err) {
      console.error("Failed to fetch full record ", eventNo, err);
    }
    return null;
  };

  const continueForm = async (ev) => {
    if (ev.status === "Rejected") {
      alert("❌ This document was rejected and cannot be accessed or edited.");
      return;
    }
    if (!isInitiator) {
      setActiveEventId(ev.eventNo);
      setShowPreview(true);
      return;
    }
    if (ev.status === "Approval Pending") {
      alert("⚠️ HOD approval is required before proceeding to D1.");
      return;
    }
    try {
      const fullData = await fetchFullRecordData(ev.eventNo);
      if (!fullData) {
        alert("Could not fetch latest form data. Try again.");
        return;
      }
      const nextStep = getNextStep(ev); // Use eventData directly
      navigate("/eightdflow", {
        state: { eventId: ev.eventNo, step: nextStep },
      });
    } catch (err) {
      console.error("Failed to continue form:", err);
      alert("Could not fetch latest form data. Try again.");
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await axios.get("https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data?t=" + Date.now());
      if (res.data?.success && Array.isArray(res.data.data)) {
        const parsed = res.data.data.map((item) => {
          const eventNo = item.eventNo;
          const title = eventNo;
          // ✅ OWNER: Use initiatorEmail from DB, fallback to user.name or "Unassigned"
          let owner = item.initiatorEmail || user?.name || user?.email || "Unassigned";
          // Normalize status
          let status = item.status || "Open";
          const statusMap = {
            "IN_PROGRESS": "In Progress",
            "in progress": "In Progress",
            "approval pending": "Approval Pending",
            "REJECTED": "Rejected",
            "rejected": "Rejected",
            "Reject": "Rejected",
            "REJECT": "Rejected",
            "STATUS_REJECTED": "Rejected",
            "APPROVED": "Approved",
            "approved": "Approved",
          };
          status = statusMap[status] || status;
          const created = item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }) : "N/A";
          const currentStep = getNextStep(item); // Use item (DB row) directly
          const stepSummaryData = getStepSummary(item);
          return {
            eventNo,
            title,
            owner, // ✅ Always original initiator or fallback
            status,
            created,
            currentStep,
            content: item.content || {}, // Still needed for preview
            stepSummary: stepSummaryData.summary,
            completedSteps: stepSummaryData.completedSteps,
            totalSteps: stepSummaryData.totalSteps,
            createdAt: item.createdAt,
            isApprovalPending: status === "Approval Pending",
          };
        });
        // Sort by creation date, newest first
        parsed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setEvents(parsed);
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      alert("Failed to fetch events. Check console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const showPreviewWithLatestData = (ev) => {
    setActiveEventId(ev.eventNo);
    setShowPreview(true);
  };

  const removeEvent = async (eventNo) => {
    try {
      await axios.delete(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data/${eventNo}`);
      fetchEvents();
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Failed to delete record.");
    }
  };

  // Separate approval pending events for HOD
  const approvalPendingEvents = useMemo(() => {
    return events.filter(event => event.status === "Approval Pending");
  }, [events]);

  const filtered = useMemo(() => {
    let list = [...events];
    if (statusFilter !== "All") {
      list = list.filter((e) => e.status === statusFilter);
    }
    if (search.trim()) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.owner.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (stepSort === "StepSort") {
      list.sort(
        (a, b) => steps.indexOf(a.currentStep) - steps.indexOf(b.currentStep)
      );
    } else if (steps.includes(stepSort)) {
      list = list.filter((e) => e.currentStep === stepSort);
    }
    return list;
  }, [events, search, statusFilter, stepSort]);

  const limitedFiltered = viewLimit === "All"
    ? filtered
    : filtered.slice(0, parseInt(viewLimit));

  const totalEvents = events.length;

  const statusCounts = useMemo(() => {
    const inProgress = events.filter(e => e.status === "In Progress").length;
    const rejected = events.filter(e => e.status === "Rejected").length;
    const approvalPending = events.filter(e => e.status === "Approval Pending").length;
    return [
      { label: "In Progress", count: inProgress },
      { label: "Rejected", count: rejected },
      { label: "Awaiting Approval", count: approvalPending },
    ];
  }, [events]);

  const pieData = statusCounts.map((s) => ({
    name: s.label,
    value: s.count,
  }));

  const stepCounts = useMemo(() => {
    return steps.map((s) => ({
      step: s,
      count: events.filter((e) => e.currentStep === s).length,
    }));
  }, [events]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 text-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="rounded-2xl bg-white p-4 flex items-center gap-3 shadow-lg">
            <Grid size={28} className="text-indigo-600" />
            <div>
              <h1 className="font-bold text-2xl text-slate-800">
                8DFlow — Dashboard
              </h1>
              <p className="text-sm text-slate-500 flex items-center gap-2">
                <CalendarDays size={16} /> {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-200 text-center min-w-[160px]">
            <div className="text-sm text-indigo-700 font-medium">Total 8D Events</div>
            <div className="text-2xl font-bold text-indigo-800">{totalEvents}</div>
          </div>
        </div>

        {loading && (
          <div className="text-center py-4">
            <div className="inline-flex items-center gap-2 text-indigo-600">
              <RefreshCw size={20} className="animate-spin" />
              Loading latest data...
            </div>
          </div>
        )}

        {/* HOD Approval Pending Alert */}
        {isHOD && approvalPendingEvents.length > 0 && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl shadow">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-amber-600" size={24} />
              <div>
                <h3 className="font-semibold text-amber-800">
                  {approvalPendingEvents.length} Event(s) Awaiting Your Approval
                </h3>
                <p className="text-sm text-amber-700">
                  Please review and approve these pending 8D events
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {statusCounts.map((s, i) => (
              <div
                key={s.label}
                className="p-4 rounded-xl shadow bg-gradient-to-br from-indigo-100 via-white to-indigo-50 border border-indigo-200 flex flex-col items-center"
              >
                <div className="text-indigo-600 mb-1">
                  {i === 0 ? <ListChecks size={18} /> :
                    i === 1 ? <PieIcon size={18} /> :
                      <AlertCircle size={18} />}
                </div>
                <div className="text-sm text-slate-500 text-center">{s.label}</div>
                <div className="font-bold text-2xl">{s.count}</div>
              </div>
            ))}
          </div>
          <div className="col-span-1 lg:col-span-2 p-4 bg-white rounded-xl shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">
              Status Distribution
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={statusColors[entry.name] || "#cccccc"} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl shadow mb-6">
          <h3 className="text-sm font-semibold text-slate-600 mb-4">
            Step Progress (D0–D8)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stepCounts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="step" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="All">All Status</option>
              <option value="In Progress">In Progress</option>
              <option value="Rejected">Rejected</option>
              {isHOD && <option value="Approval Pending">Awaiting Approval</option>}
            </select>
            <select
              value={stepSort}
              onChange={(e) => setStepSort(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="None">No Step Sorting</option>
              <option value="StepSort">Sort by Step (D0 → D8)</option>
              {steps.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={viewLimit}
              onChange={(e) => setViewLimit(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="All">All Events</option>
              <option value="10">Last 10</option>
              <option value="20">Last 20</option>
              <option value="50">Last 50</option>
            </select>
            <div className="flex items-center px-3 py-2 border rounded-lg border-slate-300 bg-white">
              <Search size={16} className="text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="Search by Event No or Owner..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="outline-none bg-transparent text-sm w-40 md:w-auto"
              />
            </div>
          </div>
          {isInitiator && (
            <button
              onClick={createNew8D}
              className="px-4 py-2 rounded-xl font-medium bg-cyan-600 text-white hover:bg-cyan-700 transition text-sm whitespace-nowrap"
            >
              + Create New 8D
            </button>
          )}
        </div>

        {/* Event Cards - Fixed to 3 columns on laptop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {limitedFiltered.map((ev) => (
            <motion.div
              key={ev.eventNo}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              className={`bg-white rounded-2xl shadow hover:shadow-xl transition p-4 flex flex-col ${ev.status === "Approval Pending" ? "border-2 border-amber-300" : ""
                }`}
            >
              {ev.status === "Approval Pending" && (
                <div className="mb-2 px-2 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full text-center">
                  ⚠️ Awaiting Approval
                </div>
              )}
              <div className="flex justify-between items-start mb-2">
                <span
                  className="px-2 py-1 text-xs rounded-full"
                  style={{
                    backgroundColor: (statusColors[ev.status] || statusColors["Open"]) + "22",
                    color: statusColors[ev.status] || statusColors["Open"]
                  }}
                >
                  {ev.status}
                </span>
              </div>
              <div className="text-lg font-semibold truncate">{ev.title}</div>
              <div className="text-xs text-slate-500 mt-1">
                Owner: {ev.owner} {/* ✅ Now falls back to user.name/email if initiatorEmail is null */}
              </div>
              <div className="text-xs text-slate-500">
                Created: {ev.created}
              </div>
              <div className="text-xs mt-2">
                <span className="px-2 py-1 rounded-full bg-indigo-100 text-indigo-700 font-medium">
                  Current Step: {ev.currentStep}
                </span>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Progress</span>
                  <span>
                    {ev.completedSteps}/{ev.totalSteps} steps
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${(ev.completedSteps / ev.totalSteps) * 100}%`
                    }}
                  ></div>
                </div>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <div className="flex gap-2 flex-wrap">
                  {/* 👇 ONLY SHOW "View Details" IF NOT APPROVAL PENDING */}
                  {ev.status !== "Approval Pending" && (
                    <button
                      onClick={() => showPreviewWithLatestData(ev)}
                      className="px-4 py-1.5 text-sm font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-all border border-blue-200"
                    >
                      View Details
                    </button>
                  )}
                  {/* Rejected */}
                  {ev.status === "Rejected" ? (
                    <button
                      disabled
                      className="px-3 py-1 text-sm rounded bg-red-100 text-red-700 cursor-not-allowed"
                      title="This document was rejected and cannot be edited"
                    >
                      Rejected
                    </button>
                  ) : ev.status === "Approval Pending" ? (
                    // 👇 HOD sees "Review", Initiator sees "Awaiting Approval"
                    isHOD ? (
                      <button
                        onClick={() => continueForm(ev)}
                        className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700 transition"
                      >
                        Review
                      </button>
                    ) : isInitiator ? (
                      <button
                        disabled
                        className="px-3 py-1 text-sm rounded bg-yellow-100 text-yellow-800 cursor-not-allowed"
                        title="Waiting for HOD approval"
                      >
                        Awaiting Approval
                      </button>
                    ) : (
                      <button
                        onClick={() => continueForm(ev)}
                        className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700 transition"
                      >
                        Review
                      </button>
                    )
                  ) : isInitiator ? (
                    <button
                      onClick={() => continueForm(ev)}
                      className="px-3 py-1 text-sm rounded bg-green-600 text-white hover:bg-green-700 transition"
                    >
                      Continue
                    </button>
                  ) : (
                    // <button
                    //   onClick={() => continueForm(ev)}
                    //   className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700 transition"
                    // >
                    //   View Details
                    // </button>
                    null
                  )}
                  <button
                    onClick={() => {
                      setSelectedGroupId(ev.eventNo);
                      setForumDrawerOpen(true);
                    }}
                    className="px-3 py-1 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700 transition flex items-center gap-1"
                  >
                    <Users size={14} />
                    Forum
                  </button>
                </div>
                {isInitiator && (
                  <button
                    onClick={() => removeEvent(ev.eventNo)}
                    className="p-2 rounded hover:bg-slate-100 transition text-slate-500"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {limitedFiltered.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-slate-400 mb-4">
              <Grid size={48} className="mx-auto" />
            </div>
            <p className="text-slate-500">No 8D events found</p>
            {isInitiator && (
              <button
                onClick={createNew8D}
                className="mt-4 px-4 py-2 rounded-xl font-medium bg-cyan-600 text-white hover:bg-cyan-700 transition"
              >
                Create Your First 8D
              </button>
            )}
          </div>
        )}
      </div>

           {/* Preview Drawer - 60% on desktop, full on mobile */}
      <Drawer
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title="Preview - Latest Data"
        cardContent={[]}
        className="w-full sm:w-[60vw]"
      >
        {activeEventId && (
          <div className="p-2">
            <FinalPreview
              eventId={activeEventId}
              isHOD={isHOD}
            />
          </div>
        )}
      </Drawer>

      {/* FORUM DRAWER - 50% on desktop, full on mobile, NO HEADER */}
      <Drawer
        isOpen={forumDrawerOpen}
        onClose={() => setForumDrawerOpen(false)}
        title="Discussion Forum"
        className="w-full sm:w-[50vw]"
        showHeader={false} // 👈 Critical: Forum renders its own header
      >
        {selectedGroupId && (
          <div className="h-full">
            <ForumThreadView
              groupId={selectedGroupId}
              isInDrawer={true}
              setForumDrawerOpen={setForumDrawerOpen}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
}