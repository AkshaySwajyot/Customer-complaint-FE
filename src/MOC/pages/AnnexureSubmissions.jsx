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
} from "lucide-react";
import { jsonDataApi } from "../../components/services/api.jsx";
import { useAuth } from "../auth/AuthContext";
import SubmissionPreview from "../components/SubmissionPreview";
const AnnexureSubmissions = () => {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterAnnexureType, setFilterAnnexureType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedSections, setExpandedSections] = useState({});
  // Enhanced preview state management
  const [previewAnnexure, setPreviewAnnexure] = useState(null);
  const [previewViewMode, setPreviewViewMode] = useState("default"); // 'default' | 'reference'
  const [showAnnexureDropdown, setShowAnnexureDropdown] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewSubmission, setPreviewSubmission] = useState(null);
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'card'
  useEffect(() => {
    fetchSubmissions();
    // Debug: Check if user is Operations + Re-Engineering & Drawing
    const roleName = (user?.role?.name || "").toLowerCase();
    const deptName = (user?.department?.name || "").toLowerCase();
    const isOperationsUser = deptName === "operations" && roleName.includes("re-engineering & drawing");
    if (isOperationsUser) {
      console.log("Operations + Re-Engineering & Drawing user detected:", {
        user: user?.fullName || user?.name || "Unknown User",
        department: user?.department?.name,
        role: user?.role?.name
      });
    }
  }, [user]);
  // Reset preview when submission is opened
  useEffect(() => {
    if (selectedSubmission) {
      setPreviewAnnexure(null);
      setPreviewViewMode("default");
      setExpandedSections({});
      setShowAnnexureDropdown(false);
    }
  }, [selectedSubmission]);
  // >>>>>>>>>>>>>>>>>> CORRECTED FETCH FUNCTION <<<<<<<<<<<<<<<<<<
  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      console.log("Fetching submissions from API...");
      const response = await jsonDataApi.list();
      console.log("API Response:", response);
      if (response.success) {
        const parsedSubmissions = response.data
          .map((item, index) => {
            try {
              const jsonContent = JSON.parse(item.jsonContent);
              const type = jsonContent.annexureType || "Unknown";
              // Extract basic info from various possible locations (mirroring Dashboard logic)
              const a1Basic = jsonContent.basicInfo || jsonContent.annexure1Data?.basicInfo || {};
              const a2Basic = jsonContent.formData || jsonContent.annexure2Data || {};
              const derived = {
                plant: a2Basic.plant || a1Basic.plant || "N/A",
                area: a2Basic.area || a1Basic.area || "N/A",
                changeTitle: a2Basic.changeTitle || a1Basic.changeTitle || "N/A",
                hodInitiator: a1Basic.hodInitiator || a2Basic.hodInitiator || "N/A",
              };
              return {
                id: item.id,
                no: index + 1,
                plant: derived.plant,
                area: derived.area,
                changeTitle: derived.changeTitle,
                hodInitiator: derived.hodInitiator,
                submittedBy: jsonContent.submittedBy || jsonContent.submittedByName || jsonContent.fullName || `${jsonContent.firstName || ''} ${jsonContent.lastName || ''}`.trim() || "Unknown User",
                department: derived.hodInitiator || jsonContent.department || "N/A",
                createDate: new Date(item.createdAt).toLocaleDateString(),
                status: jsonContent.status || "created",
                annexureType: type,
                rawData: jsonContent,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
                // Map answers for Annexure 1 preview compatibility
                answers: jsonContent.answers || (jsonContent.annexure1Data?.answers) || {},
                // Include approval/rejection metadata
                approvedBy: jsonContent.approvedBy || null,
                approvedAt: jsonContent.approvedAt || null,
                rejectedBy: jsonContent.rejectedBy || null,
                rejectedAt: jsonContent.rejectedAt || null,
                rejectionReason: jsonContent.rejectionReason || null,
                // >>> ADDED: Top-level formData for easy access in preview <<<<<
                formData: jsonContent.annexure2Data || {}, // This is the key fix!
                // >>> END OF ADDITION <<<<<
              };
            } catch (parseError) {
              console.error(`Error parsing JSON content for item ${index + 1}:`, parseError);
              return {
                id: item.id,
                no: index + 1,
                plant: "N/A",
                area: "N/A",
                changeTitle: "Invalid Data",
                hodInitiator: "N/A",
                submittedBy: "Unknown User",
                department: "N/A",
                createDate: new Date(item.createdAt).toLocaleDateString(),
                status: "error",
                annexureType: "Unknown",
                rawData: null,
                createdAt: item.createdAt,
                updatedAt: item.updatedAt,
                answers: {},
                approvedBy: null,
                approvedAt: null,
                rejectedBy: null,
                rejectedAt: null,
                rejectionReason: null,
                formData: {},
              };
            }
          })
                    .filter(Boolean)
          // >>> ADDED: Filter to show ONLY Annexure 1, 2, 3, 4, or 5 <<<
          .filter(sub => {
            const type = (sub.annexureType || "").trim();
            return ["Annexure 1", "Annexure 2", "Annexure 3", "Annexure 4", "Annexure 5","Annexure 1 + 2 Merged"].includes(type);
          });
        console.log("Parsed submissions (Filtered for Annexures 1-5):", parsedSubmissions);
        setSubmissions(parsedSubmissions);
      } else {
        console.error("API response failed:", response);
        setError("Failed to fetch submissions");
      }
    } catch (err) {
      console.error("Error fetching submissions:", err);
      setError("Error fetching submissions: " + err.message);
    } finally {
      setLoading(false);
    }
  };
  // >>>>>>>>>>>>>>>>>> END OF CORRECTED FETCH FUNCTION <<<<<<<<<<<<<<<<<<
  const getStatusIcon = (status) => {
    switch (status) {
      case "created":
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "reviewed":
        return <CheckCircle className="w-4 h-4 text-orange-500" />;
      case "approved":
      case "accepted":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "rejected":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "merged":
        return <CheckCircle className="w-4 h-4 text-purple-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };
  const getStatusColor = (status) => {
    switch (status) {
      case "created":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "reviewed":
        return "bg-orange-100 text-orange-800";
      case "approved":
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "merged":
        return "bg-purple-100 text-purple-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  // >>>>>>>>>>>>>>>>>> RE-ENABLED FILTER <<<<<<<<<<<<<<<<<<
  const filteredSubmissions = submissions.filter((submission) => {
    const matchesStatus = filterStatus === "all" || (submission.status || "").toLowerCase() === filterStatus.toLowerCase();
    const matchesAnnexureType =
      filterAnnexureType === "all" || (submission.annexureType || "").toLowerCase() === filterAnnexureType.toLowerCase();
    const term = searchTerm.toLowerCase();
    const matchesSearch = searchTerm === "" || (
      (submission.plant || "").toLowerCase().includes(term) ||
      (submission.area || "").toLowerCase().includes(term) ||
      (submission.changeTitle || "").toLowerCase().includes(term) ||
      (submission.hodInitiator || "").toLowerCase().includes(term) ||
      (submission.submittedBy || "").toLowerCase().includes(term) ||
      (submission.department || "").toLowerCase().includes(term) ||
      (submission.annexureType || "").toLowerCase().includes(term)
    );
    return matchesStatus && matchesAnnexureType && matchesSearch;
  });
  // >>>>>>>>>>>>>>>>>> END OF RE-ENABLED FILTER <<<<<<<<<<<<<<<<<<
  const handleViewSubmission = (submission) => {
    setSelectedSubmission(submission);
    setExpandedSections({});
    setPreviewAnnexure(null);
  };
  const handleCloseView = () => {
    setSelectedSubmission(null);
    setPreviewAnnexure(null);
    setExpandedSections({});
    setShowAnnexureDropdown(false);
  };
  const handleOpenPreview = (submission) => {
    setPreviewSubmission(submission);
    setShowPreviewModal(true);
  };
  const handleClosePreview = () => {
    setShowPreviewModal(false);
    setPreviewSubmission(null);
  };
  const handleApprovalUpdate = () => {
    fetchSubmissions();
  };
  // Card view component
  const renderCardView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {filteredSubmissions.map((submission, index) => (
        <motion.div
          key={submission.id || index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">#{submission.no}</h3>
                  <p className="text-sm text-gray-500">{submission.annexureType}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                {submission.status}
              </span>
            </div>
            <div className="space-y-3 mb-4">
              <div className="flex items-center text-sm">
                <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-gray-600">Plant:</span>
                <span className="ml-2 font-medium">{submission.plant}</span>
              </div>
              <div className="flex items-center text-sm">
                <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-gray-600">Area:</span>
                <span className="ml-2 font-medium">{submission.area}</span>
              </div>
              <div className="text-sm">
                <span className="text-gray-600">Title:</span>
                <p className="font-medium text-gray-900 mt-1 line-clamp-2">{submission.changeTitle}</p>
              </div>
              <div className="flex items-center text-sm">
                <User className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-gray-600">HOD:</span>
                <span className="ml-2 font-medium">{submission.hodInitiator}</span>
              </div>
              <div className="flex items-center text-sm">
                <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                <span className="text-gray-600">Date:</span>
                <span className="ml-2 font-medium">{submission.createDate}</span>
              </div>
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Submitted by:</span>
                <span className="font-medium">{submission.submittedBy}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Department:</span>
                <span className="font-medium">{submission.department}</span>
              </div>
            </div>
            <div className="mt-4 flex space-x-2">
              <button
                onClick={() => handleViewSubmission(submission)}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Eye className="w-4 h-4 inline mr-1" />
                View Details
              </button>
              <button
                onClick={() => handleOpenPreview(submission)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Preview
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
  // Helper to detect if a particular annexure has content
  const isAnnexureFilled = (sub, annexure) => {
    if (!sub || !sub.rawData) return false;
    const raw = sub.rawData;
    switch (annexure) {
      case "Annexure 1":
        return !!(sub.answers && Object.keys(sub.answers).length > 0) || !!raw.answers;
      case "Annexure 2":
        return !!(sub.formData && Object.keys(sub.formData).length > 0) || !!(raw.formData && Object.keys(raw.formData).length > 0);
      case "Annexure 3":
        // For Complex: we check complexChecks; for Simple: we fallback to simple checks or empty
        const isComplex = raw.changeCategory === "Complex" || raw.annexureType?.includes("Complex");
        if (isComplex) {
          return raw.annexure3ComplexData?.complexChecks && Object.keys(raw.annexure3ComplexData.complexChecks).length > 0;
        } else {
          return raw.simpleChecks || raw.complexChecks || raw.annexure3Data;
        }
      case "Annexure 4":
        // Annexure IV becomes active ONLY if Annexure III Complex has data
        const isComplexForIV = raw.changeCategory === "Complex" || raw.annexureType?.includes("Complex");
        return isComplexForIV && raw.annexure3ComplexData?.complexChecks && Object.keys(raw.annexure3ComplexData.complexChecks).length > 0;
      case "Annexure 5":
        return !!(raw.formData && Object.keys(raw.formData).length > 0) || !!raw.annexure5;
      default:
        return false;
    }
  };
  // Get basic details for selected annexure
  const getAnnexureBasicDetails = (annexure) => {
    if (!selectedSubmission) return {};
    const common = {
      plant: selectedSubmission.plant,
      area: selectedSubmission.area,
      changeTitle: selectedSubmission.changeTitle,
      hodInitiator: selectedSubmission.hodInitiator,
      submittedBy: selectedSubmission.submittedBy,
      createDate: selectedSubmission.createDate,
      status: selectedSubmission.status,
    };
    switch (annexure) {
      case "Annexure 1":
        return {
          ...common,
          title: "CHANGE IDENTIFICATION QUESTIONNAIRE",
          description: "Questionnaire to identify the nature and scope of the proposed change",
        };
      case "Annexure 2":
        return {
          ...common,
          title: "CHANGE OF MANAGEMENT FORM",
          description: "Detailed form for managing the change process",
          mocNumber: selectedSubmission.formData?.mocNumber || selectedSubmission.rawData?.formData?.mocNumber || "N/A",
        };
      case "Annexure 3":
        const isComplex = selectedSubmission.annexureType?.includes("Complex") || selectedSubmission.changeCategory === "Complex";
        return {
          ...common,
          title: `MOC Check Point for ${isComplex ? "COMPLEX" : "SIMPLE"} CHANGES`,
          description: `Checklist for ${isComplex ? "complex" : "simple"} change management activities`,
          changeType: isComplex ? "Complex" : "Simple",
        };
      case "Annexure 4":
        return {
          ...common,
          title: "MOC TRACKING SHEET",
          description: "Tracking sheet for monitoring change implementation",
        };
      case "Annexure 5":
        return {
          ...common,
          title: "MOC PROCESS FLOW CHART",
          description: "Process flow chart for change management",
        };
      default:
        return common;
    }
  };
  // Questions for Annexure 1 preview
  const questions = [
    "Is the original design intent being changed",
    "Has the same change been unsuccessful elsewhere",
    "Have risks and hazards associated with this equipment been identified",
    "Has there been any change to material of construction",
    "Could this change hinders access to other equipment",
    "Has this design been previously changed",
    "Could this change impact the supply or consumption of utilities",
    "Could this change create any new hazards during construction or in later service",
    "Is there any change to procedures or operating conditions",
    "Is change unintended (unplanned)",
    "Are there any upstream or downstream effects as a result of this change",
    "Is over pressure protection required as a result of this change",
    "Are there any additional features for safety required",
    "Is there any impact on existing safety equipment (trips/alarms etc.)",
    "Is there any impact on fire protection / preventive facilities",
    "Will the performance characteristics of the equipment, facility or the system be altered",
    "Are there any changes required to training or procedures as a result of this change",
    "Is there any increase in hazardous or flammable material inventory",
    "Could this change increase or cause any impact on - Air, Water, Land, Flora and Fauna",
    "Will the change cause or increase housekeeping concern",
    "Will this change increase or cause consumption of resources including natural resources",
    "Will this change increase or cause wastage of any resources including natural resources",
    "Will the change increase the existing risk or create new risk to occupational health (acute or chronic)",
    "Will the change cause risk of damage of any equipment/property",
    "Will this change cause impact on energy performance",
    "Whether changes done to legal & other requirements",
  ];
  // Render the fixed CFT and approval sections
  const renderFixedSections = () => {
    return (
      <div className="bg-white p-6 border rounded-lg shadow-sm">
        {/* Cross Functional Team (CFT) Table */}
        <div className="mb-8">
          <h4 className="font-semibold text-white text-lg text-center bg-blue-300 py-2 rounded">
            Cross Functional Team (CFT):
          </h4>
          <table className="w-full border-collapse border border-gray-400">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-gray-400 p-2 font-semibold">Role</th>
                <th className="border border-gray-400 p-2 font-semibold">Name / Signature / Date</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-400 p-2 font-semibold">MOC Initiator *</td>
                <td className="border border-gray-400 p-2">Mr.Ramanathan.</td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2">Operations</td>
                <td className="border border-gray-400 p-2">Mr. Arjun kapoor</td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2">E&A</td>
                <td className="border border-gray-400 p-2">MR. Amitabh Bhattacharya</td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2">Mechanical Maintenance</td>
                <td className="border border-gray-400 p-2">Mr. Sayad Kapoor </td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2">Safety & Fire Services</td>
                <td className="border border-gray-400 p-2">Ms. Rohit Sharma</td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2">Other</td>
                <td className="border border-gray-400 p-2">Mr. Krishna Kumar</td>
              </tr>
            </tbody>
          </table>
        </div>
        {/* Review and Approvals Table */}
        <div className="mb-8">
          <h4 className="font-semibold text-gray-800 mb-4 text-lg border-b pb-2">
            Review and Approvals by Technical Review Committee (Simple & Complex):
          </h4>
          <table className="w-full border-collapse border border-gray-400">
            <thead>
              <tr className="bg-blue-100">
                <th className="border border-gray-400 p-2 font-semibold">Role</th>
                <th className="border border-gray-400 p-2 font-semibold">Name</th>
                <th className="border border-gray-400 p-2 font-semibold">Status</th>
                <th className="border border-gray-400 p-2 font-semibold">Date</th>
                <th className="border border-gray-400 p-2 font-semibold">Signature</th>
              </tr>
            </thead>
            <tbody>
              {[
                { key: "headOperations", label: "Head Operations" },
                { key: "plantHod", label: "Plant HOD" },
                { key: "headElectricalMaintenance", label: "Head Electrical Maintenance" },
                { key: "mechMaintenance", label: "Head Mech. Maintenance" },
                { key: "headReEngineeringDrawing", label: "Head Re-Engineering & Drawing" },
                { key: "sectionHeadSafety", label: "Section Head Safety" },
                { key: "others", label: "Others (Environment, EMD etc. as applicable)" }
              ].map((role, idx) => {
                const approval = selectedSubmission?.rawData?.operationsApprovals?.[role.key];
                return (
                  <tr key={idx}>
                    <td className="border border-gray-400 p-2">{role.label}</td>
                    <td className="border border-gray-400 p-2">
                      {approval?.approvedBy || <span className="text-gray-500">To do</span>}
                    </td>
                    <td className="border border-gray-400 p-2">
                      {approval ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          approval.status === "approved" ? "bg-green-100 text-green-800" :
                          approval.status === "rejected" ? "bg-red-100 text-red-800" :
                          "bg-yellow-100 text-yellow-800"
                        }`}>
                          {approval.status === "approved" ? "Approved" :
                           approval.status === "rejected" ? "Rejected" : "Pending"}
                        </span>
                      ) : (
                        <span className="text-gray-500">To do</span>
                      )}
                    </td>
                    <td className="border border-gray-400 p-2">
                      {approval?.approvedAt ? new Date(approval.approvedAt).toLocaleDateString() : <span className="text-gray-500">Pending</span>}
                    </td>
                    <td className="border border-gray-400 p-2">
                      <span className="text-gray-500">N/A</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {/* Approvals Section */}
        <div className="mb-8">
          <h4 className="font-semibold text-gray-800 mb-4 text-lg border-b pb-2">Approvals:</h4>
          <div className="flex items-center mb-4">
            <input 
              type="radio" 
              name="approval" 
              className="mr-2" 
              checked={selectedSubmission?.status === "approved" || selectedSubmission?.status === "accepted"}
              readOnly
            />
            <span>Change Approved</span>
            <input 
              type="radio" 
              name="approval" 
              className="ml-4 mr-2" 
              checked={selectedSubmission?.status === "rejected"}
              readOnly
            />
            <span>Rejected</span>
          </div>
          {/* Show approval/rejection details if available */}
          {selectedSubmission?.approvedBy && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>Approved by:</strong> {selectedSubmission.approvedBy} 
                {selectedSubmission.approvedAt && (
                  <span className="ml-2">
                    on {new Date(selectedSubmission.approvedAt).toLocaleDateString()}
                  </span>
                )}
              </p>
            </div>
          )}
          {selectedSubmission?.rejectedBy && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                <strong>Rejected by:</strong> {selectedSubmission.rejectedBy}
                {selectedSubmission.rejectedAt && (
                  <span className="ml-2">
                    on {new Date(selectedSubmission.rejectedAt).toLocaleDateString()}
                  </span>
                )}
              </p>
              {selectedSubmission.rejectionReason && (
                <p className="text-sm text-red-700 mt-1">
                  <strong>Reason:</strong> {selectedSubmission.rejectionReason}
                </p>
              )}
            </div>
          )}
          <h5 className="font-semibold text-gray-700 mb-2">Complex Change</h5>
          <table className="w-full border-collapse border border-gray-400 mb-4">
            <tbody>
              <tr>
                <td className="border border-gray-400 p-2 font-semibold">Plant HOD</td>
                <td className="border border-gray-400 p-2"></td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2 font-semibold">HOD-Safety & Fire Services</td>
                <td className="border border-gray-400 p-2"></td>
              </tr>
              <tr>
                <td className="border border-gray-400 p-2 font-semibold">Head Operations</td>
                <td className="border border-gray-400 p-2"></td>
              </tr>
            </tbody>
          </table>
          <div className="flex items-center mb-4">
            <input type="radio" name="complexApproval" className="mr-2" />
            <span>Change Approved</span>
            <input type="radio" name="complexApproval" className="ml-4 mr-2" />
            <span>Rejected</span>
          </div>
        </div>
        {/* Final Sections */}
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Change Executed and Completed (Confirmation by Executor)</h4>
            <div className="border border-gray-300 p-3 rounded min-h-12"></div>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Verification of MOC by PSM Co-coordinator & Dept. Safety Professional</h4>
            <div className="border border-gray-300 p-3 rounded min-h-12"></div>
          </div>
        </div>
      </div>
    );
  };
  // Render content based on selected annexure and view mode
  const renderAnnexureContent = () => {
    if (!selectedSubmission) return null;
    if (!previewAnnexure) {
      return renderFixedSections();
    }
    const renderDefaultView = () => {
      switch (previewAnnexure) {
        case "Annexure 1":
          return (
            <div className="bg-white p-6 border rounded-lg shadow-sm">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  ANNEXURE - I
                </h3>
                <h4 className="text-lg font-semibold text-gray-800">
                  CHECKLIST FOR MANAGEMENT OF CHANGE
                </h4>
              </div>
              {/* Basic Info Table */}
              <table className="w-full border-collapse border-2 border-gray-800 mb-6">
                <tbody>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50" colSpan="1">Change Title:</td>
                    <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle}</td>
                  </tr>
                </tbody>
              </table>
              {/* Checklist Table */}
              <table className="w-full border-collapse border-2 border-gray-800">
                <thead>
                  <tr className="bg-blue-100">
                    <th className="border border-gray-600 p-3 text-center font-bold">Sr. No.</th>
                    <th className="border border-gray-600 p-3 text-center font-bold">Checkpoint</th>
                    <th className="border border-gray-600 p-3 text-center font-bold">Yes (✔)</th>
                    <th className="border border-gray-600 p-3 text-center font-bold">No (✘)</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((question, index) => {
                    const answer = selectedSubmission.answers[index] || "";
                    const isQuestion19 = index === 18; // Special multi-line question
                    return (
                      <React.Fragment key={index}>
                        <tr className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                          <td className="border border-gray-600 p-3 text-center font-medium">{index + 1}</td>
                          <td className={`border border-gray-600 p-3 text-left ${isQuestion19 ? 'pt-4 pb-4' : ''}`}>
                            {isQuestion19 ? (
                              <>
                                <div>Could this change increase or cause any impact on -</div>
                                <div className="mt-1 ml-4">Air, Water, Land , Flora and Fauna</div>
                              </>
                            ) : (
                              question
                            )}
                          </td>
                          <td className="border border-gray-600 p-3 text-center">
                            {answer === "Yes" ? "✔" : ""}
                          </td>
                          <td className="border border-gray-600 p-3 text-center">
                            {answer === "No" ? "✘" : ""}
                          </td>
                        </tr>
                        {isQuestion19 && (
                          <tr className="bg-gray-50">
                            <td></td>
                            <td className="border border-gray-600 p-3 text-left pl-12">This point covers environmental impact assessment</td>
                            <td></td>
                            <td></td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                  {/* Question 26 - Stored at index 25 */}
                  <tr className="bg-gray-50">
                    <td className="border border-gray-600 p-3 text-center font-medium">26</td>
                    <td className="border border-gray-600 p-3 text-left">Whether changes done to legal & other requirements</td>
                    <td className="border border-gray-600 p-3 text-center">
                      {selectedSubmission.answers[25] === "Yes" ? "✔" : ""}
                    </td>
                    <td className="border border-gray-600 p-3 text-center">
                      {selectedSubmission.answers[25] === "No" ? "✘" : ""}
                    </td>
                  </tr>
                </tbody>
              </table>
              {/* Signature Section */}
              <div className="mt-6 pt-4 border-t">
                <p className="font-semibold">Signature:</p>
                <p className="font-semibold">HOD (Initiator Department)</p>
              </div>
              {renderFixedSections()}
            </div>
          );
        case "Annexure 2":
          const formData = selectedSubmission.formData || selectedSubmission.rawData?.formData || {};
          const getValue = (field) => formData[field] || "";
          // Helper to render checkbox/radio states as ✔ or blank
          const getCheckboxState = (value) => (value === true || value === "true" || value === "YES") ? "✔" : "";
          const getRadioState = (currentValue, targetValue) => (currentValue === targetValue) ? "✔" : "";
          return (
            <div className="bg-white p-6 border rounded-lg shadow-sm">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  ANNEXURE - II
                </h3>
                <h4 className="text-lg font-semibold text-gray-800">
                  CHANGE OF MANAGEMENT FORM
                </h4>
              </div>
              {/* Basic Info Table */}
              <table className="w-full border-collapse border-2 border-gray-800 mb-6">
                <tbody>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                    <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle}</td>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50">MOC Number:</td>
                    <td className="border border-gray-600 p-3">{getValue('mocNumber') || "N/A"}</td>
                  </tr>
                </tbody>
              </table>
              {/* Reason for Change */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Reason for Change (tick whatever is applicable):</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getCheckboxState(formData.enhancedSafety)}</span>
                    <span>Enhanced Safety</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getCheckboxState(formData.qualityImprovement)}</span>
                    <span>Quality Improvement</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getCheckboxState(formData.easeOperationsMaintenance)}</span>
                    <span>Ease in Operations & Maintenance</span>
                  </div>
                </div>
              </div>
              {/* Type of Change */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Type of Change:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getRadioState(formData.typeOfChange, 'temporary')}</span>
                    <span>Temporary (No. of day {getValue('temporaryDays') || "______"})</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getRadioState(formData.typeOfChange, 'permanent')}</span>
                    <span>Permanent</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getRadioState(formData.typeOfChange, 'trial')}¯</span>
                    <span>Trial</span>
                  </div>
                </div>
              </div>
              {/* Existing System Description */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Brief description of existing system / procedure:</h4>
                <div className="border border-gray-300 p-3 rounded min-h-24 bg-gray-50">
                  {getValue('existingSystemDescription') || "___________________________"}
                </div>
              </div>
              {/* Drawbacks/Problems */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Draw backs/problems faced with existing system:</h4>
                <div className="border border-gray-300 p-3 rounded min-h-24 bg-gray-50">
                  {getValue('existingSystemProblems') || "___________________________"}
                </div>
              </div>
              {/* Equipment Name & Code */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Equipment name & Code:</h4>
                <div className="border border-gray-300 p-3 rounded bg-gray-50">
                  {getValue('equipmentNameCode') || "___________________________"}
                </div>
              </div>
              {/* Reference Drawings */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Reference drawing / document number in which modification proposed (old and new to be enclosed):</h4>
                <div className="border border-gray-300 p-3 rounded bg-gray-50">
                  {getValue('referenceDrawings') || "___________________________"}
                </div>
              </div>
              {/* Change Classification */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">Change Classification:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getRadioState(formData.changeCategory, 'Simple')}⚪</span>
                    <span>Simple Change</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2 text-lg">{getRadioState(formData.changeCategory, 'Complex')}⚪</span>
                    <span>Complex Change</span>
                  </div>
                </div>
              </div>
              {/* Risk Assessment Table */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-2">RISK (Sum Cn+Cm+F) = Score = 3 - Simple Change OR = Score {'>'} 3 - Complex Change</h4>
                <table className="w-full border-collapse border border-gray-400 mb-4">
                  <thead>
                    <tr className="bg-blue-100">
                      <th className="border border-gray-400 p-2">Consequence (Cn) of failure.<br />(e.g. Loss of containment, injury, pollution)</th>
                      <th className="border border-gray-400 p-2 text-center">Minor<br />1</th>
                      <th className="border border-gray-400 p-2 text-center">Severe<br />2</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-400 p-2">Complexity (Cm) of change.<br />(e.g. number of systems, people or processes involved)</td>
                      <td className="border border-gray-400 p-2 text-center">Simple<br />1</td>
                      <td className="border border-gray-400 p-2 text-center">Moderate<br />2</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-400 p-2">Familiarity (F) with system.<br />(e.g. change has been made before or on similar equipment)</td>
                      <td className="border border-gray-400 p-2 text-center">Familiar<br />1</td>
                      <td className="border border-gray-400 p-2 text-center">Novel<br />2</td>
                    </tr>
                  </tbody>
                </table>
                <div className="mt-2 p-2 bg-blue-50 rounded">
                  <strong>Total Risk Score:</strong> {getValue('totalRiskScore') || "___"}
                </div>
              </div>
              {/* Process Hazard Analysis & PSSR */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center flex-wrap">
                  <span className="font-semibold mr-2 whitespace-nowrap">Process Hazard Analysis:</span>
                  <span className="mr-2 text-lg">{getRadioState(formData.processHazardRequired, true)}⚪</span>
                  <span>Required</span>
                  <span className="ml-4 mr-2 text-lg">{getRadioState(formData.processHazardNotRequired, true)}⚪</span>
                  <span>Not Required</span>
                  <span className="ml-4">(HAZOP/ HIRA / BOWTIE/ What If / FMEA /FTA /LOPA / QRA):</span>
                </div>
                <div className="flex items-center flex-wrap">
                  <span className="font-semibold mr-2 whitespace-nowrap">Pre-Start Up Safety Review (PSSR):</span>
                  <span className="mr-2 text-lg">{getRadioState(formData.pssrRequired, true)}⚪</span>
                  <span>Required</span>
                  <span className="ml-4 mr-2 text-lg">{getRadioState(formData.pssrNotRequired, true)}⚪</span>
                  <span>Not Required</span>
                </div>
                {/* YES/NO/NA Questions */}
                {[
                  { key: "question_0", label: "Is there any statutory clearance required for the proposed change? If so detailed requirement along with respective act/rule/law to be enclosed" },
                  { key: "question_1", label: "Impact of proposed modification on Environment (Review of existing EIA needs to be enclosed with revision as applicable)" },
                  { key: "question_2", label: "Impact of proposed modification on Energy (Review of existing Energy intensity needs to be enclosed with revision as applicable)" },
                  { key: "question_3", label: "Are there any system /equipment going to be idle /obsolete due to this change? If so detail plan how the old system/equipment is planned to dispose." },
                  { key: "question_4", label: "Detailed design calculations of the proposed change if applicable." },
                  { key: "question_5", label: "Cost of the proposed new system /equipment along with estimation/ offers to be enclosed" },
                  { key: "trainingResponsible", label: "Person responsible for training of all the concerned team members on proposed new system/procedures" }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center flex-wrap">
                    <span className="font-semibold mr-2 whitespace-nowrap">{item.label}</span>
                    <span className="mr-2 text-lg">{getRadioState(formData[item.key], 'YES')}⚪</span>
                    <span>YES</span>
                    <span className="ml-4 mr-2 text-lg">{getRadioState(formData[item.key], 'NO')}⚪</span>
                    <span>NO</span>
                    <span className="ml-4 mr-2 text-lg">{getRadioState(formData[item.key], 'NA')}⚪</span>
                    <span>NA</span>
                  </div>
                ))}
              </div>
              {renderFixedSections()}
            </div>
          );
        case "Annexure 3":
          const isComplex = selectedSubmission.annexureType?.includes("Complex") || selectedSubmission.changeCategory === "Complex";
          const complexChecks = selectedSubmission.rawData?.annexure3ComplexData?.complexChecks || {};
          return (
            <div className="bg-white p-6 border rounded-lg shadow-sm">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  ANNEXURE â€“ III
                </h3>
                <h4 className="text-lg font-semibold text-gray-800">
                  MOC Check Point for {isComplex ? "COMPLEX" : "SIMPLE"} CHANGES
                </h4>
              </div>
              {/* Basic Info Table */}
              <table className="w-full border-collapse border-2 border-gray-800 mb-6">
                <tbody>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                    <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Type:</td>
                    <td className="border border-gray-600 p-3" colSpan="3">{isComplex ? "Complex" : "Simple"}</td>
                  </tr>
                </tbody>
              </table>
              {!isComplex ? (
                // SIMPLE CHANGES TABLE
                <table className="w-full border-collapse border-2 border-gray-800">
                  <thead>
                    <tr className="bg-blue-100">
                      <th className="border border-gray-600 p-3 text-center font-bold">Sl. No</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Activity</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Applicable (Y/N)</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Action Details</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Responsibility</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Target Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      "Is there any change in existing documentation (Equipment Specifications/P & IDs/SOP/HIRA/HAZOP/Procedure/Drawings/Process Flow Diagram etc)?",
                      "Is there any change in existing operating parameter/Operation & Maintenance practices/ Logic/ Alarms/facility/ESI etc?",
                      "Is there any need for Training & Communication because of MOC Changes?"
                    ].map((activity, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="border border-gray-600 p-3 text-center font-medium">{idx + 1}</td>
                        <td className="border border-gray-600 p-3 text-left">{activity}</td>
                        <td className="border border-gray-600 p-3 text-center"></td>
                        <td className="border border-gray-600 p-3"></td>
                        <td className="border border-gray-600 p-3"></td>
                        <td className="border border-gray-600 p-3"></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                // COMPLEX CHANGES TABLE
                <div className="space-y-6">
                  {/* Checklist for Process Safety Information Updation */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 border-b pb-1">Checklist for Process Safety Information Updation</h4>
                    <table className="w-full border-collapse border-2 border-gray-800">
                      <thead>
                        <tr className="bg-blue-100">
                          <th className="border border-gray-600 p-3 text-center font-bold">Sl. No.</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Activity</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Applicable (Y/N)</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Action Details</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Responsible Person</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Target Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          "Is updation required for drawings? (P&IDs, Process Flow Diagrams, Equipment Layout, Plant layout etc.)?",
                          "Is updation required for Process Design Basis, Equipment",
                                                    "Is updation required for drawings? (P&IDs, Process Flow Diagrams, Equipment Layout, Plant layout etc.)?",
                          "Is updation required for Process Design Basis, Equipment Design Basis, Instrument and Electrical Design basis etc.(Specify)?",
                          "Is updation required for Procedures â€“ Safe Operating Procedures, Emergency Preparedness Procedure etc.?",
                          "Is it impacting compliance with regulatory norms (Factory Rules, Mines Rules, PESO, EIA, State Pollution Control Board etc.)?",
                          "Is it impacting support/ foundation of installation"
                        ].map((activity, idx) => {
                          const check = complexChecks[idx] || {};
                          return (
                            <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                              <td className="border border-gray-600 p-3 text-center font-medium">{idx + 1}</td>
                              <td className="border border-gray-600 p-3 text-left">{activity}</td>
                              <td className="border border-gray-600 p-3 text-center">{check.applicable || ""}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.actionDetails || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.responsiblePerson || "A"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.targetDate || "_____________"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {/* Checklist for Effects on Plant, Equipment's, Structure, Machine foundations, Pipelines, cable routings etc. */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 border-b pb-1">Checklist for Effects on Plant, Equipment's, Structure, Machine foundations, Pipelines, cable routings etc.</h4>
                    <table className="w-full border-collapse border-2 border-gray-800">
                      <thead>
                        <tr className="bg-blue-100">
                          <th className="border border-gray-600 p-3 text-center font-bold">Sl. No.</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Activity</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Applicable (Y/N)</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Action Details</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Responsible Person</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Target Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          "Is additional Warning Sign, Labelling on pipe line and Panels etc. required?",
                          "Is there deviation from Design limits of affected plant, equipment, structure?",
                          "Is there change in Maintenance philosophy (frequency/method/criticality)?",
                          "Is Updation required for Energy Source Identification (ESI) documents?",
                          "Is there impact on Shutdown scheduling /additional resources during shutdown?",
                          "Is there impact on functionality/performance on other system/equipment's?",
                          "Is there additional impact on Vibration / Fatigue in equipment's / pipelines / structures?",
                          "Is the existing Inspection and Quality Assurance Plan for equipment's, spares, civil and structural etc.?",
                          "Is there impact on Corrosion, erosion (weather effects)?",
                          "Does the change introduce additional Fire / Explosion hazard, or effect on existing fire protection system?",
                          "Is it impacting Compliance to Technical Standards, Engineering, Design Standards, Safety Standards, Industry applicable Codes and Standards ?",
                          "Is Updation required in SAP?",
                          "Is there impact on Relief / Flare system adequacy?"
                        ].map((activity, idx) => {
                          const check = complexChecks[idx + 5] || {};
                          return (
                            <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                              <td className="border border-gray-600 p-3 text-center font-medium">{idx + 6}</td>
                              <td className="border border-gray-600 p-3 text-left">{activity}</td>
                              <td className="border border-gray-600 p-3 text-center">{check.applicable || ""}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.actionDetails || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.responsiblePerson || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.targetDate || "_____________"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {/* Checklist for Effects of the Change on Personnel */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 border-b pb-1">Checklist for Effects of the Change on Personnel</h4>
                    <table className="w-full border-collapse border-2 border-gray-800">
                      <thead>
                        <tr className="bg-blue-100">
                          <th className="border border-gray-600 p-3 text-center font-bold">Sl. No.</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Activity</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Applicable (Y/N)</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Action Details</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Responsible Person</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Target Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          "Is it affecting response time for corrective actions, communication during emergencies?",
                          "Is there any impact on Exposure to fumes/dust noise/trips and falls/weather/extreme temperatures/Vibration / Toxic Chemicals?",
                          "Is there any impact on Physical/Mental workload?",
                          "Is additional Training / Competency required?",
                          "Is there any impact on Access for Maintenance or operation/emergency escape route?"
                        ].map((activity, idx) => {
                          const check = complexChecks[idx + 18] || {};
                          return (
                            <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                              <td className="border border-gray-600 p-3 text-center font-medium">{idx + 19}</td>
                              <td className="border border-gray-600 p-3 text-left">{activity}</td>
                              <td className="border border-gray-600 p-3 text-center">{check.applicable || ""}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.actionDetails || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.responsiblePerson || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.targetDate || "_____________"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {/* Checklist for Effects of the Change on Electrical Systems */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 border-b pb-1">Checklist for Effects of the Change on Electrical Systems</h4>
                    <table className="w-full border-collapse border-2 border-gray-800">
                      <thead>
                        <tr className="bg-blue-100">
                          <th className="border border-gray-600 p-3 text-center font-bold">Sl. No.</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Activity</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Applicable (Y/N)</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Action Details</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Responsible Person</th>
                          <th className="border border-gray-600 p-3 text-center font-bold">Target Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          "Is there change on Indication of, Trips/Alarms/Emergency Shut Down initiation?",
                          "Is there change in Fire and gas Detection/Protection systems?",
                          "Is there change on Interfaces with any other systems; process, UPS, HVAC, communications facilities, ground protection?",
                          "Is it impacting Electrical system conformation to applicable regulation- IEA etc.?",
                          "Is Identification (Label) of voltage required?",
                          "Is there impact on over load protection System adequate?",
                          "Is Updation in Area Classification Drawing required?",
                          "Is there any change to PLC Software (if yes submit precise details of equipment and system details below)?"
                        ].map((activity, idx) => {
                          const check = complexChecks[idx + 23] || {};
                          return (
                            <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                              <td className="border border-gray-600 p-3 text-center font-medium">{idx + 24}</td>
                              <td className="border border-gray-600 p-3 text-left">{activity}</td>
                              <td className="border border-gray-600 p-3 text-center">{check.applicable || ""}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.actionDetails || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.responsiblePerson || "___________________________"}</td>
                              <td className="border border-gray-600 p-3 text-left">{check.targetDate || "_____________"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {/* Effect on Environment */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2 border-b pb-1">Effect on Environment</h4>
                    <table className="w-full border-collapse border-2 border-gray-800">
                      <tbody>
                        <tr className="bg-white">
                          <td className="border border-gray-600 p-3 text-center font-medium">32</td>
                          <td className="border border-gray-600 p-3 text-left">If yes, need to attach detail sheet (Covers Spillage of Hazardous Material, release of inert/ toxic flammable gases)?</td>
                          <td className="border border-gray-600 p-3 text-center">{complexChecks["31"]?.applicable || ""}</td>
                          <td className="border border-gray-600 p-3 text-left">{complexChecks["31"]?.actionDetails || "___________________________"}</td>
                          <td className="border border-gray-600 p-3 text-left">{complexChecks["31"]?.responsiblePerson || "___________________________"}</td>
                          <td className="border border-gray-600 p-3 text-left">{complexChecks["31"]?.targetDate || "_____________"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {renderFixedSections()}
            </div>
          );
        case "Annexure 4":
          const complexChecksForIV = selectedSubmission.rawData?.annexure3ComplexData?.complexChecks || {};
          const sectionHeaders = [
            {
              title: "Checklist for Process Safety Information Updation",
              items: [
                "Is updation required for drawings? (P&IDs, Process Flow Diagrams, Equipment Layout, Plant layout etc.)?",
                "Is updation required for Process Design Basis, Equipment Design Basis, Instrument and Electrical Design basis etc.(Specify)?",
                "Is updation required for Procedures â€“ Safe Operating Procedures, Emergency Preparedness Procedure etc.?",
                "Is it impacting compliance with regulatory norms (Factory Rules, Mines Rules, PESO, EIA, State Pollution Control Board etc.)?",
                "Is it impacting support/ foundation of installation"
              ]
            },
            {
              title: "Checklist for Effects on Plant, Equipment's, Structure, Machine foundations, Pipelines, cable routings etc.",
              items: [
                "Is additional Warning Sign, Labelling on pipe line and Panels etc. required?",
                "Is there deviation from Design limits of affected plant, equipment, structure?",
                "Is there change in Maintenance philosophy (frequency/method/criticality)?",
                "Is Updation required for Energy Source Identification (ESI) documents?",
                "Is there impact on Shutdown scheduling /additional resources during shutdown?",
                "Is there impact on functionality/performance on other system/equipment's?",
                "Is there additional impact on Vibration / Fatigue in equipment's / pipelines / structures?",
                "Is the existing Inspection and Quality Assurance Plan for equipment's, spares, civil and structural etc.?",
                "Is there impact on Corrosion, erosion (weather effects)?",
                "Does the change introduce additional Fire / Explosion hazard, or effect on existing fire protection system?",
                "Is it impacting Compliance to Technical Standards, Engineering, Design Standards, Safety Standards, Industry applicable Codes and Standards ?",
                "Is Updation required in SAP?",
                "Is there impact on Relief / Flare system adequacy?"
              ]
            },
            {
              title: "Checklist for Effects of the Change on Personnel",
              items: [
                "Is it affecting response time for corrective actions, communication during emergencies?",
                "Is there any impact on Exposure to fumes/dust noise/trips and falls/weather/extreme temperatures/Vibration / Toxic Chemicals?",
                "Is there any impact on Physical/Mental workload?",
                "Is additional Training / Competency required?",
                "Is there any impact on Access for Maintenance or operation/emergency escape route?"
              ]
            },
            {
              title: "Checklist for Effects of the Change on Electrical Systems",
              items: [
                "Is there change on Indication of, Trips/Alarms/Emergency Shut Down initiation?",
                "Is there change in Fire and gas Detection/Protection systems?",
                "Is there change on Interfaces with any other systems; process, UPS, HVAC, communications facilities, ground protection?",
                "Is it impacting Electrical system conformation to applicable regulation- IEA etc.?",
                "Is Identification (Label) of voltage required?",
                "Is there impact on over load protection System adequate?",
                "Is Updation in Area Classification Drawing required?",
                "Is there any change to PLC Software (if yes submit precise details of equipment and system details below)?"
              ]
            },
            {
              title: "Effect on Environment",
              items: [
                "If yes, need to attach detail sheet (Covers Spillage of Hazardous Material, release of inert/ toxic flammable gases)?"
              ]
            }
          ];
          // Flatten all items into a single list with Sr. No starting from 1
          const allItems = [];
          let srNo = 1;
          sectionHeaders.forEach(section => {
            section.items.forEach(activity => {
              const check = complexChecksForIV[(srNo - 1).toString()] || {};
              allItems.push({
                srNo,
                sectionTitle: section.title,
                activity,
                applicable: check.applicable || "",
                actionDetails: check.actionDetails || "___________________________",
                responsiblePerson: check.responsiblePerson || "___________________________",
                targetDate: check.targetDate || "_____________"
              });
              srNo++;
            });
          });
          return (
            <div className="bg-white p-6 border rounded-lg shadow-sm">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  ANNEXURE â€“ IV
                </h3>
                <h4 className="text-lg font-semibold text-gray-800">
                  MOC TRACKING SHEET
                </h4>
              </div>
              {/* Basic Info Table */}
              <table className="w-full border-collapse border-2 border-gray-800 mb-6">
                <tbody>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                    <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle}</td>
                  </tr>
                </tbody>
              </table>
              {/* Main Tracking Table */}
              <table className="w-full border-collapse border-2 border-gray-800">
                <thead>
                  <tr className="bg-blue-100">
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Sr. No</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Description</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Plant</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Initiator</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Start Date</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Closing Date</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Category of Change (Tech. / Facility)</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Type of Change (Temporary / Permanent)</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Kind of Change (Capex / Revenue)</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" colSpan="3">PHA / Risk Assessment point compliance</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">PSSR</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">P & ID Updated</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Operating Procedure Updated</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Training Imparted</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">MOC Status (Open / closed)</th>
                    <th className="border border-gray-600 p-2 text-center font-bold" rowSpan="2">Remarks</th>
                  </tr>
                  <tr className="bg-blue-50">
                    <th className="border border-gray-600 p-1 text-center font-bold">Nos. of Observation Identified</th>
                    <th className="border border-gray-600 p-1 text-center font-bold">Nos. of Observation Closed</th>
                    <th className="border border-gray-600 p-1 text-center font-bold">% Compliance</th>
                  </tr>
                </thead>
                <tbody>
                  {allItems.map((item, idx) => {
                    // Add section header row if needed
                    if (idx === 0 || 
                        (idx > 0 && allItems[idx-1].sectionTitle !== item.sectionTitle)) {
                      return (
                        <React.Fragment key={`header-${idx}`}>
                          <tr className="bg-gray-100">
                            <td colSpan="16" className="border border-gray-600 p-2 font-bold text-left">
                              {item.sectionTitle}
                            </td>
                          </tr>
                          <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="border border-gray-600 p-2 text-center font-medium">{item.srNo}</td>
                            <td className="border border-gray-600 p-2 text-left">{item.activity}</td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2 text-center">{item.applicable}</td>
                            <td className="border border-gray-600 p-2 text-center">{item.applicable === "Y" ? "✔" : ""}</td>
                            <td className="border border-gray-600 p-2 text-center">{item.applicable === "Y" ? "✔" : ""}</td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                            <td className="border border-gray-600 p-2"></td>
                          </tr>
                        </React.Fragment>
                      );
                    }
                    return (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="border border-gray-600 p-2 text-center font-medium">{item.srNo}</td>
                        <td className="border border-gray-600 p-2 text-left">{item.activity}</td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2 text-center">{item.applicable}</td>
                        <td className="border border-gray-600 p-2 text-center">{item.applicable === "Y" ? "✔" : ""}</td>
                        <td className="border border-gray-600 p-2 text-center">{item.applicable === "Y" ? "✔" : ""}</td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                        <td className="border border-gray-600 p-2"></td>
                      </tr>
                    );
                  })}
                  {/* Add blank rows to reach 5 total lines (but ensure we don't go negative) */}
                  {Array.from({ length: Math.max(0, 5 - allItems.length) }, (_, i) => (
                    <tr key={`blank-${i}`} className="bg-white">
                      <td className="border border-gray-600 p-2 text-center font-medium">{allItems.length + i + 1}</td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                      <td className="border border-gray-600 p-2"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderFixedSections()}
            </div>
          );
        case "Annexure 5":
          return (
            <div className="bg-white p-6 border rounded-lg shadow-sm">
              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  ANNEXURE â€“ V
                </h3>
                <h4 className="text-lg font-semibold text-gray-800">
                  MOC PROCESS FLOW CHART
                </h4>
              </div>
              {/* Basic Info Table */}
              <table className="w-full border-collapse border-2 border-gray-800 mb-6">
                <tbody>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                    <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                    <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle}</td>
                  </tr>
                </tbody>
              </table>
              {/* Flow Chart Placeholder */}
              <div className="bg-gray-100 border-2 border-dashed border-gray-400 rounded-lg p-8 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-gray-700 mb-2">Process Flow Chart</h4>
                <p className="text-gray-500">Visual representation of the MOC process flow</p>
              </div>
              {/* Process Flow Description */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Process Flow Description:</h4>
                <p className="text-blue-700">
                  The MOC process involves identification, review, approval, implementation, and verification of changes
                  to ensure they don't introduce new hazards or compromise existing safety measures.
                </p>
              </div>
              {renderFixedSections()}
            </div>
          );
        default:
          return (
            <div className="bg-white p-6 border rounded-lg shadow-sm">
              <p className="text-gray-500 text-center">Please select an annexure to view its content.</p>
            </div>
          );
      }
    };
    // >>>>>>>>>>>>>>>>>> FIXED REFERENCE VIEW <<<<<<<<<<<<<<<<<<
    const renderReferenceView = () => {
      // Guard against null or undefined selectedSubmission
      if (!selectedSubmission) {
        return (
          <div className="p-8 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No submission selected</p>
          </div>
        );
      }
      let data = {};
      let tableData = [];
      const basicDetails = getAnnexureBasicDetails(previewAnnexure);
      switch (previewAnnexure) {
        case "Annexure 1":
          data = selectedSubmission.answers || selectedSubmission.rawData?.answers || {};
          tableData = questions.map((question, index) => ({
            srNo: index + 1,
            field: "Checkpoint",
            question: question,
            answer: data[index] || "N/A",
          }));
          break;
        case "Annexure 2":
          // For reference view, we can use the top-level formData for simplicity
          data = selectedSubmission.formData || selectedSubmission.rawData?.formData || {};
          tableData = Object.entries(data).map(([key, value], index) => ({
            srNo: index + 1,
            field: key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase()),
            question: key,
            answer: typeof value === "object" ? JSON.stringify(value) : String(value),
          }));
          break;
        case "Annexure 3":
          const isComplexRef = selectedSubmission.annexureType?.includes("Complex");
          data =
            selectedSubmission.rawData?.annexure3ComplexData?.complexChecks ||
            selectedSubmission.rawData?.annexure3Data?.complexChecks ||
            selectedSubmission.rawData?.complexChecks ||
            {};
          if (isComplexRef) {
            // Convert complexChecks object to array for display
            tableData = Object.entries(data).map(([key, value], index) => ({
              srNo: parseInt(key) + 1,
              field: "Activity",
              question: `Checkpoint ${parseInt(key) + 1}`,
              applicable: value?.applicable || "N/A",
              actionDetails: value?.actionDetails || "N/A",
              responsibility: value?.responsiblePerson || "N/A",
              targetDate: value?.targetDate || "N/A",
            }));
          } else {
            // Simple checks (if any)
            tableData = Object.entries(data).map(([key, value], index) => ({
              srNo: index + 1,
              field: "Activity",
              question: key,
              applicable: value?.applicable || "N/A",
              actionDetails: value?.actionDetails || "N/A",
              responsibility: value?.responsiblePerson || "N/A",
              targetDate: value?.targetDate || "N/A",
            }));
          }
          break;
        case "Annexure 4":
          // Use data from Annexure 3 Complex for Annexure 4 reference view
          data = selectedSubmission.rawData?.annexure3ComplexData?.complexChecks || {};
          tableData = Object.entries(data).map(([key, value], index) => ({
            srNo: parseInt(key) + 1,
            field: "Activity",
            question: `Checkpoint ${parseInt(key) + 1}`,
            applicable: value?.applicable || "N/A",
            actionDetails: value?.actionDetails || "N/A",
            responsibility: value?.responsiblePerson || "N/A",
            targetDate: value?.targetDate || "N/A",
          }));
          break;
        case "Annexure 5":
          data = selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure5 || {};
          tableData = Object.entries(data).map(([key, value], index) => ({
            srNo: index + 1,
            field: key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase()),
            question: key,
            answer: typeof value === "object" ? JSON.stringify(value) : String(value),
          }));
          break;
        default:
          tableData = [];
      }
      const displayStatus = basicDetails.status ? basicDetails.status.charAt(0).toUpperCase() + basicDetails.status.slice(1) : "N/A";
      return (
        <div className="space-y-6 mx-0">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border border-blue-200 rounded-lg">
            <h3 className="text-xl font-bold text-blue-900 mb-4 text-center">{basicDetails.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">Plant:</span>
                  <span className="text-blue-900">{basicDetails.plant || "N/A"}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">HOD Initiator:</span>
                  <span className="text-blue-900">{basicDetails.hodInitiator || "N/A"}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">Create Date:</span>
                  <span className="text-blue-900">{basicDetails.createDate || "N/A"}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">Area:</span>
                  <span className="text-blue-900">{basicDetails.area || "N/A"}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">Submitted By:</span>
                  <span className="text-blue-900">{basicDetails.submittedBy || "N/A"}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">Status:</span>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      basicDetails.status
                    )}`}
                  >
                    {getStatusIcon(basicDetails.status)}
                    <span className="ml-1 capitalize">{displayStatus}</span>
                  </span>
                </div>
                {selectedSubmission?.approvedBy && (
                  <div className="flex">
                    <span className="font-semibold text-blue-800 w-32">Approved By:</span>
                    <span className="text-blue-900">{selectedSubmission.approvedBy}</span>
                  </div>
                )}
                {selectedSubmission?.rejectedBy && (
                  <div className="flex">
                    <span className="font-semibold text-blue-800 w-32">Rejected By:</span>
                    <span className="text-blue-900">{selectedSubmission.rejectedBy}</span>
                  </div>
                )}
                {selectedSubmission?.rejectionReason && (
                  <div className="flex">
                    <span className="font-semibold text-blue-800 w-32">Rejection Reason:</span>
                    <span className="text-blue-900">{selectedSubmission.rejectionReason}</span>
                  </div>
                )}
              </div>
              <div className="md:col-span-2">
                <div className="flex">
                  <span className="font-semibold text-blue-800 w-32">Change Title:</span>
                  <span className="text-blue-900 flex-1">{basicDetails.changeTitle || "N/A"}</span>
                </div>
              </div>
              {basicDetails.mocNumber && (
                <div className="md:col-span-2">
                  <div className="flex">
                    <span className="font-semibold text-blue-800 w-32">MOC Number:</span>
                    <span className="text-blue-900">{basicDetails.mocNumber}</span>
                  </div>
                </div>
              )}
              {basicDetails.changeType && (
                <div className="md:col-span-2">
                  <div className="flex">
                    <span className="font-semibold text-blue-800 w-32">Change Type:</span>
                    <span className="text-blue-900">{basicDetails.changeType}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-blue-100 to-indigo-100 border-b">
              <h3 className="text-lg font-semibold text-blue-900">
                {previewAnnexure} â€” Reference Data
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                      Sr. No
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                      Field Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                      {previewAnnexure === "Annexure 1" ? "Checkpoint" : "Field Name"}
                    </th>
                    {previewAnnexure === "Annexure 3" || previewAnnexure === "Annexure 4" ? (
                      <>
                        <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                          Applicable
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                          Action Details
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                          Responsibility
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                          Target Date
                        </th>
                      </>
                    ) : (
                      <th className="px-4 py-3 text-left text-xs font-medium text-blue-800 uppercase tracking-wider">
                        Value/Answer
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tableData.length > 0 ? (
                    tableData.map((row, index) => (
                      <tr key={index} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{row.srNo}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{row.field}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{row.question}</td>
                        {previewAnnexure === "Annexure 3" || previewAnnexure === "Annexure 4" ? (
                          <>
                            <td className="px-4 py-3 text-sm text-gray-700">{row.applicable}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{row.actionDetails}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{row.responsibility}</td>
                            <td className="px-4 py-3 text-sm text-gray-700">{row.targetDate}</td>
                          </>
                        ) : (
                          <td className="px-4 py-3 text-sm text-gray-700 break-words max-w-xs">{row.answer}</td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                        No data available for this annexure
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    };
    // >>>>>>>>>>>>>>>>>> END OF FIXED REFERENCE VIEW <<<<<<<<<<<<<<<<<<
    return previewViewMode === "default" ? renderDefaultView() : renderReferenceView();
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div>
    );
  }
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Annexure Submissions</h1>
        <p className="text-gray-600">
          View and manage all annexure form submissions
          {(() => {
            const roleName = (user?.role?.name || "").toLowerCase();
            const deptName = (user?.department?.name || "").toLowerCase();
            const isOperationsUser = deptName === "operations" && roleName.includes("re-engineering & drawing");
            return isOperationsUser ? (
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Operations Review Access
              </span>
            ) : null;
          })()}
        </p>
      </div>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by plant, area, title, HOD, name, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterAnnexureType}
              onChange={(e) => setFilterAnnexureType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Annexures</option>
              <option value="Annexure 1">Annexure 1</option>
              <option value="Annexure 2">Annexure 2</option>
              <option value="Annexure 3 Complex">Annexure 3 Complex</option>
              <option value="Annexure 3 Simple">Annexure 3 Simple</option>
              <option value="Annexure 5">Annexure 5</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="created">Created</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="approved">Approved</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="merged">Merged</option>
            </select>
            <button
              onClick={fetchSubmissions}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
      {/* View Toggle Buttons */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">View Mode:</span>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === "list"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <List size={16} className="mr-2" />
                List View
              </button>
              <button
                onClick={() => setViewMode("card")}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === "card"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                <Layout size={16} className="mr-2" />
                Card View
              </button>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            {filteredSubmissions.length} submission{filteredSubmissions.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </div>
      {viewMode === "list" ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Change Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSubmissions.map((submission, index) => (
                  <motion.tr
                    key={submission.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{submission.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        {submission.submittedBy}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                        {submission.department}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        {submission.hodInitiator}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                        {submission.plant}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                        {submission.area}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                        <span className="truncate" title={submission.changeTitle}>
                          {submission.changeTitle}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          submission.status
                        )}`}
                      >
                        {getStatusIcon(submission.status)}
                        <span className="ml-1 capitalize">{submission.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                        <div>
                          <div>{submission.createDate}</div>
                          {submission.updatedAt && submission.updatedAt !== submission.createdAt && (
                            <div className="text-xs text-gray-500">
                              Updated: {new Date(submission.updatedAt).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          const roleName = (user?.role?.name || "").toLowerCase();
                          const deptName = (user?.department?.name || "").toLowerCase();
                          const canApprove = deptName === "operations" && roleName.includes("re-engineering & drawing");
                          if (canApprove) {
                            handleOpenPreview(submission);
                          } else {
                            handleViewSubmission(submission);
                          }
                        }}
                        className="text-blue-600 hover:text-blue-900 flex items-center"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredSubmissions.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
              <p className="text-gray-500">
                {searchTerm || filterStatus !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "No annexure submissions have been made yet"}
              </p>
            </div>
          )}
        </div>
      ) : (
        renderCardView()
      )}
      {filteredSubmissions.length === 0 && viewMode === "card" && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
            <p className="text-gray-500">
              {searchTerm || filterStatus !== "all"
                ? "Try adjusting your search or filter criteria"
                : "No annexure submissions have been made yet"}
            </p>
          </div>
        </div>
      )}
      <AnimatePresence>
        {selectedSubmission && (
          <motion.div
            className="fixed inset-0 z-50 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={handleCloseView}></div>
            <motion.div
              className="fixed right-0 top-0 h-full w-full max-w-6xl bg-white shadow-xl overflow-y-auto"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50 sticky top-0 z-10">
                  <div>
                    <h2 className="text-2xl font-bold text-blue-800">Submission Preview</h2>
                    <p className="text-blue-600 mt-1">
                      {selectedSubmission.annexureType} - {selectedSubmission.changeTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={fetchSubmissions}
                      className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100 transition-colors"
                      title="Refresh data"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    {previewAnnexure && (
                      <div className="bg-white rounded-lg p-1 flex items-center border shadow-sm">
                        <button
                          onClick={() => setPreviewViewMode("default")}
                          className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            previewViewMode === "default"
                              ? "bg-blue-600 text-white shadow-sm"
                              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                          }`}
                        >
                          <Layout size={16} className="mr-2" />
                          Document View
                        </button>
                        <button
                          onClick={() => setPreviewViewMode("reference")}
                          className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            previewViewMode === "reference"
                              ? "bg-blue-600 text-white shadow-sm"
                              : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                          }`}
                        >
                          <List size={16} className="mr-2" />
                          Reference Data
                        </button>
                      </div>
                    )}
                    <button
                      onClick={handleCloseView}
                      className="text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-100 transition-colors"
                    >
                      <X size={24} />
                    </button>
                  </div>
                </div>
                <div className="p-6 bg-gray-50 border-b">
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Select Annexure:</span>
                    <div className="flex gap-2 flex-wrap">
                      {[
                        "Annexure 1",
                        "Annexure 2",
                        "Annexure 3",
                        "Annexure 4",
                        "Annexure 5",
                      ].map((annexure) => {
                        const filled = isAnnexureFilled(selectedSubmission, annexure);
                        const isActive = previewAnnexure === annexure;
                        return (
                          <button
                            key={annexure}
                            onClick={() => {
                              if (filled) {
                                setPreviewAnnexure(annexure);
                              }
                            }}
                            disabled={!filled}
                            className={`
                              px-4 py-2 rounded-lg font-medium text-sm transition-all whitespace-nowrap
                              ${
                                filled
                                  ? isActive
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer"
                                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
                              }
                            `}
                            title={!filled ? `${annexure} has no data` : ""}
                          >
                            {annexure}
                            {filled && isActive && (
                              <span className="ml-2 inline-block w-2 h-2 bg-white rounded-full"></span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto bg-gray-50 p-0">
                  <div className="p-6">{renderAnnexureContent()}</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {showPreviewModal && previewSubmission && (
        <SubmissionPreview
          submission={previewSubmission}
          onClose={handleClosePreview}
          onApprovalUpdate={handleApprovalUpdate}
        />
      )}
    </div>
  );
};
export default AnnexureSubmissions;