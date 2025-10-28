import React from "react";
import { motion } from "framer-motion";

function Annexure3Simple({ formData, setFormData }) {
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
    setFormData(prev => ({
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="text-center border-b border-gray-200 pb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Annexure III</h2>
        <p className="text-lg font-medium">
          MOC Check Point for{" "}
          <span className="bg-yellow-200 px-3 py-1 rounded-lg font-semibold">
            SIMPLE CHANGES
          </span>
        </p>
      </div>

      {/* Activities Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Simple Change Checklist</h3>
        </div>
        
        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Header */}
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
              {activities.map((activity, index) => (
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
                      value={formData.simpleChecks?.[index]?.applicable || ""}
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
                      value={formData.simpleChecks?.[index]?.actionDetails || ""}
                      onChange={(e) => handleInputChange(index, "actionDetails", e.target.value)}
                      className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      placeholder="Enter details"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="text"
                      value={formData.simpleChecks?.[index]?.responsibility || activity.responsibility}
                      onChange={(e) => handleInputChange(index, "responsibility", e.target.value)}
                      className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="date"
                      value={formData.simpleChecks?.[index]?.targetDate || ""}
                      onChange={(e) => handleInputChange(index, "targetDate", e.target.value)}
                      className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Annexure3Simple;
