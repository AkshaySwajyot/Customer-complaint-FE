// import React from "react";
// import { motion } from "framer-motion";

// function Annexure3Complex({ formData, setFormData }) {
//   const complexSections = [
//     {
//       title: "Checklist for Process Safety Information Updation",
//       items: [
//         {
//           text: "Is updation required for drawings? (P&IDs, Process Flow Diagrams, Equipment Layout, Plant layout etc.)?",
//           responsibility: "Engineering"
//         },
//         {
//           text: "Is updation required for Process Design Basis, Equipment Design Basis, Instrument and Electrical Design basis etc. (Specify)?",
//           responsibility: "Engineering"
//         },
//         {
//           text: "Is updation required for Technical Documents such as SOPs, Work Instructions, Preventive Maintenance schedule, Inspection Procedures etc.?",
//           responsibility: "Engineering"
//         }
//       ]
//     },
//     {
//       title: "Checklist for Safety Review",
//       items: [
//         {
//           text: "Is Safety Review like HIRA/HAZOP/What-If/Checklist required?",
//           responsibility: "Safety"
//         },
//         {
//           text: "Is Pre-Startup Safety Review (PSSR) required?",
//           responsibility: "Safety"
//         }
//       ]
//     },
//     {
//       title: "Checklist for Training & Communication",
//       items: [
//         {
//           text: "Is Training to operators/maintenance/others required before implementation of changes?",
//           responsibility: "Training"
//         },
//         {
//           text: "Is communication required to Contractors/Agencies/other stake-holders about the changes?",
//           responsibility: "Training"
//         }
//       ]
//     },
//     {
//       title: "Checklist for Regulatory Compliance",
//       items: [
//         {
//           text: "Is any statutory approval required for implementation of changes? (like Explosives, Factories, PCB etc.)",
//           responsibility: "Regulatory"
//         }
//       ]
//     },
//     {
//       title: "Checklist for Implementation & Closure",
//       items: [
//         {
//           text: "Have all recommendations from safety review been implemented?",
//           responsibility: "Operations"
//         },
//         {
//           text: "Have all action items been closed? Is MOC form signed off?",
//           responsibility: "Operations"
//         }
//       ]
//     }
//   ];

//   // Calculate total item count for indexing
//   const getTotalIndex = (sectionIndex, itemIndex) => {
//     let totalIndex = 0;
//     for (let i = 0; i < sectionIndex; i++) {
//       totalIndex += complexSections[i].items.length;
//     }
//     return totalIndex + itemIndex;
//   };

//   const handleInputChange = (totalIndex, field, value) => {
//     setFormData(prev => ({
//       ...prev,
//       complexChecks: {
//         ...prev.complexChecks,
//         [totalIndex]: {
//           ...prev.complexChecks?.[totalIndex],
//           [field]: value
//         }
//       }
//     }));
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.5 }}
//       className="space-y-8"
//     >
//       {/* Header */}
//       <div className="text-center border-b border-gray-200 pb-6">
//         <h2 className="text-2xl font-bold text-gray-900 mb-2">Annexure IV</h2>
//         <p className="text-lg font-medium">
//           MOC Check Points for{" "}
//           <span className="bg-yellow-200 px-3 py-1 rounded-lg font-semibold">
//             COMPLEX CHANGES
//           </span>
//         </p>
//       </div>

//       {/* Complex Change Checklist */}
//       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//         <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
//           <h3 className="text-lg font-semibold text-gray-900">Complex Change Checklist</h3>
//         </div>
        
//         <div className="overflow-x-auto">
//           <div className="min-w-full">
//             {/* Header */}
//             <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 font-medium text-gray-700">
//               <div className="col-span-1 text-center">No.</div>
//               <div className="col-span-5">Activity</div>
//               <div className="col-span-1 text-center">Applicable</div>
//               <div className="col-span-2">Action Details</div>
//               <div className="col-span-2">Responsible Person</div>
//               <div className="col-span-1">Target Date</div>
//             </div>
            
//             {/* Sections and Items */}
//             <div className="divide-y divide-gray-100">
//               {complexSections.map((section, sectionIndex) => (
//                 <div key={sectionIndex}>
//                   {/* Section Header */}
//                   <motion.div
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     transition={{ delay: sectionIndex * 0.05 }}
//                     className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200"
//                   >
//                     <div className="p-4">
//                       <h4 className="font-semibold text-gray-900 text-sm">
//                         {section.title}
//                       </h4>
//                     </div>
//                   </motion.div>
                  
//                   {/* Section Items */}
//                   {section.items.map((item, itemIndex) => {
//                     const totalIndex = getTotalIndex(sectionIndex, itemIndex);
//                     return (
//                       <motion.div
//                         key={totalIndex}
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ delay: totalIndex * 0.05 + 0.2 }}
//                         className="grid grid-cols-12 gap-4 p-4 hover:bg-gray-50 transition-colors duration-200"
//                       >
//                         <div className="col-span-1 text-center font-medium text-gray-900">
//                           {totalIndex + 1}
//                         </div>
//                         <div className="col-span-5 text-gray-800 text-sm">
//                           {item.text}
//                         </div>
//                         <div className="col-span-1">
//                           <select
//                             value={formData.complexChecks?.[totalIndex]?.applicable || ""}
//                             onChange={(e) => handleInputChange(totalIndex, "applicable", e.target.value)}
//                             className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
//                           >
//                             <option value="">Select</option>
//                             <option value="Y">Yes</option>
//                             <option value="N">No</option>
//                           </select>
//                         </div>
//                         <div className="col-span-2">
//                           <input
//                             type="text"
//                             value={formData.complexChecks?.[totalIndex]?.actionDetails || ""}
//                             onChange={(e) => handleInputChange(totalIndex, "actionDetails", e.target.value)}
//                             className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
//                             placeholder="Enter details"
//                           />
//                         </div>
//                         <div className="col-span-2">
//                           <input
//                             type="text"
//                             value={formData.complexChecks?.[totalIndex]?.responsiblePerson || item.responsibility}
//                             onChange={(e) => handleInputChange(totalIndex, "responsiblePerson", e.target.value)}
//                             className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
//                           />
//                         </div>
//                         <div className="col-span-1">
//                           <input
//                             type="date"
//                             value={formData.complexChecks?.[totalIndex]?.targetDate || ""}
//                             onChange={(e) => handleInputChange(totalIndex, "targetDate", e.target.value)}
//                             className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
//                           />
//                         </div>
//                       </motion.div>
//                     );
//                   })}
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Summary Section */}
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: 0.8 }}
//         className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6"
//       >
//         <h4 className="text-lg font-semibold text-gray-900 mb-4">Complex Change Summary</h4>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
//           <div className="bg-white rounded-lg p-4 shadow-sm">
//             <div className="flex items-center justify-between">
//               <span className="text-gray-600">Total Checkpoints</span>
//               <span className="font-semibold text-blue-600">
//                 {complexSections.reduce((total, section) => total + section.items.length, 0)}
//               </span>
//             </div>
//           </div>
//           <div className="bg-white rounded-lg p-4 shadow-sm">
//             <div className="flex items-center justify-between">
//               <span className="text-gray-600">Completed</span>
//               <span className="font-semibold text-green-600">
//                 {Object.values(formData.complexChecks || {}).filter(check => check?.applicable).length}
//               </span>
//             </div>
//           </div>
//           <div className="bg-white rounded-lg p-4 shadow-sm">
//             <div className="flex items-center justify-between">
//               <span className="text-gray-600">Pending</span>
//               <span className="font-semibold text-orange-600">
//                 {complexSections.reduce((total, section) => total + section.items.length, 0) - 
//                  Object.values(formData.complexChecks || {}).filter(check => check?.applicable).length}
//               </span>
//             </div>
//           </div>
//         </div>
//       </motion.div>
//     </motion.div>
//   );  
// }

// export default Annexure3Complex;