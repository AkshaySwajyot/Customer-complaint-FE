import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Calendar,
  Building2,
  MapPin,
  FileText,
  User,
  CheckCircle,
  Clock,
  XCircle,
  X,
  ChevronDown,
  ChevronUp,
  List,
  Layout,
  Check,
  X as XIcon,
  PenTool,
} from "lucide-react";
import { jsonDataApi } from "../../components/services/api.jsx";
import { useAuth } from "../auth/AuthContext";

const SubmissionPreview = ({ submission, onClose, onApprovalUpdate }) => {
  const { user } = useAuth();
  const [expandedSections, setExpandedSections] = useState({});
  const [previewAnnexure, setPreviewAnnexure] = useState(null);
  const [viewMode, setViewMode] = useState("default"); 
  const [showAnnexureDropdown, setShowAnnexureDropdown] = useState(false);
  const [approvalData, setApprovalData] = useState({
    reviewDecision: "",
    reviewComments: "",
    technicalReviewType: "",
    technicalReviewDecision: "",
    technicalReviewComments: "",
    // Technical Review Committee signatures
    headOperations: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
    plantHod: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
    headElectricalMaintenance: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
    headMechMaintenance: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
    headReEngineeringDrawing: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
    sectionHeadSafety: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
    others: { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if user has approval permissions
  const roleName = (user?.role?.name || "").toLowerCase();
  const deptName = (user?.department?.name || "").toLowerCase();
  const canApprove = deptName === "operations" && roleName.includes("re-engineering & drawing");

  useEffect(() => {
    if (submission) {
      console.log("SubmissionPreview received submission:", submission);
      console.log("Submission keys:", Object.keys(submission));
      console.log("Submission rawData:", submission.rawData);
      
      setExpandedSections({});
      setPreviewAnnexure(null);
      setViewMode("default");
      setShowAnnexureDropdown(false);
      
      // Initialize approval data if submission has existing approval data
      if (submission.rawData?.approvalData) {
        const existingData = submission.rawData.approvalData;
        setApprovalData({
          reviewDecision: existingData.reviewDecision || "",
          reviewComments: existingData.reviewComments || "",
          technicalReviewType: existingData.technicalReviewType || "",
          technicalReviewDecision: existingData.technicalReviewDecision || "",
          technicalReviewComments: existingData.technicalReviewComments || "",
          // Technical Review Committee signatures with proper defaults
          headOperations: existingData.headOperations || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
          plantHod: existingData.plantHod || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
          headElectricalMaintenance: existingData.headElectricalMaintenance || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
          headMechMaintenance: existingData.headMechMaintenance || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
          headReEngineeringDrawing: existingData.headReEngineeringDrawing || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
          sectionHeadSafety: existingData.sectionHeadSafety || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
          others: existingData.others || { approved: false, rejected: false, date: "", signature: "", name: "", decision: "" },
        });
      }
    }
  }, [submission]);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const handleApprovalSubmit = async (type, approverRole = null, decision = 'approved') => {
    if (!canApprove) return;
    
    // Validate required data
    if (!submission || !submission.id || !submission.rawData) {
      alert("Invalid submission data. Please refresh and try again.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const currentDate = new Date().toISOString();
      const approverName = user?.fullName || user?.name || user?.username || "Unknown";
      
      let updatedApprovalData = { ...approvalData };
      
      if (type === 'review') {
        updatedApprovalData = {
          ...updatedApprovalData,
          reviewDecision: approvalData.reviewDecision,
          reviewComments: approvalData.reviewComments,
          reviewApprovedBy: approverName,
          reviewApprovedAt: currentDate,
        };
      } else if (type === 'technicalReview') {
        updatedApprovalData = {
          ...updatedApprovalData,
          technicalReviewType: approvalData.technicalReviewType,
          technicalReviewDecision: approvalData.technicalReviewDecision,
          technicalReviewComments: approvalData.technicalReviewComments,
          technicalReviewApprovedBy: approverName,
          technicalReviewApprovedAt: currentDate,
        };
      } else if (type === 'signature' && approverRole) {
        // Handle individual signature with proper decision parameter
        updatedApprovalData[approverRole] = {
          approved: decision === 'approved',
          rejected: decision === 'rejected',
          date: currentDate,
          signature: approverName,
          name: approverName,
          decision: decision,
        };
      }

      const updatedSubmission = {
        ...submission.rawData,
        approvalData: updatedApprovalData,
        status: type === 'review' ? 
          (approvalData.reviewDecision === 'approved' ? 'reviewed' : 'rejected') :
          type === 'signature' ?
            (decision === 'approved' ? 'approved' : 'rejected') :
            (approvalData.technicalReviewDecision === 'approved' ? 'approved' : 'rejected'),
        lastUpdated: currentDate,
        lastUpdatedBy: approverName,
      };

      console.log("Submitting approval:", {
        type,
        approverRole,
        decision,
        submissionId: submission.id,
        updatedSubmission
      });

      // Validate JSON content before saving
      const jsonContent = JSON.stringify(updatedSubmission);
      if (!jsonContent || jsonContent === '{}') {
        throw new Error("Invalid submission data to save");
      }

      const response = await jsonDataApi.save({
        id: submission.id,
        jsonContent: jsonContent
      });

      console.log("API Response:", response);

      if (response.success) {
        const actionType = type === 'review' ? 'Review' : 
                          type === 'technicalReview' ? 'Technical Review' : 
                          'Signature';
        const actionResult = decision === 'approved' ? 'approved' : 'rejected';
        alert(`${actionType} ${actionResult} successfully!`);
        
        if (onApprovalUpdate) {
          onApprovalUpdate();
        }
      } else {
        console.error("API Error Response:", response);
        alert("Failed to submit approval. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting approval:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        type,
        approverRole,
        decision
      });
      alert(`Error submitting approval: ${error.message || 'Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderApprovalSection = () => {
    if (!canApprove) return null;

    const technicalReviewCommittee = [
      { key: 'headOperations', label: 'Head Operations' },
      { key: 'plantHod', label: 'Plant HOD' },
      { key: 'headElectricalMaintenance', label: 'Head Electrical Maintenance' },
      { key: 'headMechMaintenance', label: 'Head Mech. Maintenance' },
      { key: 'headReEngineeringDrawing', label: 'Head Re-Engineering & Drawing' },
      { key: 'sectionHeadSafety', label: 'Section Head Safety' },
      { key: 'others', label: 'Others (Environment, EMD etc.)' },
    ];

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <PenTool className="w-6 h-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Review & Approval</h2>
            <p className="text-sm text-gray-600">
              Operations + Re-Engineering & Drawing - {user?.fullName || user?.name || "Unknown User"}
            </p>
          </div>
        </div>

        {/* Review Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Review
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Decision
              </label>
              <select
                value={approvalData.reviewDecision}
                onChange={(e) => setApprovalData(prev => ({ ...prev, reviewDecision: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Decision</option>
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Comments
              </label>
              <textarea
                value={approvalData.reviewComments}
                onChange={(e) => setApprovalData(prev => ({ ...prev, reviewComments: e.target.value }))}
                placeholder="Enter review comments..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleApprovalSubmit('review')}
              disabled={!approvalData.reviewDecision || isSubmitting}
              className="px-4 py-2 bg-blue-300 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Submit Review
            </button>
          </div>
        </div>

        {/* Technical Review Committee Section */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-purple-600" />
            Technical Review Committee
          </h3>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Review Type
            </label>
            <select
              value={approvalData.technicalReviewType}
              onChange={(e) => setApprovalData(prev => ({ ...prev, technicalReviewType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Review Type</option>
              <option value="simple">Simple</option>
              <option value="complex">Complex</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technical Review Decision
              </label>
              <select
                value={approvalData.technicalReviewDecision}
                onChange={(e) => setApprovalData(prev => ({ ...prev, technicalReviewDecision: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Decision</option>
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technical Review Comments
              </label>
              <textarea
                value={approvalData.technicalReviewComments}
                onChange={(e) => setApprovalData(prev => ({ ...prev, technicalReviewComments: e.target.value }))}
                placeholder="Enter technical review comments..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
              />
            </div>
          </div>

          <div className="flex gap-3 mb-6">
            <button
              onClick={() => handleApprovalSubmit('technicalReview')}
              disabled={!approvalData.technicalReviewDecision || !approvalData.technicalReviewType || isSubmitting}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Submit Technical Review
            </button>
          </div>

          {/* Technical Review Committee Signatures Table */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-semibold text-gray-800 mb-4">Technical Review Committee Signatures</h4>
            
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded-lg shadow-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Signature</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {technicalReviewCommittee.map((member) => {
                    const memberData = submission.rawData?.approvalData?.[member.key] || approvalData[member.key];
                    const isCurrentUser = member.key === 'headReEngineeringDrawing';
                    
                    return (
                      <tr key={member.key} className={isCurrentUser ? "bg-blue-50" : ""}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {member.label}
                          {isCurrentUser && <span className="ml-2 text-xs text-blue-600">(You)</span>}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {memberData?.approved ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approved
                            </span>
                          ) : memberData?.rejected ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              <XCircle className="w-3 h-3 mr-1" />
                              Rejected
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              <Clock className="w-3 h-3 mr-1" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {(memberData?.approved || memberData?.rejected) ? (
                            <div>
                              <div className="font-medium">{memberData.name}</div>
                              <div className="text-xs text-gray-500">{new Date(memberData.date).toLocaleDateString()}</div>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {isCurrentUser && !memberData?.approved && !memberData?.rejected && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleApprovalSubmit('signature', member.key, 'approved')}
                                disabled={isSubmitting}
                                className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" />
                                Approve
                              </button>
                              <button
                                onClick={() => handleApprovalSubmit('signature', member.key, 'rejected')}
                                disabled={isSubmitting}
                                className="px-3 py-1 bg-red-600 text-white text-xs rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                              >
                                <XIcon className="w-3 h-3" />
                                Reject
                              </button>
                            </div>
                          )}
                          {memberData?.approved && (
                            <span className="text-xs text-green-600 font-medium">Approved</span>
                          )}
                          {memberData?.rejected && (
                            <span className="text-xs text-red-600 font-medium">Rejected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Approval Status Display */}
        {(submission.rawData?.approvalData?.reviewApprovedBy || submission.rawData?.approvalData?.technicalReviewApprovedBy) && (
          <div className="border-t pt-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Current Approval Status</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {submission.rawData?.approvalData?.reviewApprovedBy && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-medium text-green-800 mb-2">Review Status</h4>
                  <p className="text-sm text-green-700">
                    <strong>Decision:</strong> {submission.rawData.approvalData.reviewDecision}
                  </p>
                  <p className="text-sm text-green-700">
                    <strong>Approved By:</strong> {submission.rawData.approvalData.reviewApprovedBy}
                  </p>
                  <p className="text-sm text-green-700">
                    <strong>Date:</strong> {new Date(submission.rawData.approvalData.reviewApprovedAt).toLocaleDateString()}
                  </p>
                  {submission.rawData.approvalData.reviewComments && (
                    <p className="text-sm text-green-700 mt-2">
                      <strong>Comments:</strong> {submission.rawData.approvalData.reviewComments}
                    </p>
                  )}
                </div>
              )}

              {submission.rawData?.approvalData?.technicalReviewApprovedBy && (
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <h4 className="font-medium text-purple-800 mb-2">Technical Review Status</h4>
                  <p className="text-sm text-purple-700">
                    <strong>Type:</strong> {submission.rawData.approvalData.technicalReviewType}
                  </p>
                  <p className="text-sm text-purple-700">
                    <strong>Decision:</strong> {submission.rawData.approvalData.technicalReviewDecision}
                  </p>
                  <p className="text-sm text-purple-700">
                    <strong>Approved By:</strong> {submission.rawData.approvalData.technicalReviewApprovedBy}
                  </p>
                  <p className="text-sm text-purple-700">
                    <strong>Date:</strong> {new Date(submission.rawData.approvalData.technicalReviewApprovedAt).toLocaleDateString()}
                  </p>
                  {submission.rawData.approvalData.technicalReviewComments && (
                    <p className="text-sm text-purple-700 mt-2">
                      <strong>Comments:</strong> {submission.rawData.approvalData.technicalReviewComments}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderFixedSections = () => {
    if (!submission) {
      console.log("No submission data available");
      return null;
    }

    console.log("Rendering fixed sections for submission:", submission);

    const sections = [
      {
        id: "basic-info",
        title: "Basic Information",
        icon: <User className="w-5 h-5" />,
        content: (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plant</label>
              <p className="text-gray-900">{submission.plant || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Area</label>
              <p className="text-gray-900">{submission.area || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Change Title</label>
              <p className="text-gray-900">{submission.changeTitle || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">HOD Initiator</label>
              <p className="text-gray-900">{submission.hodInitiator || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Submitted By</label>
              <p className="text-gray-900">{submission.submittedBy || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Create Date</label>
              <p className="text-gray-900">{submission.createDate || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                submission.status === "created" ? "bg-blue-100 text-blue-800" :
                submission.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                submission.status === "approved" ? "bg-green-100 text-green-800" :
                "bg-red-100 text-red-800"
              }`}>
                {submission.status || "Unknown"}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Annexure Type</label>
              <p className="text-gray-900">{submission.annexureType || "N/A"}</p>
            </div>
          </div>
        )
      }
    ];

    return (
      <div className="space-y-6">
        {sections.map((section) => (
          <div key={section.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {section.icon}
                <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
              </div>
              {expandedSections[section.id] ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>
            
            <AnimatePresence>
              {expandedSections[section.id] && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 border-t border-gray-200">
                    {section.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    );
  };

  if (!submission) {
    console.log("SubmissionPreview: No submission data, not rendering");
    return null;
  }

  console.log("SubmissionPreview: Rendering with submission:", submission);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50/50 to-indigo-50/90">
          <div className="flex items-center gap-3">
            <Eye className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Submission Preview</h2>
              <p className="text-sm text-gray-600">
                {submission?.changeTitle || "N/A"} - {submission?.annexureType || "N/A"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Approval Section - Only show for Operations + Re-Engineering & Drawing users */}
          {renderApprovalSection()}
          
          {/* Basic Information */}
          {renderFixedSections()}
        </div>
      </div>
    </div>
  );
};

export default SubmissionPreview;
