import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, ClipboardCheck, Layers, AlertCircle, CheckCircle } from "lucide-react";
import { jsonDataApi } from "../../components/services/api.jsx";

import Annexure1 from "../Forms/Annexure1";
import Annexure2 from "../Forms/Annexure2";
import Annexure3 from "../Forms/Annexure3Complex";
import Annexure4 from "../Forms/Annexure3Simple";
import Annexure5 from "../Forms/Annexure5";

// import AnnexureExam from "../Forms/AnnexureExam";

const annexures = [
  { id: 1, title: "Annexure 1", description: "Basic Info", icon: FileText },
  { id: 2, title: "Annexure 2", description: "Detailed Checklist", icon: ClipboardCheck },
  { id: 3, title: "Annexure 3 (Complex)", description: "Complex Changes", icon: Layers },
  { id: 4, title: "Annexure 4 (Simple)", description: "Simple Changes", icon: CheckCircle },
  { id: 5, title: "Annexure 5", description: "Additional Info", icon: AlertCircle },
];

const annexureComponents = {
  1: Annexure1,
  2: Annexure2,
  3: Annexure3,
  4: Annexure4,
  5: Annexure5,
};

const fetchSubmissions = async (annexureId) => {
  try {
    const result = await jsonDataApi.list();
    if (result?.success) {
      return result.data.map((item) => ({
        id: item.id,
        title: `Form ${annexureId}-${item.id}`,
        status: item.status || "Pending",
        answers: item.answers || {},
        plant: item.plant || "",
        area: item.area || "",
        hodInitiator: item.hodInitiator || "",
      }));
    }
    return [];
  } catch (err) {
    console.error("Error fetching submissions:", err);
    return [];
  }
};

export default function AnnexureLanding() {
  const { id } = useParams();
  const [selectedAnnexure, setSelectedAnnexure] = useState(
    id ? annexures.find((a) => a.id === Number(id)) : null
  );
  const [submissions, setSubmissions] = useState([]);
  const [currentSubmission, setCurrentSubmission] = useState(null);
  const [viewSubmission, setViewSubmission] = useState(null);
  const [showWizard, setShowWizard] = useState(false);

  useEffect(() => {
    if (selectedAnnexure) fetchSubmissions(selectedAnnexure.id).then(setSubmissions);
  }, [selectedAnnexure]);

  const handleCreateNew = () => {
    setCurrentSubmission({});
    setShowWizard(true);
  };
  const handleEditSubmission = (sub) => {
    setCurrentSubmission(sub);
    setShowWizard(true);
  };
  const handleViewSubmission = (sub) => {
    setViewSubmission(sub);
  };

  const handleWizardSubmit = (data) => {
    const updated = { ...data, annexure: selectedAnnexure.title, id: data.id || Date.now() };
    setSubmissions((prev) =>
      data.id ? prev.map((s) => (s.id === data.id ? updated : s)) : [...prev, updated]
    );
    alert("Submission completed successfully!");
    setShowWizard(false);
    setCurrentSubmission(null);
  };

  return (
    <div className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Annexure Forms</h1>

      {!selectedAnnexure && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {annexures.map((ann) => {
            const Icon = ann.icon;
            return (
              <motion.div
                key={ann.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl p-6 cursor-pointer"
                onClick={() => setSelectedAnnexure(ann)}
              >
                <div className="flex items-center space-x-4">
                  <Icon className="w-8 h-8 text-blue-600" />
                  <div>
                    <h2 className="text-lg font-semibold">{ann.title}</h2>
                    <p className="text-gray-500">{ann.description}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {selectedAnnexure && !currentSubmission && !viewSubmission && !showWizard && (
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">{selectedAnnexure.title} Submissions</h2>
            <div className="space-x-2">
              <button
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                onClick={() => setSelectedAnnexure(null)}
              >
                ← Back
              </button>
              <button
                className="bg-blue-300 text-white px-4 py-2 rounded hover:bg-blue-700"
                onClick={handleCreateNew}
              >
                + Create New
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-4 border rounded-xl shadow hover:shadow-lg cursor-pointer flex justify-between items-center"
              >
                <div onClick={() => handleViewSubmission(sub)}>
                  <h3 className="font-semibold">{sub.title}</h3>
                  <span
                    className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-semibold ${
                      sub.status === "Pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {sub.status}
                  </span>
                </div>
                <button
                  onClick={() => handleEditSubmission(sub)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-xs"
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showWizard && (
        <div className="mt-6 bg-white rounded-2xl p-6 shadow-lg">
          <AnnexureExam formData={currentSubmission} onSubmit={handleWizardSubmit} />
          <div className="flex justify-end mt-4">
            <button
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              onClick={() => {
                setShowWizard(false);
                setCurrentSubmission(null);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {viewSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start p-6 overflow-auto z-50">
          <div className="bg-white w-full max-w-4xl rounded-lg shadow-lg p-6 relative">
            <button
              className="absolute top-4 right-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              onClick={() => setViewSubmission(null)}
            >
              ✕ Close
            </button>
            <h2 className="text-xl font-bold mb-4">Viewing: {viewSubmission.title}</h2>
            {React.createElement(
              annexureComponents[selectedAnnexure.id],
              {
                annexureId: viewSubmission.id,
                formData: viewSubmission.answers,
                setFormData: () => {},
                mode: "view",
              }
            )}
          </div>
        </div>
      )}
    </div>
  );
}
