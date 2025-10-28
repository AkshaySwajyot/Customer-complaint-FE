import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { jsonDataApi } from "../../components/services/api.jsx";
import { useAuth } from "../auth/AuthContext";
import BackButton from "../components/BackButton";

export default function Annexure5({ annexureId, formData, onSubmit }) {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formValues, setFormValues] = useState(formData || {
    plant: "",
    area: "",
    changeTitle: "",
    hodInitiator: user?.department?.name || "",
    additionalInfo: "",
    remarks: ""
  });

  const handleInputChange = (field, value) => {
    setFormValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const submissionData = {
        annexureType: "Annexure 5",
        basicInfo: {
          plant: formValues.plant || "",
          area: formValues.area || "",
          changeTitle: formValues.changeTitle || "",
          hodInitiator: formValues.hodInitiator || user?.department?.name || "Unknown Department",
        },
        formData: formValues,
        status: "created",
        submittedAt: new Date().toISOString(),
        submittedBy: user?.fullName || user?.name || "Unknown User",
        summary: {
          additionalInfo: formValues.additionalInfo || "",
          remarks: formValues.remarks || ""
        }
      };

      const response = await jsonDataApi.save(submissionData);
      
      if (response.success) {
        alert("Annexure 5 submitted successfully!");
        if (onSubmit) {
          onSubmit({ ...submissionData, id: response.data.id });
        }
      } else {
        alert("Failed to submit form. Please try again.");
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
      className="max-w-4xl mx-auto p-6"
    >
      <div className="mb-4">
        <BackButton />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <h2 className="text-4xl font-bold text-gray-900">Annexure 5</h2>
          <p className="text-xl text-gray-600">Additional Information Form</p>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plant</label>
              <input
                type="text"
                value={formValues.plant}
                onChange={(e) => handleInputChange("plant", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter plant name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
              <input
                type="text"
                value={formValues.area}
                onChange={(e) => handleInputChange("area", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter area"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Change Title</label>
              <input
                type="text"
                value={formValues.changeTitle}
                onChange={(e) => handleInputChange("changeTitle", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter change title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">HOD Initiator</label>
              <input
                type="text"
                value={formValues.hodInitiator}
                onChange={(e) => handleInputChange("hodInitiator", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                placeholder="Enter HOD initiator"
                readOnly
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Additional Information</label>
            <textarea
              value={formValues.additionalInfo}
              onChange={(e) => handleInputChange("additionalInfo", e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter any additional information"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
            <textarea
              value={formValues.remarks}
              onChange={(e) => handleInputChange("remarks", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter any remarks"
            />
          </div>
        </div>
        
        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? "Submitting..." : "Submit Annexure 5"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
