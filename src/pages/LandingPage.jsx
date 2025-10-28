import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ClipboardList,
  FolderOpen,
  CheckCircle,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import FinalPreview from "../components/comform/FinalPreview";

function LandingPage() {
  const [search, setSearch] = useState("");
  const [showTestHeatModal, setShowTestHeatModal] = useState(false);
  const [showFinalPreview, setShowFinalPreview] = useState(false);
  const navigate = useNavigate();

  const cardsData = [
    {
      id: 1,
      title: "TEST & HEAT",
      description: "Chemical Report",
      icon: ClipboardList,
      route: "/form",
    },
    
    {
      id: 3,
      title: "Document Management",
      description: "Process drawings and technical docs",
      icon: FolderOpen,
      route: "/dashboard/documents",
    },
    {
      id: 4,
      title: "Compliance Tracking",
      description: "Regulatory and statutory compliance",
      icon: CheckCircle,
      route: "/dashboard/compliance",
    },
  ];

  const filteredCards = cardsData.filter((card) =>
    card.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex flex-col">
      {/* Hero Section */}
      <div className="text-center mt-20 mb-14 px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl font-extrabold text-gray-900 mb-4"
        >
          Welcome to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">
            TTF Dashboard
          </span>
        </motion.h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Manage{" "}
          <span className="font-semibold text-gray-800">operations</span>,{" "}
          <span className="font-semibold text-gray-800">compliance</span>, and{" "}
          <span className="font-semibold text-gray-800">
            technical documentation
          </span>{" "}
          in one smart platform.
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex justify-center mb-12">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search modules..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm bg-white"
          />
        </div>
      </div>

      {/* Dashboard Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto pb-24 px-6"
      >
        <AnimatePresence>
          {filteredCards.length > 0 ? (
            filteredCards.map(({ id, title, description, icon: Icon, route }) => (
              <motion.div
                key={id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group relative rounded-2xl shadow-lg bg-white/80 backdrop-blur-xl border border-gray-200 hover:border-blue-500/40 transition-all cursor-pointer overflow-hidden"
                onClick={() => {
                  if (title === "TEST & HEAT") setShowTestHeatModal(true);
                  else navigate(route);
                }}
              >
                <div className="p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-500 rounded-xl shadow-md">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {description}
                  </p>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 scale-x-0 group-hover:scale-x-100 origin-left transition-transform"></div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full text-center py-12"
            >
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg">No modules found</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* TEST & HEAT Modal */}
      {showTestHeatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
          >
            <div className="border-b px-6 py-4 text-left">
              <h2 className="text-xl font-semibold text-gray-900">
                TEST & HEAT
              </h2>
            </div>
            <div className="p-6 text-center">
              <p className="mb-6 text-gray-600">
                Would you like to view{" "}
                <span className="font-medium text-gray-800">
                  previous entries
                </span>{" "}
                or create a{" "}
                <span className="font-medium text-gray-800">new entry</span>?
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  onClick={() => {
                    setShowFinalPreview(true);
                    setShowTestHeatModal(false);
                  }}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow"
                >
                  View Previous Data
                </button>
                <button
                  onClick={() => navigate("/dashboard/form")}
                  className="px-6 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition shadow"
                >
                  Create New Entry
                </button>
              </div>
            </div>
            <div className="border-t px-6 py-3 flex justify-end">
              <button
                onClick={() => setShowTestHeatModal(false)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* FinalPreview Modal */}
      {showFinalPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto"
          >
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">
                Previous Data
              </h2>
              <button
                onClick={() => setShowFinalPreview(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✖
              </button>
            </div>
            <div className="p-6">
              <FinalPreview
                submittedRows={JSON.parse(
                  localStorage.getItem("submittedRows") || "[]"
                )}
                steps={[
                  "BASIC INFO",
                  "BATH & CHEMISTRY",
                  "POURING & FINAL",
                  "METAL & ELECTRIC",
                  "CONSUMABLES",
                ]}
                getStepFields={(stepIndex) => {
                  const rows =
                    JSON.parse(
                      localStorage.getItem("submittedRows") || "[]"
                    )[0] || {};
                  switch (stepIndex) {
                    case 0:
                      return Object.keys(rows.basicInfo || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 1:
                      return Object.keys(rows.bathChemistry || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 2:
                      return Object.keys(rows.pouringFinal || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 3:
                      return Object.keys(rows.metalElectric || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 4:
                      return Object.keys(rows.consumables || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    default:
                      return [];
                  }
                }}
              />
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default LandingPage;
