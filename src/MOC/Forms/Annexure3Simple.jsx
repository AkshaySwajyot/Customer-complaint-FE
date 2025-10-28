import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { jsonDataApi } from "../../components/services/api.jsx";
import { useAuth } from "../auth/AuthContext";
import BackButton from "../components/BackButton";

function Annexure3Simple({ annexureId, formData, mergedData, onSubmit }) {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formValues, setFormValues] = useState(formData || {});

  // If in merge mode, initialize with mergedData
  useEffect(() => {
    if (mergedData && !formData) {
      setFormValues({
        plant: mergedData.annexure2Data?.plant || mergedData.annexure1Data?.basicInfo?.plant || "",
        area: mergedData.annexure2Data?.area || mergedData.annexure1Data?.basicInfo?.area || "",
        changeTitle: mergedData.annexure2Data?.changeTitle || mergedData.annexure1Data?.basicInfo?.changeTitle || "",
        ...formData
      });
    }
  }, [mergedData, formData]);

  // Ensure simpleChecks object exists
  formValues.simpleChecks = formValues.simpleChecks || {};

  const activities = [
    {
      text: "Is there any change in existing documentation (Equipment Specifications/P & IDs/SOP/HIRA/HAZOP/Procedure/Drawings/Process Flow Diagram etc)?",
      responsibility: "Engineering"
    },
    {
      text: "Is there any change in existing operating parameter/Operation & Maintenance practices/Logic/Alarms/facility/ESI etc?",
      responsibility: "Operations"
    },
    {
      text: "Is there any need for Training & Communication because of MOC Changes?",
      responsibility: "Training"
    }
  ];

  const handleInputChange = (index, field, value) => {
    setFormValues(prev => ({
      ...prev,
      simpleChecks: {
        ...prev.simpleChecks,
        [index]: {
          ...prev.simpleChecks?.[index],
          [field]: value
        }
      }
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      let finalData;

      if (mergedData) {
        // MERGE MODE: Update existing Annexure 1+2 record
        finalData = {
          ...mergedData,
          annexure3SimpleData: {
            simpleChecks: formValues.simpleChecks,
            summary: {
              totalActivities: activities.length,
              completedActivities: Object.values(formValues.simpleChecks || {}).filter(c => c?.applicable).length,
              pendingActivities: activities.length - Object.values(formValues.simpleChecks || {}).filter(c => c?.applicable).length
            }
          },
          status: "merged_simple_complete", // ✅ New status
          annexure3SubmittedAt: new Date().toISOString(),
          annexure3SubmittedBy: user?.fullName || user?.name || "Unknown User"
        };

        const response = await jsonDataApi.upsert(mergedData.id, JSON.stringify(finalData));
        
        if (response.success) {
          alert("Annexure 3 Simple merged successfully!");
          if (onSubmit) {
            onSubmit({ ...finalData, id: mergedData.id });
          }
        } else {
          alert("Failed to merge form. Please try again.");
        }
      } else {
        // NORMAL MODE: Create new Annexure 3 Simple record
        finalData = {
          annexureType: "Annexure 3 Simple",
          basicInfo: {
            plant: formValues.plant || "",
            area: formValues.area || "",
            changeTitle: formValues.changeTitle || "",
            hodInitiator: user?.department?.name || "Unknown Department",
          },
          formData: formValues,
          status: "created",
          submittedAt: new Date().toISOString(),
          submittedBy: user?.fullName || user?.name || "Unknown User",
          summary: {
            totalActivities: activities.length,
            completedActivities: Object.values(formValues.simpleChecks || {}).filter(c => c?.applicable).length,
            pendingActivities: activities.length - Object.values(formValues.simpleChecks || {}).filter(c => c?.applicable).length
          }
        };

        const response = await jsonDataApi.save(finalData);
        
        if (response.success) {
          alert("Annexure 3 Simple submitted successfully!");
          if (onSubmit) {
            onSubmit({ ...finalData, id: response.data.id });
          }
        } else {
          alert("Failed to submit form. Please try again.");
        }
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error submitting form. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Back */}
      <div>
        <BackButton />
      </div>
      {/* Header */}
      <div className="text-center border-b border-gray-200 pb-6">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">Annexure III</h2>
        <p className="text-xl font-medium">
          MOC Check Point for{" "}
          <span className="bg-yellow-200 px-3 py-1 rounded-lg font-semibold">
            SIMPLE CHANGES
          </span>
        </p>
        {mergedData && (
          <p className="text-sm text-blue-600 mt-2">
            Merging with existing Annexure 1+2 (ID: {mergedData.id})
          </p>
        )}
      </div>

      {/* Activities Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Simple Change Checklist</h3>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 font-medium text-gray-700">
              <div className="col-span-1 text-center">No.</div>
              <div className="col-span-5">Activity</div>
              <div className="col-span-1 text-center">Applicable</div>
              <div className="col-span-2">Action Details</div>
              <div className="col-span-2">Responsibility</div>
              <div className="col-span-1">Target Date</div>
            </div>

            {/* Activities */}
            <div className="divide-y divide-gray-100">
              {activities.map((activity, index) => {
                const current = formValues.simpleChecks?.[index] || {};
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="grid grid-cols-12 gap-4 p-4 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="col-span-1 text-center font-medium text-gray-900">
                      {index + 1}
                    </div>
                    <div className="col-span-5 text-gray-800 text-sm">
                      {activity.text}
                    </div>
                    <div className="col-span-1">
                      <select
                        value={current.applicable || ""}
                        onChange={(e) => handleInputChange(index, "applicable", e.target.value)}
                        className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      >
                        <option value="">Select</option>
                        <option value="Y">Yes</option>
                        <option value="N">No</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={current.actionDetails || ""}
                        onChange={(e) => handleInputChange(index, "actionDetails", e.target.value)}
                        className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        placeholder="Enter details"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="text"
                        value={current.responsibility || activity.responsibility}
                        onChange={(e) => handleInputChange(index, "responsibility", e.target.value)}
                        className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    </div>
                    <div className="col-span-1">
                      <input
                        type="date"
                        value={current.targetDate || ""}
                        onChange={(e) => handleInputChange(index, "targetDate", e.target.value)}
                        className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6"
      >
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Simple Change Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white rounded-lg p-4 shadow-sm flex justify-between">
            <span className="text-gray-600">Total Activities</span>
            <span className="font-semibold text-blue-600">{activities.length}</span>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm flex justify-between">
            <span className="text-gray-600">Completed</span>
            <span className="font-semibold text-green-600">
              {Object.values(formValues.simpleChecks || {}).filter(c => c?.applicable).length}
            </span>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm flex justify-between">
            <span className="text-gray-600">Pending</span>
            <span className="font-semibold text-orange-600">
              {activities.length - Object.values(formValues.simpleChecks || {}).filter(c => c?.applicable).length}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Submit Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="flex justify-center"
      >
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? "Submitting..." : mergedData ? "Merge Annexure 3 Simple" : "Submit Annexure 3 Simple"}
        </button>
      </motion.div>
    </motion.div>
  );
}

export default Annexure3Simple;