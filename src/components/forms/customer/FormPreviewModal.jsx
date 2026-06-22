// import React, { useState, useEffect } from 'react';
// import {
//   X, Download, Printer, ZoomIn, ZoomOut, RotateCw,
//   Maximize2, Minimize2, FileText,
//   ChevronLeft, ChevronRight, Search,
//   ClipboardCheck, AlertCircle, PackageCheck, Star,
//   FileSpreadsheet, Check, Loader
// } from 'lucide-react';

// const FormPreviewModal = ({
//   formId,
//   formType,
//   isOpen,
//   onClose,
//   formData: initialFormData
// }) => {
//   const [zoom, setZoom] = useState(100);
//   const [fullscreen, setFullscreen] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [viewMode, setViewMode] = useState('excel');
//   const [formData, setFormData] = useState(null);
//   const [parsedFormData, setParsedFormData] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);

//   // Parse the form data when modal opens
//   useEffect(() => {
//     if (isOpen && initialFormData) {
//       setIsLoading(true);
//       try {
//         setFormData(initialFormData);
        
//         // Parse the formData JSON string
//         let parsedData = {};
//         if (initialFormData.formData && typeof initialFormData.formData === 'string') {
//           parsedData = JSON.parse(initialFormData.formData);
//         } else if (initialFormData.formDataParsed) {
//           parsedData = initialFormData.formDataParsed;
//         }
        
//         // Also include other fields from the form
//         parsedData = {
//           ...parsedData,
//           id: initialFormData.id,
//           formType: initialFormData.formType,
//           createdBy: initialFormData.createdBy,
//           createdAt: initialFormData.createdAt,
//           customerName: initialFormData.customerName || parsedData.customerName,
//           companyName: initialFormData.companyName || parsedData.companyName,
//           status: initialFormData.status
//         };
        
//         setParsedFormData(parsedData);
//       } catch (error) {
//         console.error('Error parsing form data:', error);
//         setParsedFormData({
//           id: formId,
//           formType: formType,
//           error: 'Failed to parse form data'
//         });
//       } finally {
//         setIsLoading(false);
//       }
//     } else if (isOpen && !initialFormData) {
//       // If no data is passed (shouldn't happen), create basic structure
//       setParsedFormData({
//         id: formId,
//         formType: formType,
//         customerName: 'Customer Name',
//         companyName: 'Company Name',
//         message: 'No form data available'
//       });
//       setIsLoading(false);
//     }
//   }, [isOpen, formId, formType, initialFormData]);

 

//   // Helper function to extract data for different form types
//   const getFormStructure = () => {
//     if (!parsedFormData) return null;
    
//     switch (formType) {
//       case 'assessment':
//         return {
//           companyName: parsedFormData.companyName || parsedFormData.company || 'Company Name',
//           customers: parsedFormData.customers || parsedFormData.data || [],
//           assessmentPeriod: parsedFormData.assessmentPeriod || parsedFormData.period || 'N/A'
//         };
      
//       // Update the complaint case in getFormStructure()
// case 'complaint':
//   return {
//     companyName: parsedFormData.companyName || parsedFormData.company || 'Company Name',
//     complaints: parsedFormData.complaints || [],
//     department: parsedFormData.department,
//     maintainedBy: parsedFormData.maintainedBy,
//     priority: parsedFormData.priority,
//     cftTeam: parsedFormData.cftTeam,
//     rootCause: parsedFormData.rootCause,
//     customerResponse: parsedFormData.customerResponse,
//     followupRequired: parsedFormData.followupRequired,
//     correctiveActions: parsedFormData.correctiveActions,
//     preventiveActions: parsedFormData.preventiveActions,
//     satisfactionLevel: parsedFormData.satisfactionLevel,
//     createdAt: parsedFormData.createdAt
//   };
      
//       // Update the return case in getFormStructure()
// case 'return':
//   return {
//     companyName: parsedFormData.companyName || parsedFormData.company || 'ABC Pvt. Ltd.',
//     returns: parsedFormData.returns || [],
//     preparedBy: parsedFormData.preparedBy,
//     reviewTeam: parsedFormData.reviewTeam,
//     reworkTeam: parsedFormData.reworkTeam,
//     analysisActions: parsedFormData.analysisActions,
//     tentativeReworkCost: parsedFormData.tentativeReworkCost,
//     createdAt: parsedFormData.createdAt
//   };
      
//       // Update the satisfaction case in getFormStructure()
// case 'satisfaction':
//   return {
//     companyName: parsedFormData.companyName || parsedFormData.company || 'Company Name',
//     customerName: parsedFormData.customerName || parsedFormData.customer || 'N/A',
//     reviewPeriod: parsedFormData.reviewPeriod || parsedFormData.period || 'N/A',
//     ratings: parsedFormData.ratings || {},
//     companyRank: parsedFormData.companyRank || parsedFormData.ranking || parsedFormData.overallRank || 'N/A',
//     averageRating: parsedFormData.averageRating,
//     signature: parsedFormData.signature || parsedFormData.respondentName,
//     designation: parsedFormData.designation,
//     signatureDate: parsedFormData.signatureDate,
//     improvementAreas: parsedFormData.improvementAreas,
//     otherSuggestions: parsedFormData.otherSuggestions,
//     dissatisfactionIndicators: parsedFormData.dissatisfactionIndicators
//   };
      
//       default:
//         return parsedFormData;
//     }
//   };


//   const downloadPdf = async (formType, formId) => {
//   try {
//     const response = await fetch(`/api/pdf/${formType}/${formId}`, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//     });
    
//     if (!response.ok) {
//       throw new Error('Failed to download PDF');
//     }
    
//     const blob = await response.blob();
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${formType}_${formId}_${new Date().toISOString().split('T')[0]}.pdf`;
//     document.body.appendChild(a);
//     a.click();
//     window.URL.revokeObjectURL(url);
//     document.body.removeChild(a);
    
//   } catch (error) {
//     console.error('Error downloading PDF:', error);
//     alert('Failed to download PDF. Please try again.');
//   }
// };

// // Update your existing Export button:

//   // Render Assessment Schedule
//   // Render Assessment Schedule - FIXED VERSION
// const renderAssessmentSchedule = () => {
//   if (isLoading) {
//     return <div className="p-12 text-center"><Loader className="h-8 w-8 animate-spin mx-auto" /></div>;
//   }

//   const structure = getFormStructure();
//   if (!structure) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <AlertCircle className="h-12 w-12 mx-auto mb-4" />
//         <p>No assessment data available</p>
//       </div>
//     );
//   }

//   // Use ACTUAL data from parsedFormData instead of sample data
//   const customers = structure.customers || [];
  
//   // If no data is available, show a message
//   if (customers.length === 0) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <AlertCircle className="h-12 w-12 mx-auto mb-4" />
//         <p>No customer assessment data available</p>
//         <p className="text-sm mt-2">Form ID: {formId}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white font-sans" style={{ zoom: zoom / 100 }}>
//       {/* Header */}
//       <div className="border-b-2 border-black mb-4">
//         <div className="text-center py-2">
//           <h1 className="text-xl font-bold">{structure.companyName}</h1>
//         </div>
//       </div>

//       {/* Title */}
//       <div className="text-center mb-6">
//         <h2 className="text-lg font-bold">CUSTOMER ASSESSMENT SCHEDULE</h2>
        
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="min-w-full border-collapse border border-gray-800">
//           <thead>
//             <tr className="bg-gray-100">
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 SR.NO
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 NAME OF<br />THE CUSTOMER
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 PARTS BEING<br />SUPPLIED
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 CUSTOMER SATISFACTION<br />EVALUATED ON
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 NEXT CUSTOMER SATISFACTION<br />EVALUATION DUE ON
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 REMARKS
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {customers.map((customer, index) => (
//               <tr key={index} className="hover:bg-gray-50">
//                 <td className="border border-gray-800 px-3 py-2 text-center">
//                   {customer.srNo || customer.sr || index + 1}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2">
//                   {customer.name || customer.customerName || customer.customer || `Customer ${index + 1}`}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2">
//                   {customer.parts || customer.partsSupplied || customer.partsBeingSupplied || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2 text-center">
//                   {customer.evaluatedOn || customer.evaluationDate || customer.dateEvaluated || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2 text-center">
//                   {customer.dueOn || customer.due || customer.nextEvaluationDate || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2">
//                   {customer.remarks || customer.comments || ''}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* Footer Note */}
//       <div className="mt-8 p-3 bg-yellow-50 border border-yellow-200">
//         <p className="text-sm font-bold">
//           NOTE:- CUSTOMER SATISFACTION EVALUATION TO BE CARRIED ONCE IN A YEAR
//         </p>
//       </div>
//     </div>
//   );
// };

//   // Render Complaint Register
// // Render Complaint Register - CORRECTED VERSION (no empty rows)
// const renderComplaintRegister = () => {
//   if (isLoading) {
//     return <div className="p-12 text-center"><Loader className="h-8 w-8 animate-spin mx-auto" /></div>;
//   }

//   const structure = getFormStructure();
//   if (!structure) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <ClipboardCheck className="h-12 w-12 mx-auto mb-4" />
//         <p>No complaint data available</p>
//       </div>
//     );
//   }

//   // Use actual data from structure
//   const complaints = structure.complaints || [];
  
//   // If no data is available, show a message
//   if (complaints.length === 0) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <ClipboardCheck className="h-12 w-12 mx-auto mb-4" />
//         <p>No customer complaint data available</p>
//         <p className="text-sm mt-2">Form ID: {formId}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white font-sans" style={{ zoom: zoom / 100 }}>
//       {/* Header */}
//       <div className="border-b-2 border-black mb-4">
//         <div className="text-center py-2">
//           <h1 className="text-xl font-bold">{structure.companyName || 'Company Name'}</h1>
//         </div>
//       </div>

//       {/* Title */}
//       <div className="text-center mb-2">
//         <h2 className="text-lg font-bold">Customer Complaint Register</h2>
//       </div>

//       {/* Additional Info */}
//       <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
//         <div>
//           <span className="font-bold">Maintained By:</span> {structure.maintainedBy || 'N/A'}
//         </div>
//         <div>
//           <span className="font-bold">Department:</span> {structure.department || 'N/A'}
//         </div>
//         <div>
//           <span className="font-bold">Priority:</span> 
//           <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
//             structure.priority === 'High' ? 'bg-red-100 text-red-800' :
//             structure.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
//             'bg-green-100 text-green-800'
//           }`}>
//             {structure.priority || 'N/A'}
//           </span>
//         </div>
//         <div>
//           <span className="font-bold">Customer Satisfaction:</span> {structure.satisfactionLevel || 'N/A'}
//         </div>
//       </div>

//       {/* Main Table */}
//       <div className="overflow-x-auto mb-6">
//         <table className="min-w-full border-collapse border border-gray-800">
//           <thead>
//             <tr className="bg-gray-100">
//               <th rowSpan="2" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 Sr. No.
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 CUSTOMER
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 NATURE OF COMPLAINT
//               </th>
//               <th colSpan="4" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 DATES
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 STATUS
//               </th>
//             </tr>
//             <tr className="bg-gray-50">
//               <th className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Complaint Receipt
//               </th>
//               <th className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Forwarded to CFT
//               </th>
//               <th className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Action Taken
//               </th>
//               <th className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Closed / Date
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {complaints.map((complaint, index) => (
//               <tr key={index} className="hover:bg-gray-50">
//                 <td className="border border-gray-800 px-3 py-2 text-center">
//                   {complaint.srNo || complaint.id || index + 1}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2">
//                   {complaint.customer || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2">
//                   {complaint.nature || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-2 text-center">
//                   {complaint.dates?.receipt || complaint.receiptDate || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-2 text-center">
//                   {complaint.dates?.forwarded || complaint.forwardedDate || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-2">
//                   {complaint.actionTaken || structure.correctiveActions || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-2 text-center">
//                   {complaint.dates?.closed || complaint.closedDate || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-3 py-2 text-center">
//                   <span className={`px-2 py-1 text-xs rounded-full ${
//                     complaint.status === 'Closed' 
//                       ? 'bg-green-100 text-green-800' 
//                       : 'bg-yellow-100 text-yellow-800'
//                   }`}>
//                     {complaint.status || 'Open'}
//                   </span>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* Additional Complaint Details Section */}
//       {(structure.cftTeam || structure.rootCause || structure.customerResponse || structure.followupRequired) && (
//         <div className="mt-8 mb-6 border border-gray-800 p-4">
//           <h3 className="text-center font-bold text-lg mb-4 border-b pb-2">Complaint Analysis Details</h3>
          
//           <div className="grid grid-cols-2 gap-6">
//             {/* Left Column */}
//             <div>
//               {structure.cftTeam && (
//                 <div className="mb-3">
//                   <div className="font-bold text-sm">CFT Team:</div>
//                   <div className="mt-1">{structure.cftTeam}</div>
//                 </div>
//               )}
              
//               {structure.rootCause && (
//                 <div className="mb-3">
//                   <div className="font-bold text-sm">Root Cause:</div>
//                   <div className="mt-1">{structure.rootCause}</div>
//                 </div>
//               )}
              
//               {structure.correctiveActions && (
//                 <div className="mb-3">
//                   <div className="font-bold text-sm">Corrective Actions:</div>
//                   <div className="mt-1">{structure.correctiveActions}</div>
//                 </div>
//               )}
//             </div>
            
//             {/* Right Column */}
//             <div>
//               {structure.preventiveActions && (
//                 <div className="mb-3">
//                   <div className="font-bold text-sm">Preventive Actions:</div>
//                   <div className="mt-1">{structure.preventiveActions}</div>
//                 </div>
//               )}
              
//               {structure.customerResponse && (
//                 <div className="mb-3">
//                   <div className="font-bold text-sm">Customer Response:</div>
//                   <div className="mt-1">{structure.customerResponse}</div>
//                 </div>
//               )}
              
//               {structure.followupRequired && (
//                 <div className="mb-3">
//                   <div className="font-bold text-sm">Follow-up Required:</div>
//                   <div className="mt-1">
//                     <span className={`px-2 py-1 text-xs rounded-full ${
//                       structure.followupRequired === 'Yes' 
//                         ? 'bg-red-100 text-red-800' 
//                         : 'bg-green-100 text-green-800'
//                     }`}>
//                       {structure.followupRequired}
//                     </span>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Summary Footer */}
//       <div className="mt-6 p-3 border-t border-gray-800 text-sm">
//         <div className="flex justify-between">
//           <div>
//             <span className="font-bold">Total Complaints:</span> {complaints.length}
//           </div>
//           <div>
//             <span className="font-bold">Closed:</span> {complaints.filter(c => c.status === 'Closed').length}
//           </div>
//           <div>
//             <span className="font-bold">Open:</span> {complaints.filter(c => c.status !== 'Closed').length}
//           </div>
//           <div>
//             <span className="font-bold">Last Updated:</span> {structure.createdAt ? new Date(structure.createdAt).toLocaleDateString() : 'N/A'}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
// // Render Return Tracker - COMPLETE VERSION
// const renderReturnTracker = () => {
//   if (isLoading) {
//     return <div className="p-12 text-center"><Loader className="h-8 w-8 animate-spin mx-auto" /></div>;
//   }

//   const structure = getFormStructure();
//   if (!structure) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <PackageCheck className="h-12 w-12 mx-auto mb-4" />
//         <p>No return tracker data available</p>
//       </div>
//     );
//   }

//   // Use actual data from structure
//   const returns = structure.returns || [];
  
//   // If no data is available, show a message
//   if (returns.length === 0) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <PackageCheck className="h-12 w-12 mx-auto mb-4" />
//         <p>No return tracker data available</p>
//         <p className="text-sm mt-2">Form ID: {formId}</p>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white font-sans" style={{ zoom: zoom / 100 }}>
//       {/* Company Header */}
//       <div className="text-center py-2 border-b-2 border-black">
//         <h1 className="text-xl font-bold">{structure.companyName || 'ABC Pvt. Ltd.'}</h1>
//       </div>

//       {/* Title */}
//       <div className="text-center py-3">
//         <h2 className="text-lg font-bold">Customer Return Tracker Sheet</h2>
//       </div>

//       {/* Additional Info */}
//       <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
//         <div>
//           <span className="font-bold">Prepared By:</span> {structure.preparedBy || 'N/A'}
//         </div>
//         <div>
//           <span className="font-bold">Review Team:</span> {structure.reviewTeam || 'N/A'}
//         </div>
//         <div>
//           <span className="font-bold">Rework Team:</span> {structure.reworkTeam || 'N/A'}
//         </div>
//         <div>
//           <span className="font-bold">Tentative Rework Cost:</span> ₹{structure.tentativeReworkCost || 'N/A'}
//         </div>
//       </div>

//       {/* Main Table - Horizontal scrolling enabled */}
//       <div className="overflow-x-auto mb-6">
//         <table className="min-w-full border-collapse border border-gray-800">
//           <thead>
//             {/* First Header Row */}
//             <tr className="bg-gray-100">
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Date
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 CUSTOMER
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Part No.
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Part Name
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Qty.
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Amount
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Reason for<br />Rejection
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Review Team -<br /> Prod. and Quality
//               </th>
//               <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Analysis and Actions
//               </th>
//               <th colSpan="10" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Rework & Scrap Details
//               </th>
//               <th colSpan="2" rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 STATUS
//               </th>
//             </tr>
            
//             {/* Second Header Row */}
//             <tr className="bg-gray-50">
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Reworkable Qty.
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Non - Reworkable /<br />Scrap Qty.
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Rework Team
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Tentative<br />Rework Cost
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Rework<br />Completion date
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Final Reworked<br />OK Qty.
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Final Scrap<br />Qty.
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 OK Qty. Verified by-<br />Q /C with date
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Final Scrap<br />Disposal date
//               </th>
//               <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                 Scrap Parts<br />Reason
//               </th>
//             </tr>
            
//             {/* Third Header Row - Empty row for structure */}
//             <tr className="bg-gray-50">
//               {/* Empty cells for the first 9 columns (already covered by rowSpan) */}
//             </tr>
            
//             {/* Status Sub-headers */}
//             <tr className="bg-gray-50">
//               <th colSpan="9"></th>
//               <th colSpan="10"></th>
//               <th className="border border-gray-800 px-2 py-1 text-center font-bold text-xs bg-yellow-100">
//                 Open
//               </th>
//               <th className="border border-gray-800 px-2 py-1 text-center font-bold text-xs bg-green-100">
//                 Closed
//               </th>
//             </tr>
//           </thead>
          
//           <tbody>
//             {returns.map((returnItem, index) => (
//               <tr key={index} className="hover:bg-gray-50">
//                 {/* Basic Details */}
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.date || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.customer || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.partNo || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.partName || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.quantity || '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-right">
//                   ₹{returnItem.amount ? returnItem.amount.toLocaleString() : '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.reason || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.reviewTeam || structure.reviewTeam || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.analysisActions || structure.analysisActions || 'N/A'}
//                 </td>
                
//                 {/* Rework & Scrap Details */}
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.reworkableQty || '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.nonReworkableQty || '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.reworkTeam || structure.reworkTeam || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-right">
//                   ₹{returnItem.reworkCost ? returnItem.reworkCost.toLocaleString() : '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.reworkDate || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.finalOkQty || '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.finalScrapQty || '0'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.verifiedBy || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.scrapDisposalDate || 'N/A'}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1">
//                   {returnItem.scrapReason || 'N/A'}
//                 </td>
                
//                 {/* Status Columns */}
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.status === 'Open' ? (
//                     <span className="inline-block w-4 h-4 bg-yellow-500 rounded-full"></span>
//                   ) : ''}
//                 </td>
//                 <td className="border border-gray-800 px-2 py-1 text-center">
//                   {returnItem.status === 'Closed' ? (
//                     <span className="inline-block w-4 h-4 bg-green-500 rounded-full"></span>
//                   ) : ''}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
          
//           {/* Summary Row */}
//           <tfoot>
//             <tr className="bg-gray-100 font-bold">
//               <td colSpan="4" className="border border-gray-800 px-2 py-1 text-right">
//                 Total:
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center">
//                 {returns.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0)}
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-right">
//                 ₹{returns.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0).toLocaleString()}
//               </td>
//               <td colSpan="4" className="border border-gray-800 px-2 py-1 text-center">
//                 Summary
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center">
//                 {returns.reduce((sum, item) => sum + (parseInt(item.reworkableQty) || 0), 0)}
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center">
//                 {returns.reduce((sum, item) => sum + (parseInt(item.nonReworkableQty) || 0), 0)}
//               </td>
//               <td colSpan="2" className="border border-gray-800 px-2 py-1 text-right">
//                 Total Rework Cost:
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-right">
//                 ₹{returns.reduce((sum, item) => sum + (parseFloat(item.reworkCost) || 0), 0).toLocaleString()}
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center">
//                 {returns.reduce((sum, item) => sum + (parseInt(item.finalOkQty) || 0), 0)}
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center">
//                 {returns.reduce((sum, item) => sum + (parseInt(item.finalScrapQty) || 0), 0)}
//               </td>
//               <td colSpan="2" className="border border-gray-800 px-2 py-1">
//                 {/* Empty cells */}
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center bg-yellow-100">
//                 {returns.filter(item => item.status === 'Open').length}
//               </td>
//               <td className="border border-gray-800 px-2 py-1 text-center bg-green-100">
//                 {returns.filter(item => item.status === 'Closed').length}
//               </td>
//             </tr>
//           </tfoot>
//         </table>
//       </div>

//       {/* Analysis Summary */}
//       {structure.analysisActions && (
//         <div className="mt-6 mb-4 border border-gray-800 p-4">
//           <h3 className="font-bold text-lg mb-2">Overall Analysis Summary:</h3>
//           <div className="grid grid-cols-2 gap-4 text-sm">
//             <div>
//               <div className="font-bold">Total Returns Value:</div>
//               <div>₹{returns.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0).toLocaleString()}</div>
//             </div>
//             <div>
//               <div className="font-bold">Total Rework Cost:</div>
//               <div>₹{returns.reduce((sum, item) => sum + (parseFloat(item.reworkCost) || 0), 0).toLocaleString()}</div>
//             </div>
//             <div>
//               <div className="font-bold">Scrap Value:</div>
//               <div>
//                 ₹{(
//                   returns.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0) * 
//                   (returns.reduce((sum, item) => sum + (parseInt(item.finalScrapQty) || 0), 0) / 
//                   Math.max(returns.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 1))
//                 )).toFixed(2)}
//               </div>
//             </div>
//             <div>
//               <div className="font-bold">Recovery Rate:</div>
//               <div>
//                 {returns.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0) > 0 ?
//                   ((returns.reduce((sum, item) => sum + (parseInt(item.finalOkQty) || 0), 0) / 
//                   returns.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 1)) * 100).toFixed(2) + '%' :
//                   '0%'
//                 }
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

//   // Render Satisfaction Form
//   // Render Satisfaction Form - FIXED VERSION
// // Render Satisfaction Form - COMPLETE FIXED VERSION
// const renderSatisfactionForm = () => {
//   if (isLoading) {
//     return <div className="p-12 text-center"><Loader className="h-8 w-8 animate-spin mx-auto" /></div>;
//   }

//   const structure = getFormStructure();
//   if (!structure) {
//     return (
//       <div className="p-8 text-center text-gray-500">
//         <Star className="h-12 w-12 mx-auto mb-4" />
//         <p>No satisfaction form data available</p>
//       </div>
//     );
//   }

//   // Define all criteria with their descriptions from your Excel template
//   const criteriaList = [
//     // Main Quality Criteria (1.x)
//     { key: '1', description: 'Quality', isHeader: true },
//     { key: '1.1', description: 'Consistency in Product Quality to meet specified requirement / needs', indent: 1 },
//     { key: '1.1_a', description: 'a) Chemical Properties', indent: 2 },
//     { key: '1.1_b', description: 'b) Mechanical Properties', indent: 2 },
//     { key: '1.1_c', description: 'c) Dimensional', indent: 2 },
//     { key: '1.1_d', description: 'd) Draw Ability', indent: 2 },
//     { key: '1.1_e', description: 'e) Appearance', indent: 2 },
//     { key: '1.1_f', description: 'f) Product Performance', indent: 2 },
//     { key: '1.2', description: 'Knowledge about the products being supplied', indent: 1 },
//     { key: '1.3', description: 'Response time for attending quality problems and timely corrective action taken for avoiding recurrences', indent: 1 },
//     { key: '1.4', description: 'Line Disruptions / Stoppage due to Quality / Delivery problems', indent: 1 },
//     { key: '1.5', description: 'Field Returns / Warranty Issues', indent: 1 },
//     { key: '1.6', description: 'Supplies are mostly cleared for direct use', indent: 1 },
//     { key: '1.7', description: 'Any Notification / Penalty imposed due to Quality / Delivery Problems', indent: 1 },
    
//     // Cost Criteria (2.x)
//     { key: '2', description: 'Cost', isHeader: true },
//     { key: '2.1', description: 'Fair pricing / transparency in dealings', indent: 1 },
//     { key: '2.2', description: 'Competitive prices and minor inflation\'s absorbed through productivity', indent: 1 },
    
//     // Delivery Criteria (3.x)
//     { key: '3', description: 'Delivery', isHeader: true },
//     { key: '3.1', description: 'Supplies are made as per customer releases', indent: 1 },
//     { key: '3.2', description: 'Products supplied as per agreed packing norms.', indent: 1 },
//     { key: '3.3', description: 'Supplies are properly identified.', indent: 1 },
//     { key: '3.4', description: 'Defective supplies/ rejections are negligible.', indent: 1 },
//     { key: '3.7', description: 'Timely receipt of documentation', indent: 1 },
//     { key: '3.9', description: 'Premium freight paid if any', indent: 1 },
    
//     // Management Criteria (4.x)
//     { key: '4', description: 'Management', isHeader: true },
//     { key: '4.1', description: 'Supports customer\'s vision and goal', indent: 1 },
//     { key: '4.2', description: 'Solution oriented approach', indent: 1 },
//     { key: '4.3', description: 'Attitudes of our employees to your needs', indent: 1 },
//     { key: '4.4', description: 'Accessibility of key personnel', indent: 1 },
//     { key: '4.5', description: 'Positive management attitude to your needs', indent: 1 },
//   ];

//   // Get ratings from structure
//   const ratings = structure.ratings || {};

//   return (
//     <div className="bg-white font-sans" style={{ zoom: zoom / 100, overflow: 'auto' }}>
//       {/* Header */}
//       <div className="border-b-2 border-black mb-4">
//         <div className="text-center py-2">
//           <h1 className="text-xl font-bold">{structure.companyName || 'Company Name'}</h1>
//         </div>
//       </div>

//       {/* Form Title */}
//       <div className="text-center mb-6">
//         <h2 className="text-lg font-bold">Customer Satisfaction Assessment Form</h2>
//       </div>

//       {/* Customer Info */}
//       <div className="mb-6">
//         <div className="flex mb-2">
//           <div className="w-48 font-bold">Customer Name :</div>
//           <div className="flex-1">{structure.customerName || 'N/A'}</div>
//         </div>
//         <div className="flex">
//           <div className="w-48 font-bold">Period Under Review:</div>
//           <div className="flex-1">{structure.reviewPeriod || structure.period || 'N/A'}</div>
//         </div>
//       </div>

//       {/* Rating Table */}
//       <div className="mb-4">
//         <table className="min-w-full border-collapse border border-gray-800">
//           <thead>
//             <tr className="bg-gray-100">
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 Sl. #
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 Criteria Description
//               </th>
//               <th colSpan="5" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 Rating
//               </th>
//               <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
//                 Comments<br />(If any)
//               </th>
//             </tr>
//             <tr className="bg-gray-50">
//               <th></th>
//               <th></th>
//               {['1', '2', '3', '4', '5'].map(num => (
//                 <th key={num} className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
//                   {num}
//                 </th>
//               ))}
//               <th></th>
//             </tr>
//             <tr className="bg-gray-50">
//               <th></th>
//               <th></th>
//               <th className="border border-gray-800 px-2 py-1 text-center text-xs text-red-500">Dissatisfied</th>
//               <th className="border border-gray-800 px-2 py-1 text-center text-xs"></th>
//               <th className="border border-gray-800 px-2 py-1 text-center text-xs"></th>
//               <th className="border border-gray-800 px-2 py-1 text-center text-xs"></th>
//               <th className="border border-gray-800 px-2 py-1 text-center text-xs text-green-500">Fully Satisfied</th>
//               <th></th>
//             </tr>
//           </thead>
//           <tbody>
//             {/* Display actual ratings from saved data */}
//             {criteriaList.map((criteria, index) => {
//               const ratingValue = ratings[criteria.key];
              
//               if (criteria.isHeader) {
//                 // Header row (Quality, Cost, Delivery, Management)
//                 return (
//                   <tr key={criteria.key} className="bg-gray-100">
//                     <td className="border border-gray-800 px-3 py-2 text-center font-bold">
//                       {criteria.key}
//                     </td>
//                     <td className="border border-gray-800 px-3 py-2 font-bold">
//                       {criteria.description}
//                     </td>
//                     {[1, 2, 3, 4, 5].map(() => (
//                       <td className="border border-gray-800 px-2 py-1"></td>
//                     ))}
//                     <td className="border border-gray-800 px-3 py-2"></td>
//                   </tr>
//                 );
//               }
              
//               // Regular criteria row
//               return (
//                 <tr key={criteria.key} className="hover:bg-gray-50">
//                   <td className="border border-gray-800 px-3 py-2 text-center text-sm">
//                     {criteria.key}
//                   </td>
//                   <td className={`border border-gray-800 px-3 py-2 text-sm ${
//                     criteria.indent === 2 ? 'pl-8' : 
//                     criteria.indent === 1 ? 'pl-4' : ''
//                   }`}>
//                     {criteria.description}
//                   </td>
//                   {[1, 2, 3, 4, 5].map(num => (
//                     <td key={num} className="border border-gray-800 px-2 py-1 text-center">
//                       {ratingValue && parseInt(ratingValue) === num ? (
//                         <span className="text-green-600 font-bold">✓</span>
//                       ) : ''}
//                     </td>
//                   ))}
//                   <td className="border border-gray-800 px-3 py-2"></td>
//                 </tr>
//               );
//             })}
            
//             {/* Section 5: Any other */}
//             <tr className="bg-gray-100">
//               <td className="border border-gray-800 px-3 py-2 text-center font-bold">
//                 5
//               </td>
//               <td className="border border-gray-800 px-3 py-2 font-bold">
//                 Any other, (Please specify)
//               </td>
//               <td colSpan="5" className="border border-gray-800 px-3 py-2 text-center font-bold">
//                 RANK
//               </td>
//               <td className="border border-gray-800 px-3 py-2"></td>
//             </tr>
            
//             {/* Ranking Options Row */}
//             <tr>
//               <td className="border border-gray-800 px-3 py-2"></td>
//               <td className="border border-gray-800 px-3 py-2"></td>
//               {['A (Top)', 'B', 'C', 'D', 'E (Poor)'].map((rank, index) => (
//                 <td key={rank} className="border border-gray-800 px-2 py-1 text-center text-xs font-bold">
//                   {rank}
//                 </td>
//               ))}
//               <td className="border border-gray-800 px-3 py-2"></td>
//             </tr>
            
//             {/* Section 6: Company Ranking */}
//             <tr>
//               <td className="border border-gray-800 px-3 py-2 text-center font-bold">
//                 6
//               </td>
//               <td className="border border-gray-800 px-3 py-2 font-bold">
//                 How do you rank Our Company as compared to other similar Suppliers?
//               </td>
//               {['A', 'B', 'C', 'D', 'E'].map(rank => (
//                 <td key={rank} className="border border-gray-800 px-2 py-1 text-center">
//                   {(structure.companyRank || 'A').toUpperCase() === rank ? (
//                     <span className="text-green-600 font-bold text-lg">✓</span>
//                   ) : ''}
//                 </td>
//               ))}
//               <td className="border border-gray-800 px-3 py-2"></td>
//             </tr>
            
//             {/* Section 6.1: Improvement Areas */}
//             <tr>
//               <td className="border border-gray-800 px-3 py-2 text-center font-bold">
//                 6.1
//               </td>
//               <td className="border border-gray-800 px-3 py-2 font-bold">
//                 If our rank as is lower, please suggest areas for improvements
//               </td>
//               <td colSpan="5" className="border border-gray-800 px-3 py-2">
//                 {structure.improvementAreas && structure.improvementAreas !== 'nothing ' ? (
//                   <span className="text-gray-700">{structure.improvementAreas}</span>
//                 ) : 'N/A'}
//               </td>
//               <td className="border border-gray-800 px-3 py-2"></td>
//             </tr>
            
//             {/* Section 7: Other Suggestions */}
//             <tr>
//               <td className="border border-gray-800 px-3 py-2 text-center font-bold">
//                 7
//               </td>
//               <td className="border border-gray-800 px-3 py-2 font-bold">
//                 Any other suggestions?
//               </td>
//               <td colSpan="5" className="border border-gray-800 px-3 py-2">
//                 {structure.otherSuggestions || 'N/A'}
//               </td>
//               <td className="border border-gray-800 px-3 py-2"></td>
//             </tr>
//           </tbody>
//         </table>
//       </div>

//       {/* Dissatisfaction Indicators Section */}
//       <div className="mt-8 mb-6">
//         <h3 className="text-center font-bold text-lg mb-4">
//           Kindly specify any Specific Dis-satisfaction Indicators or Improvements required by you
//         </h3>
        
//         <div className="grid grid-cols-2 gap-4">
//           {/* Left Column */}
//           <div className="border border-gray-800 p-3">
//             <h4 className="font-bold mb-2">Dis-satisfaction Indicators (Suggested by Customers)</h4>
//             <div className="min-h-[100px] border border-gray-400 rounded p-2">
//               {structure.dissatisfactionIndicators && structure.dissatisfactionIndicators !== 'no' ? 
//                 structure.dissatisfactionIndicators : ''}
//             </div>
//           </div>
          
//           {/* Right Column */}
//           <div className="border border-gray-800 p-3">
//             <h4 className="font-bold mb-2">
//               Dis-satisfaction Indicators observed above <br />
//               <span className="text-sm font-normal">(If no indicators are suggested by Customer)</span>
//             </h4>
//             <div className="min-h-[100px] border border-gray-400 rounded p-2">
//               {/* This would be filled by the company reviewing the form */}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Signature Section - Fixed to match your design */}
//       <div className="mt-8 mb-6">
//         <div className="flex">
//           {/* Left Column - Signature and Date */}
//           <div className="w-1/2">
//             <div className="mb-4">
//               <div className="font-bold">Signature:</div>
//               <div className="mt-2 border-b border-gray-800 w-48"></div>
//             </div>
//             <div className="mb-4">
//               <div className="font-bold">Date:</div>
//               <div className="mt-2">{structure.signatureDate || structure.createdAt?.split('T')[0] || 'N/A'}</div>
//             </div>
//           </div>
          
//           {/* Right Column - Name and Designation */}
//           <div className="w-1/2">
//             <div className="mb-4">
//               <div className="font-bold">Name:</div>
//               <div className="mt-2 font-medium">{structure.signature || structure.respondentName || 'N/A'}</div>
//             </div>
//             <div className="mb-4">
//               <div className="font-bold">Designation:</div>
//               <div className="mt-2 font-medium">{structure.designation || 'N/A'}</div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Footer */}
//       <div className="mt-8 text-center text-sm text-gray-600 p-4 bg-gray-50 rounded-lg border border-gray-300">
//         Thank you for sparing your valuable time
//       </div>

//       {/* Form Reference Number */}
//       <div className="mt-2 text-right text-xs text-gray-500">
//         F02/PA/MKT/03 (Rev No & Rev Date 1/04/2018)
//       </div>
//     </div>
//   );
// };

//   // Main render function
//   const renderContent = () => {
//     switch (formType) {
//       case 'assessment':
//         return renderAssessmentSchedule();
//       case 'complaint':
//         return renderComplaintRegister();
//       case 'return':
//         return renderReturnTracker();
//       case 'satisfaction':
//         return renderSatisfactionForm();
//       default:
//         return (
//           <div className="text-center p-8">
//             <p className="text-gray-500">Form type: {formType}</p>
//             <p className="text-sm text-gray-400">Form ID: {formId}</p>
//             <pre className="mt-4 text-left bg-gray-100 p-4 rounded text-xs">
//               {JSON.stringify(parsedFormData, null, 2)}
//             </pre>
//           </div>
//         );
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 overflow-hidden">
//       {/* Background overlay */}
//       <div 
//         className="absolute inset-0 bg-black bg-opacity-50 transition-opacity"
//         onClick={onClose}
//       />
      
//       {/* Modal */}
//       <div className={`absolute inset-0 overflow-hidden ${fullscreen ? '' : 'p-4'}`}>
//         <div 
//           className={`bg-white rounded-xl shadow-2xl flex flex-col h-full transition-all ${
//             fullscreen ? '' : 'max-w-7xl mx-auto'
//           }`}
//         >
//           {/* Header */}
//           <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-gray-50 to-white">
//             <div className="flex items-center space-x-3">
//               <div className={`p-2 rounded-lg ${
//                 formType === 'assessment' ? 'bg-blue-100' :
//                 formType === 'complaint' ? 'bg-red-100' :
//                 formType === 'return' ? 'bg-orange-100' :
//                 formType === 'satisfaction' ? 'bg-green-100' :
//                 'bg-gray-100'
//               }`}>
//                 <FileSpreadsheet className={`h-5 w-5 ${
//                   formType === 'assessment' ? 'text-blue-600' :
//                   formType === 'complaint' ? 'text-red-600' :
//                   formType === 'return' ? 'text-orange-600' :
//                   formType === 'satisfaction' ? 'text-green-600' :
//                   'text-gray-600'
//                 }`} />
//               </div>
//               <div>
//                 <h2 className="text-lg font-bold text-gray-900">
//                   {formType ? formType.charAt(0).toUpperCase() + formType.slice(1) + ' Form' : 'Form Preview'}
//                 </h2>
//                 <p className="text-sm text-gray-500">
//                   ID: {formId} • Created by: {formData?.createdBy || 'Unknown'}
//                 </p>
//               </div>
//             </div>
            
//             <div className="flex items-center space-x-2">
              
              
//               {/* Fullscreen */}
//               <button
//                 onClick={() => setFullscreen(!fullscreen)}
//                 className="p-2 hover:bg-gray-100 rounded-lg"
//                 title={fullscreen ? "Exit Fullscreen" : "Fullscreen"}
//               >
//                 {fullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
//               </button>
              
//               {/* Close */}
//               <button
//                 onClick={onClose}
//                 className="p-2 hover:bg-gray-100 rounded-lg"
//                 title="Close"
//               >
//                 <X className="h-5 w-5" />
//               </button>
//             </div>
//           </div>

//           {/* Toolbar */}
//           <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50">
//             <div className="flex items-center space-x-4">
//               <div className="flex border rounded-lg">
                
//               </div>
              
              
//             </div>
            
//             {/* Action Buttons */}
//             <div className="flex items-center space-x-2">
//               <button
//   onClick={() => downloadPdf(formType, formId)}
//   className="flex items-center px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
// >
//   <Download className="h-4 w-4 mr-2" />
//   Download PDF
// </button>
             
//             </div>
//           </div>

//           {/* Content Area */}
//           <div className="flex-1 overflow-auto p-6 bg-gray-100">
//             <div className="bg-white p-8 rounded-lg shadow-inner border border-gray-300">
//               {renderContent()}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FormPreviewModal;