import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { jsonDataApi } from "../../components/services/api.jsx";
import { useAuth } from "../auth/AuthContext";
import BackButton from "../components/BackButton";

function Annexure3Complex({ annexureId, formData, mergedData, onSubmit }) {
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

  // Ensure complexChecks object exists
  formValues.complexChecks = formValues.complexChecks || {};

  const complexSections = [
    {
      title: "Checklist for Process Safety Information Updation",
      items: [
        {
          text: "Is updation required for drawings? (P&IDs, Process Flow Diagrams, Equipment Layout, Plant layout etc.)?",
          responsibility: "Engineering"
        },
        {
          text: "Is updation required for Process Design Basis, Equipment Design Basis, Instrument and Electrical Design basis etc. (Specify)?",
          responsibility: "Engineering"
        },
        {
          text: "Is updation required for Technical Documents such as SOPs, Work Instructions, Preventive Maintenance schedule, Inspection Procedures etc.?",
          responsibility: "Engineering"
        }
      ]
    },
    {
      title: "Checklist for Safety Review",
      items: [
        {
          text: "Is Safety Review like HIRA/HAZOP/What-If/Checklist required?",
          responsibility: "Safety"
        },
        {
          text: "Is Pre-Startup Safety Review (PSSR) required?",
          responsibility: "Safety"
        }
      ]
    },
    {
      title: "Checklist for Training & Communication",
      items: [
        {
          text: "Is Training to operators/maintenance/others required before implementation of changes?",
          responsibility: "Training"
        },
        {
          text: "Is communication required to Contractors/Agencies/other stake-holders about the changes?",
          responsibility: "Training"
        }
      ]
    },
    {
      title: "Checklist for Regulatory Compliance",
      items: [
        {
          text: "Is any statutory approval required for implementation of changes? (like Explosives, Factories, PCB etc.)",
          responsibility: "Regulatory"
        }
      ]
    },
    {
      title: "Checklist for Implementation & Closure",
      items: [
        {
          text: "Have all recommendations from safety review been implemented?",
          responsibility: "Operations"
        },
        {
          text: "Have all action items been closed? Is MOC form signed off?",
          responsibility: "Operations"
        }
      ]
    }
  ];

  // Calculate total item index
  const getTotalIndex = (sectionIndex, itemIndex) => {
    let totalIndex = 0;
    for (let i = 0; i < sectionIndex; i++) {
      totalIndex += complexSections[i].items.length;
    }
    return totalIndex + itemIndex;
  };

  const handleInputChange = (totalIndex, field, value) => {
    setFormValues(prev => ({
      ...prev,
      complexChecks: {
        ...prev.complexChecks,
        [totalIndex]: {
          ...prev.complexChecks?.[totalIndex],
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
          annexure3ComplexData: {
            complexChecks: formValues.complexChecks,
            summary: {
              totalCheckpoints: complexSections.reduce((total, section) => total + section.items.length, 0),
              completedCheckpoints: Object.values(formValues.complexChecks || {}).filter(check => check?.applicable).length,
              pendingCheckpoints: complexSections.reduce((total, section) => total + section.items.length, 0) - Object.values(formValues.complexChecks || {}).filter(check => check?.applicable).length
            }
          },
          status: "merged_complex_complete", // ✅ New status
          annexure3SubmittedAt: new Date().toISOString(),
          annexure3SubmittedBy: user?.fullName || user?.name || "Unknown User"
        };

        const response = await jsonDataApi.upsert(mergedData.id, JSON.stringify(finalData));
        
        if (response.success) {
          alert("Annexure 3 Complex merged successfully!");
          if (onSubmit) {
            onSubmit({ ...finalData, id: mergedData.id });
          }
        } else {
          alert("Failed to merge form. Please try again.");
        }
      } else {
        // NORMAL MODE: Create new Annexure 3 Complex record
        finalData = {
          annexureType: "Annexure 3 Complex",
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
            totalCheckpoints: complexSections.reduce((total, section) => total + section.items.length, 0),
            completedCheckpoints: Object.values(formValues.complexChecks || {}).filter(check => check?.applicable).length,
            pendingCheckpoints: complexSections.reduce((total, section) => total + section.items.length, 0) - Object.values(formValues.complexChecks || {}).filter(check => check?.applicable).length
          }
        };

        const response = await jsonDataApi.save(finalData);
        
        if (response.success) {
          alert("Annexure 3 Complex submitted successfully!");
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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-8">
      {/* Back */}
      <div>
        <BackButton />
      </div>
      {/* Header */}
      <div className="text-center border-b border-gray-200 pb-6">
        <h2 className="text-4xl font-bold text-gray-900 mb-2">Annexure IV</h2>
        <p className="text-xl font-medium">
          MOC Check Points for{" "}
          <span className="bg-yellow-200 px-3 py-1 rounded-lg font-semibold">
            COMPLEX CHANGES
          </span>
        </p>
        {mergedData && (
          <p className="text-sm text-blue-600 mt-2">
            Merging with existing Annexure 1+2 (ID: {mergedData.id})
          </p>
        )}
      </div>

      {/* Checklist */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Complex Change Checklist</h3>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 font-medium text-gray-700">
              <div className="col-span-1 text-center">No.</div>
              <div className="col-span-5">Activity</div>
              <div className="col-span-1 text-center">Applicable</div>
              <div className="col-span-2">Action Details</div>
              <div className="col-span-2">Responsible Person</div>
              <div className="col-span-1">Target Date</div>
            </div>

            {/* Sections & Items */}
            <div className="divide-y divide-gray-100">
              {complexSections.map((section, sectionIndex) => (
                <div key={sectionIndex}>
                  {/* Section Header */}
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: sectionIndex * 0.05 }} className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
                    <div className="p-4">
                      <h4 className="font-semibold text-gray-900 text-sm">{section.title}</h4>
                    </div>
                  </motion.div>

                  {/* Items */}
                  {section.items.map((item, itemIndex) => {
                    const totalIndex = getTotalIndex(sectionIndex, itemIndex);
                    const currentCheck = formValues.complexChecks?.[totalIndex] || {};
                    return (
                      <motion.div key={totalIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: totalIndex * 0.05 + 0.2 }} className="grid grid-cols-12 gap-4 p-4 hover:bg-gray-50 transition-colors duration-200">
                        <div className="col-span-1 text-center font-medium text-gray-900">{totalIndex + 1}</div>
                        <div className="col-span-5 text-gray-800 text-sm">{item.text}</div>
                        <div className="col-span-1">
                          <select value={currentCheck.applicable || ""} onChange={e => handleInputChange(totalIndex, "applicable", e.target.value)} className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
                            <option value="">Select</option>
                            <option value="Y">Yes</option>
                            <option value="N">No</option>
                          </select>
                        </div>
                        <div className="col-span-2">
                          <input type="text" value={currentCheck.actionDetails || ""} onChange={e => handleInputChange(totalIndex, "actionDetails", e.target.value)} className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" placeholder="Enter details" />
                        </div>
                        <div className="col-span-2">
                          <input type="text" value={currentCheck.responsiblePerson || item.responsibility} onChange={e => handleInputChange(totalIndex, "responsiblePerson", e.target.value)} className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                        <div className="col-span-1">
                          <input type="date" value={currentCheck.targetDate || ""} onChange={e => handleInputChange(totalIndex, "targetDate", e.target.value)} className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Complex Change Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-white rounded-lg p-4 shadow-sm flex justify-between">
            <span className="text-gray-600">Total Checkpoints</span>
            <span className="font-semibold text-blue-600">{complexSections.reduce((total, section) => total + section.items.length, 0)}</span>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm flex justify-between">
            <span className="text-gray-600">Completed</span>
            <span className="font-semibold text-green-600">{Object.values(formValues.complexChecks || {}).filter(check => check?.applicable).length}</span>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm flex justify-between">
            <span className="text-gray-600">Pending</span>
            <span className="font-semibold text-orange-600">{complexSections.reduce((total, section) => total + section.items.length, 0) - Object.values(formValues.complexChecks || {}).filter(check => check?.applicable).length}</span>
          </div>
        </div>
      </motion.div>

      {/* Submit Button */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }} className="flex justify-center">
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? "Submitting..." : mergedData ? "Merge Annexure 3 Complex" : "Submit Annexure 3 Complex"}
        </button>
      </motion.div>
    </motion.div>
  );
}

export default Annexure3Complex;