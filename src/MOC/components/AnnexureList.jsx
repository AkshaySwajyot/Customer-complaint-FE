import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AnnexureExam from "./AnnexureExam"; // Your form component

// Status color mapping
const statusColors = {
  Pending: "bg-yellow-100 text-yellow-800",
  Approved: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-800",
  Draft: "bg-gray-100 text-gray-800",
};

export default function AnnexureList() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Fetch submissions from backend
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/annexures/${id}/submissions`);
        if (!response.ok) throw new Error("Failed to fetch submissions");

        const data = await response.json();
        setSubmissions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [id]);

  // Handle Approve/Reject
  const handleDecision = async (submissionId, decision) => {
    try {
      await fetch(`/api/submissions/${submissionId}/decision`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: decision }),
      });

      setSubmissions((prev) =>
        prev.map((sub) =>
          sub.id === submissionId ? { ...sub, status: decision } : sub
        )
      );
    } catch (err) {
      console.error("Error updating decision:", err);
    }
  };

  if (loading) return <p className="p-6">Loading submissions...</p>;
  if (error) return <p className="p-6 text-red-600">Error: {error}</p>;

  return (
    <div className="p-6 relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Annexure {id} Submissions</h1>
        <button
          onClick={() => navigate(`/annexure/${id}/create`)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          + New Submission
        </button>
      </div>

      {/* No submissions */}
      {submissions.length === 0 && (
        <p className="text-gray-600">No submissions yet.</p>
      )}

      {/* Submissions list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {submissions.map((sub) => (
          <div
            key={sub.id}
            className="bg-white shadow-md rounded-lg p-4 flex flex-col justify-between hover:shadow-xl transition cursor-pointer"
            onClick={() => setSelectedSubmission(sub)}
          >
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{sub.title}</h2>
              <span
                className={`inline-block mt-2 px-2 py-1 rounded-full text-sm font-semibold ${statusColors[sub.status]}`}
              >
                {sub.status}
              </span>
            </div>

            {/* Approve/Reject buttons */}
            {sub.status === "Pending" && (
              <div className="mt-4 flex space-x-2">
                <button
                  className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDecision(sub.id, "Approved");
                  }}
                >
                  Approve
                </button>
                <button
                  className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDecision(sub.id, "Rejected");
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Drawer for full form view */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start p-6 overflow-auto z-50">
          <div className="bg-white w-full max-w-4xl rounded-lg shadow-lg p-6 relative">
            <button
              onClick={() => setSelectedSubmission(null)}
              className="absolute top-4 right-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition"
            >
              ✕ Close
            </button>

            <h2 className="text-xl font-bold mb-4">
              Viewing: {selectedSubmission.title}
            </h2>

            <AnnexureExam
              mode="view"
              existingData={{
                plant: selectedSubmission.plant,
                area: selectedSubmission.area,
                changeTitle: selectedSubmission.title,
                hodInitiator: selectedSubmission.hodInitiator,
                answers: selectedSubmission.answers,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
