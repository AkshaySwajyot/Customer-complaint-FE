import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, ClipboardCheck, Layers, AlertCircle, CheckCircle, Home, ArrowLeft } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { jsonDataApi } from "../../components/services/api.jsx";
import { Link, useNavigate } from "react-router-dom";
import AnnexureSubmissions from "./AnnexureSubmissions";
import AnnexurePreview from "../components/AnnexurePreview";
import Annexure1 from "../Forms/Annexure1";
import Annexure2 from "../Forms/Annexure2";
import Annexure3Complex from "../Forms/Annexure3Complex";
import Annexure3Simple from "../Forms/Annexure3Simple";
import Annexure5 from "../Forms/Annexure5";
import BackButton from "../components/BackButton";
import { useNotifications } from "../../components/NotificationManager";

const annexures = [
  { id: 1, title: "Initiate MOC", description: "Annexure I", icon: FileText, status: "completed" },
  { id: 2, title: "Process MOC", description: "Annexure II", icon: ClipboardCheck, status: "in-progress" },
  { id: 4, title: "Check Points for SIMPLE CHANGES", description: "Annexure III", icon: CheckCircle, status: "completed" },
  { id: 3, title: "Check Point for COMPLEX CHANGES", description: "Annexure IV", icon: Layers, status: "pending" },
  { id: 5, title: "Tracking Sheet", description: "Annexure V", icon: AlertCircle, status: "in-progress" },
  { id: 6, title: "Review & Submit", description: "Annexure VI", icon: ClipboardCheck, status: "pending" },
];

const annexureComponents = {
  1: Annexure1,
  2: Annexure2,
  3: Annexure3Complex,
  4: Annexure3Simple,
  5: Annexure5,
};

const annexureTypeMap = {
  1: "Annexure 1",
  2: "Annexure 2", 
  3: "Annexure 3 Complex",
  4: "Annexure 3 Simple",
  5: "Annexure 5",
  6: "Review & Submit"
};

const fetchSubmissions = async (annexureId) => {
  try {
    const response = await jsonDataApi.list();
    if (response.success) {
      const expectedType = annexureTypeMap[annexureId];
      const allItems = response.data
        .map(item => {
          try {
            const jsonContent = JSON.parse(item.jsonContent);
            const type = jsonContent.annexureType || "Unknown";
            const a1Basic = jsonContent.basicInfo || jsonContent.annexure1Data?.basicInfo || {};
            const a2Basic = jsonContent.formData || jsonContent.annexure2Data || {};
            const derived = {
              plant: a2Basic.plant || a1Basic.plant,
              area: a2Basic.area || a1Basic.area,
              changeTitle: a2Basic.changeTitle || a1Basic.changeTitle,
              hodInitiator: a1Basic.hodInitiator,
            };
            return {
              id: item.id,
              title: derived.changeTitle || `Submission ${item.id}`,
              status: jsonContent.status || "created",
              annexureType: type,
              createdAt: item.createdAt,
              plant: derived.plant || "N/A",
              area: derived.area || "N/A",
              hodInitiator: derived.hodInitiator || "N/A",
              submittedBy: jsonContent.submittedBy || jsonContent.submittedByName || jsonContent.fullName || `${jsonContent.firstName || ''} ${jsonContent.lastName || ''}`.trim() || "Unknown User",
              department: derived.hodInitiator || jsonContent.department || "N/A",
              role: jsonContent.submittedByRole || jsonContent.role || "N/A", // ✅ NEW: Extract role from form data
              rawData: jsonContent
            };
          } catch (error) {
            console.error("Error parsing JSON content:", error);
            return null;
          }
        })
        .filter(Boolean);
      let filteredSubmissions;
      if (annexureId === 1) {
        filteredSubmissions = allItems.filter(item => item.annexureType === "Annexure 1");
      } else if (annexureId === 2) {
        filteredSubmissions = allItems;
      } else if (annexureId === 6) {
        filteredSubmissions = allItems.filter(item => 
          item.annexureType === "Annexure 1 + 2 Merged" && item.status === "review_submit"
        );
      } else if (annexureId === 3) {
        // For Annexure 3 Complex: show ready for complex OR merged complex
        filteredSubmissions = allItems.filter(item => 
          item.annexureType === "Annexure 1 + 2 Merged" && 
          (item.status === "ready_for_annexure3_complex" || item.status === "merged_complex_complete")
        );
      } else if (annexureId === 4) {
        // For Annexure 3 Simple: show BOTH simple AND complex changes (including merged)
        filteredSubmissions = allItems.filter(item => 
          item.annexureType === "Annexure 1 + 2 Merged" && 
          (item.status === "ready_for_annexure3_simple" || 
           item.status === "ready_for_annexure3_complex" ||
           item.status === "merged_simple_complete" ||
           item.status === "merged_complex_complete")
        );
      } else {
        filteredSubmissions = allItems.filter(item => item.annexureType === expectedType);
      }
      if (annexureId === 2) {
        const approvedAnnexure1 = allItems
          .filter(item => item.annexureType === "Annexure 1" && item.status === "approved")
          .map(item => ({ ...item, isAnnexure1ForA2: true }));
        const annexure2Submissions = allItems
          .filter(item => item.annexureType === "Annexure 2" || (item.annexureType === "Annexure 1 + 2 Merged" && item.status !== "review_submit"))
          .map(item => ({ ...item, displayId: item.rawData?.parentAnnexure1Id || item.id, canCreateA2: false }));
        const parentA1WithA2 = new Set(
          annexure2Submissions
            .map(s => s.rawData?.parentAnnexure1Id)
            .filter(Boolean)
        );
        const mergedA1Ids = new Set(
          response.data
            .map(item => {
              try {
                const jsonContent = JSON.parse(item.jsonContent);
                if (jsonContent.annexureType === "Annexure 1" && jsonContent.annexure2Created) {
                  return item.id;
                }
                return null;
              } catch (error) {
                return null;
              }
            })
            .filter(Boolean)
        );
        const allMergedA1Ids = new Set([...parentA1WithA2, ...mergedA1Ids]);
        const remainingA1 = approvedAnnexure1
          .filter(a1 => !allMergedA1Ids.has(a1.id))
          .map(a1 => ({ ...a1, canCreateA2: true }));
        const markedA2Submissions = annexure2Submissions.map(s => ({ ...s, canCreateA2: false }));
        filteredSubmissions = [...remainingA1, ...markedA2Submissions];
      }
      return filteredSubmissions;
    }
    return [];
  } catch (error) {
    console.error("Error fetching submissions:", error);
    return [];
  }
};

const fetchSubmissionCounts = async () => {
  try {
    const response = await jsonDataApi.list();
    if (response.success) {
      const counts = {};
      Object.keys(annexureTypeMap).forEach(id => {
        counts[id] = 0;
      });
      response.data.forEach(item => {
        try {
          const jsonContent = JSON.parse(item.jsonContent);
          const annexureType = jsonContent.annexureType;
          const annexureId = Object.entries(annexureTypeMap).find(([_, type]) => type === annexureType)?.[0];
          if (annexureId) {
            counts[annexureId] = (counts[annexureId] || 0) + 1;
          }
          if (annexureType === "Annexure 1 + 2 Merged") {
            counts[2] = (counts[2] || 0) + 1;
          }
        } catch (error) {
          console.error("Error parsing JSON content for count:", error);
        }
      });
      return counts;
    }
    return {};
  } catch (error) {
    console.error("Error fetching submission counts:", error);
    return {};
  }
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const notifications = useNotifications();
  
  // 🚀 KEY FIX: Define exact mapping from backend enum names to frontend display names
  const roleMap = {
    HEAD_OPERATIONS: "Head Operations",
    HEAD_MECH_MAINTENANCE: "Mech. Maintenance",
    PLANT_HOD: "Plant HOD",
    INITIATOR: "Initiator",
    HOD: "HOD",
    ADMIN: "ADMIN",
    MASTER: "MASTER",
    SHIFT_ENGINEER: "Shift Engineer",
    QUALITY_HOD: "Quality HOD",
    QUALITY_MANAGER: "Quality Manager",
    RE_ENGINEERING_DRAWING: "Re-Engineering & Drawing", // Added if this is your actual enum name
  };

  // Extract the actual role name from backend (it's the enum name as string)
  const backendRoleName = user?.role?.name || "";
  const frontendRoleName = roleMap[backendRoleName] || backendRoleName; // Fallback to original if not mapped
  const deptName = (user?.department?.name || "").toLowerCase();

  const hasShownWelcome = React.useRef(false);

  // Show notification when MOC Dashboard loads (only once)
  React.useEffect(() => {
    if (!hasShownWelcome.current) {
      notifications.showSuccess("Welcome to MOC Dashboard!", "MOC Access");
      hasShownWelcome.current = true;
    }
  }, [notifications]);

  console.log("Dashboard - User info:", { 
    backendRoleName, 
    frontendRoleName, 
    deptName, 
    userRole: user?.role?.name, 
    userDept: user?.department?.name 
  });

  const isAlphaUser = deptName === "alpha" || user?.userType === "SUPER_ADMIN";
  const isInitiator = frontendRoleName === "Initiator";
  const isHOD = frontendRoleName === "HOD";
  const canAccessAnnexure1 = isAlphaUser;
  const canFillAnnexure1 = isAlphaUser && isInitiator;
  const canViewApproveAnnexure1 = isAlphaUser && isHOD;

  // 🚀 KEY FIX: Use exact role names for permissions
  const isOperationsUser = deptName === "operations" && frontendRoleName === "Re-Engineering & Drawing";
  const isOperationsDept = deptName === "operations" && (
    frontendRoleName === "Head Operations" || 
    frontendRoleName === "Mech. Maintenance" ||
    frontendRoleName === "Plant HOD"
  );

  const filteredAnnexures = useMemo(() => {
    const filtered = annexures.filter((a) => {
      if (isOperationsUser) {
        return a.id === 1;
      }
      if (isOperationsDept) {
        return a.id === 6;
      }
      return a.id === 1 ? canAccessAnnexure1 : true;
    });
    console.log("Filtered annexures:", { isOperationsUser, isOperationsDept, filtered });
    return filtered;
  }, [canAccessAnnexure1, deptName, frontendRoleName]); // Depend on frontendRoleName

  const [selectedAnnexure, setSelectedAnnexure] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [currentSubmission, setCurrentSubmission] = useState(null);
  const [previewSubmission, setPreviewSubmission] = useState(null);
  const [mergedData, setMergedData] = useState(null);
  const [showApprovalFooter, setShowApprovalFooter] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showAllSubmissions, setShowAllSubmissions] = useState(false);
  const [submissionCounts, setSubmissionCounts] = useState({});
  const [loadingCounts, setLoadingCounts] = useState(true);

  useEffect(() => {
    const loadSubmissionCounts = async () => {
      setLoadingCounts(true);
      const counts = await fetchSubmissionCounts();
      setSubmissionCounts(counts);
      setLoadingCounts(false);
    };
    loadSubmissionCounts();
  }, []);

  useEffect(() => {
    if (selectedAnnexure) {
      fetchSubmissions(selectedAnnexure.id).then(setSubmissions);
    }
  }, [selectedAnnexure]);

  const handleRefresh = () => {
    if (selectedAnnexure) {
      fetchSubmissions(selectedAnnexure.id).then(setSubmissions);
    }
    fetchSubmissionCounts().then(setSubmissionCounts);
  };

  const createTestMergedForm = async () => {
    const testData = {
      annexure1Data: {
        basicInfo: {
          plant: "Test Plant",
          area: "Test Area", 
          changeTitle: "Test Change Title",
          hodInitiator: "Test HOD"
        }
      },
      annexure2Data: {
        plant: "Test Plant",
        area: "Test Area",
        changeTitle: "Test Change Title",
        mocNumber: "TEST001",
        consequenceScore: 2,
        complexityScore: 2,
        familiarityScore: 1
      },
      annexureType: "Annexure 1 + 2 Merged",
      status: "review_submit",
      submittedAt: new Date().toISOString(),
      submittedBy: "Test User",
      submittedByRole: "Initiator", // ✅ Simulate role storage
      operationsApprovals: {
        headOperations: { status: "pending", approvedBy: null, approvedAt: null },
        mechMaintenance: { status: "pending", approvedBy: null, approvedAt: null }
      }
    };
    try {
      const response = await jsonDataApi.save(testData);
      if (response?.success) {
        alert("Test merged form created! Refresh to see it.");
        handleRefresh();
      }
    } catch (error) {
      console.error("Error creating test form:", error);
      alert("Error creating test form: " + error.message);
    }
  };

  // ✅ Sort by newest first, then apply filters
  const displayedSubmissions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return submissions
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // ✅ Newest first
      .filter((s) => {
        const statusOk = filterStatus === "all" || (s.status || "").toLowerCase() === filterStatus.toLowerCase();
        const matches =
          !term ||
          (s.plant || "").toLowerCase().includes(term) ||
          (s.area || "").toLowerCase().includes(term) ||
          (s.title || "").toLowerCase().includes(term) ||
          (s.hodInitiator || "").toLowerCase().includes(term) ||
          (s.submittedBy || "").toLowerCase().includes(term) ||
          (s.department || "").toLowerCase().includes(term) ||
          (s.role || "").toLowerCase().includes(term);
        return statusOk && matches;
      });
  }, [submissions, searchTerm, filterStatus]);

  const handleCreateNew = () => setCurrentSubmission({});
  const handleViewSubmission = (sub) => {
    setPreviewSubmission(sub);
  };
  const handleClosePreview = () => {
    setPreviewSubmission(null);
    setShowApprovalFooter(false);
  };

  // Handle scroll to show approval footer only when scrolled to bottom
  const handlePreviewScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10; // 10px threshold
    setShowApprovalFooter(isAtBottom);
  };

  const handleFormSubmit = (data) => {
    if (selectedAnnexure.id === 1 && !canFillAnnexure1) {
      alert("You don't have permission to fill this form. Only initiators can fill Annexure 1.");
      return;
    }
    const updated = { ...data, annexure: selectedAnnexure.title };
    setSubmissions((prev) =>
      data.id ? prev.map((s) => (s.id === data.id ? updated : s)) : [...prev, { ...updated, id: Date.now() }]
    );
    alert(`${selectedAnnexure.title} submitted successfully!`);
    setCurrentSubmission(null);
    setSubmissionCounts(prev => ({
      ...prev,
      [selectedAnnexure.id]: (prev[selectedAnnexure.id] || 0) + 1
    }));
  };

  const handleApprove = async (submission) => {
    try {
      const currentDate = new Date().toISOString();
      const approverName = user?.firstName || "HOD";
      const updatedRaw = {
        ...(submission.rawData || {}),
        status: "approved",
        approvedBy: approverName,
        approvedAt: currentDate,
      };
      const saveResp = await jsonDataApi.upsert(submission.id, JSON.stringify(updatedRaw));
      if (!saveResp?.success) throw new Error("Backend did not confirm approval save");
      setSubmissions((prev) =>
        prev.map((s) => (s.id === submission.id ? { ...s, status: "approved", rawData: updatedRaw } : s))
      );
      alert("Submission approved successfully!");
      setPreviewSubmission(null);
      const annexure2 = annexures.find(a => a.id === 2);
      if (annexure2) {
        setFilterStatus("all");
        setSearchTerm("");
        setSelectedAnnexure(annexure2);
        const a1Row = {
          id: submission.id,
          title: updatedRaw?.basicInfo?.changeTitle || `Annexure 1 - ${submission.id}`,
          status: "approved",
          annexureType: "Annexure 1",
          createdAt: submission.createdAt || new Date().toISOString(),
          plant: updatedRaw?.basicInfo?.plant || submission.plant || "N/A",
          area: updatedRaw?.basicInfo?.area || submission.area || "N/A",
          hodInitiator: updatedRaw?.basicInfo?.hodInitiator || submission.hodInitiator || "N/A",
          approvedBy: updatedRaw?.approvedBy || "",
          approvedAt: updatedRaw?.approvedAt || "",
          rawData: updatedRaw,
          isAnnexure1ForA2: true,
          canCreateA2: !(updatedRaw?.annexure2Created === true)
        };
        setSubmissions((prev) => {
          const without = prev.filter((s) => s.id !== a1Row.id);
          return [a1Row, ...without];
        });
        setTimeout(() => {
          fetchSubmissions(2).then(setSubmissions);
        }, 300);
      }
    } catch (error) {
      console.error("Error approving submission:", error);
      alert("Error approving submission. Please try again.");
    }
  };

  const handleReject = async (submission) => {
    const reason = prompt("Please provide a reason for rejection:");
    if (!reason) return;
    try {
      const currentDate = new Date().toISOString();
      const rejectorName = user?.firstName || "HOD";
      const updatedRaw = {
        ...(submission.rawData || {}),
        status: "rejected",
        rejectedBy: rejectorName,
        rejectedAt: currentDate,
        rejectionReason: reason,
      };
      const saveResp = await jsonDataApi.upsert(submission.id, JSON.stringify(updatedRaw));
      if (!saveResp?.success) throw new Error("Backend did not confirm rejection save");
      setSubmissions((prev) =>
        prev.map((s) => (s.id === submission.id ? { ...s, status: "rejected", rawData: updatedRaw } : s))
      );
      alert("Submission rejected successfully!");
      setPreviewSubmission(null);
    } catch (error) {
      console.error("Error rejecting submission:", error);
      alert("Error rejecting submission. Please try again.");
    }
  };

  const handleOperationsApprove = async (submission, approvalType) => {
    try {
      const currentDate = new Date().toISOString();
      const approverName = user?.fullName || user?.name || "Operations User";
      const approverDept = user?.department || "Operations";
      const updatedRaw = {
        ...(submission.rawData || {}),
        operationsApprovals: {
          ...(submission.rawData?.operationsApprovals || {}),
          [approvalType]: {
            status: "approved",
            approvedBy: approverName,
            approvedAt: currentDate,
            department: approverDept
          }
        }
      };
      const headOpsApproved = updatedRaw.operationsApprovals.headOperations?.status === "approved";
      const mechMainApproved = updatedRaw.operationsApprovals.mechMaintenance?.status === "approved";
      const plantHodApproved = updatedRaw.operationsApprovals.plantHod?.status === "approved";
      if (headOpsApproved && mechMainApproved && plantHodApproved) {
        const cn = Number(submission.rawData?.annexure2Data?.consequenceScore || 0);
        const cm = Number(submission.rawData?.annexure2Data?.complexityScore || 0);
        const f = Number(submission.rawData?.annexure2Data?.familiarityScore || 0);
        const totalRiskScore = cn + cm + f;
        const isComplex = totalRiskScore > 3;
        updatedRaw.status = isComplex ? "ready_for_annexure3_complex" : "ready_for_annexure3_simple";
        updatedRaw.operationsApprovedAt = currentDate;
        updatedRaw.operationsApprovedBy = `${approverName} (${approverDept})`;
        updatedRaw.changeCategory = isComplex ? "Complex" : "Simple";
        if (isComplex) {
          alert("✅ Both approvals completed! This is a COMPLEX change.\nIt now appears in BOTH:\n- Annexure 3 (Complex)\n- Annexure 3 (Simple)\nPlease proceed to the relevant dashboard to continue.");
        } else {
          alert("✅ Both approvals completed! This is a SIMPLE change.\nIt now appears in:\n- Annexure 3 (Simple)\nPlease proceed to Annexure 3 (Simple) to continue.");
        }
      }
      const saveResp = await jsonDataApi.upsert(submission.id, JSON.stringify(updatedRaw));
      if (!saveResp?.success) throw new Error("Backend did not confirm operations approval save");
      setSubmissions((prev) =>
        prev.map((s) => (s.id === submission.id ? { ...s, rawData: updatedRaw } : s))
      );
      if (!(headOpsApproved && mechMainApproved)) {
        alert(`${approvalType === 'headOperations' ? 'Head Operations' : approvalType === 'mechMaintenance' ? 'Mech. Maintenance' : 'Plant HOD'} approval recorded.`);
      }
      setPreviewSubmission(null);
      if (selectedAnnexure) {
        setTimeout(() => {
          fetchSubmissions(selectedAnnexure.id).then(setSubmissions);
        }, 500);
      }
    } catch (error) {
      console.error("Error recording operations approval:", error);
      alert("Error recording approval. Please try again.");
    }
  };

  const handleOperationsReject = async (submission, approvalType) => {
    const reason = prompt(`Please provide a reason for ${approvalType === 'headOperations' ? 'Head Operations' : approvalType === 'mechMaintenance' ? 'Mech. Maintenance' : 'Plant HOD'} rejection:`);
    if (!reason) return;
    try {
      const currentDate = new Date().toISOString();
      const rejectorName = user?.fullName || user?.name || "Operations User";
      const rejectorDept = user?.department || "Operations";
      const updatedRaw = {
        ...(submission.rawData || {}),
        status: "rejected",
        operationsApprovals: {
          ...(submission.rawData?.operationsApprovals || {}),
          [approvalType]: {
            status: "rejected",
            rejectedBy: rejectorName,
            rejectedAt: currentDate,
            department: rejectorDept,
            rejectionReason: reason
          }
        }
      };
      const saveResp = await jsonDataApi.upsert(submission.id, JSON.stringify(updatedRaw));
      if (!saveResp?.success) throw new Error("Backend did not confirm operations rejection save");
      setSubmissions((prev) =>
        prev.map((s) => (s.id === submission.id ? { ...s, status: "rejected", rawData: updatedRaw } : s))
      );
      alert("Operations rejection recorded successfully!");
      setPreviewSubmission(null);
    } catch (error) {
      console.error("Error recording operations rejection:", error);
      alert("Error recording rejection. Please try again.");
    }
  };

  const handleCreateAnnexure2 = (annexure1Data) => {
    if (!canFillAnnexure1) {
      alert("Only the Initiator can create Annexure 2 from an approved Annexure 1.");
      return;
    }
    const mergedFormData = {
      annexure1Data: {
        basicInfo: annexure1Data.rawData?.basicInfo || {},
        answers: annexure1Data.rawData?.answers || {},
        summary: annexure1Data.rawData?.summary || {}
      },
      annexure2Data: {
        plant: annexure1Data.rawData?.basicInfo?.plant || "",
        area: annexure1Data.rawData?.basicInfo?.area || "",
        changeTitle: annexure1Data.rawData?.basicInfo?.changeTitle || "",
        hodInitiator: annexure1Data.rawData?.basicInfo?.hodInitiator || "",
        mocNumber: String(annexure1Data.id || ""),
      },
      annexureType: "Annexure 1 + 2 Merged",
      status: "created",
      submittedAt: new Date().toISOString(),
      submittedBy: user?.firstName + " " + user?.lastName || "Unknown User",
      submittedByRole: user?.role?.name || "N/A", // ✅ Inject role on creation
      parentAnnexure1Id: annexure1Data.id,
      id: annexure1Data.id
    };
    setMergedData(mergedFormData);
    setCurrentSubmission(mergedFormData);
  };

  const handleMergedFormSubmit = async (annexure2FormData) => {
    try {
      const finalMergedData = {
        ...mergedData,
        annexure2Data: {
          ...mergedData.annexure2Data,
          ...annexure2FormData
        },
        annexureType: "Annexure 1 + 2 Merged",
        status: "review_submit",
        submittedAt: new Date().toISOString(),
        submittedBy: user?.fullName || user?.name || "Unknown User",
        submittedByRole: user?.role?.name || "N/A", // ✅ Ensure role persists
        annexure2Created: true,
        operationsApprovals: {
          headOperations: { status: "pending", approvedBy: null, approvedAt: null },
          mechMaintenance: { status: "pending", approvedBy: null, approvedAt: null },
          plantHod: { status: "pending", approvedBy: null, approvedAt: null }
        }
      };
      const updateResp = await jsonDataApi.upsert(
        finalMergedData.parentAnnexure1Id,
        JSON.stringify(finalMergedData)
      );
      if (updateResp?.success) {
        alert("Annexure 2 saved (merged with Annexure 1) using the same ID.");
        setSubmissions((prev) =>
          prev.map((sub) =>
            sub.id === finalMergedData.parentAnnexure1Id
              ? {
                  ...sub,
                  annexure2Created: true,
                  canCreateA2: false,
                  annexureType: "Annexure 1 + 2 Merged",
                  rawData: finalMergedData,
                  plant: finalMergedData.annexure2Data.plant || sub.plant,
                  area: finalMergedData.annexure2Data.area || sub.area,
                  title: finalMergedData.annexure2Data.changeTitle || sub.title,
                  role: finalMergedData.submittedByRole // ✅ Update role
                }
              : sub
          )
        );
        setCurrentSubmission(null);
        setMergedData(null);
        fetchSubmissionCounts().then(setSubmissionCounts);
        if (selectedAnnexure) {
          setTimeout(() => {
            fetchSubmissions(selectedAnnexure.id).then(setSubmissions);
          }, 600);
        }
      } else {
        alert("Failed to submit merged form. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting merged form:", error);
      alert("Error submitting merged form. Please try again.");
    }
  };

  // ✅ Handle Merged Annexure 3 Submit
  const handleMergedAnnexure3Submit = async (annexure3Data) => {
    try {
      setSubmissions((prev) =>
        prev.map((sub) =>
          sub.id === annexure3Data.id
            ? {
                ...sub,
                status: annexure3Data.status,
                rawData: annexure3Data
              }
            : sub
        )
      );
      alert("Annexure 3 merged successfully!");
      setCurrentSubmission(null);
      setMergedData(null);
      if (selectedAnnexure) {
        setTimeout(() => {
          fetchSubmissions(selectedAnnexure.id).then(setSubmissions);
        }, 600);
      }
    } catch (error) {
      console.error("Error submitting merged Annexure 3:", error);
      alert("Error submitting merged form. Please try again.");
    }
  };

  // ✅ Create Annexure 3 from merged form
  const handleCreateAnnexure3 = (mergedSubmission, isComplex) => {
    if (!canFillAnnexure1) {
      alert("Only the Alpha Initiator can create Annexure 3 from a merged form.");
      return;
    }
    const mergedFormData = {
      ...mergedSubmission.rawData,
      annexure3Data: {
        plant: mergedSubmission.rawData.annexure2Data?.plant || mergedSubmission.rawData.annexure1Data?.basicInfo?.plant || "",
        area: mergedSubmission.rawData.annexure2Data?.area || mergedSubmission.rawData.annexure1Data?.basicInfo?.area || "",
        changeTitle: mergedSubmission.rawData.annexure2Data?.changeTitle || mergedSubmission.rawData.annexure1Data?.basicInfo?.changeTitle || "",
      },
      id: mergedSubmission.id
    };
    setMergedData(mergedFormData);
    setCurrentSubmission(mergedFormData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="p-6">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                {(() => {
                  return isOperationsUser ? "Operations Review Dashboard" : "Annexure Dashboard";
                })()}
              </h1>
              <p className="text-gray-600 mt-2">
                {(() => {
                  return isOperationsUser ? "Review and approve annexure submissions" : "Manage and track your annexure submissions";
                })()}
              </p>
              <div className="mt-3 flex items-center gap-4">
                <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  Role: {user?.role?.name || "Unknown"}
                </div>
                <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  Department: {user?.department?.name || "Unknown"}
                </div>
                {selectedAnnexure?.id === 1 && (
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    canFillAnnexure1 
                      ? "bg-green-100 text-green-800" 
                      : canViewApproveAnnexure1 
                        ? "bg-yellow-100 text-yellow-800" 
                        : "bg-red-100 text-red-800"
                  }`}>
                    {canFillAnnexure1 ? "Can Fill Forms" : canViewApproveAnnexure1 ? "Can Approve/Reject" : "View Only"}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <BackButton />
              <button
                onClick={() => setShowAllSubmissions((v) => !v)}
                className="group bg-gradient-to-r from-blue-300 to-purple-300 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                <FileText className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                <span className="font-medium">{showAllSubmissions ? "Hide All Submissions" : "Show All Submissions"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* All Submissions Inline */}
        {showAllSubmissions && (
          <div className="mt-6">
            <AnnexureSubmissions />
          </div>
        )}

        {/* Annexure Cards */}
        {!showAllSubmissions && !selectedAnnexure && (
          <>
            {/* Operations User Message */}
            {(() => {
              return isOperationsUser ? (
                <div className="mb-8 p-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-3xl shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-blue-800 mb-2">Operations Review Access</h3>
                      <p className="text-blue-700 leading-relaxed mb-6 max-w-3xl">
                        As an Operations + Re-Engineering & Drawing user, you can review and approve all submitted annexures.
                        Use the "Show All Submissions" button above to access the comprehensive review interface.
                      </p>
                      <button
                        onClick={() => setShowAllSubmissions(true)}
                        className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                      >
                        <FileText className="w-5 h-5" />
                        Go to Annexure Submissions
                      </button>
                    </div>
                  </div>
                </div>
              ) : null;
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredAnnexures.map((ann, index) => {
                const Icon = ann.icon;
                const statusColors = {
                  completed: "from-green-500 to-emerald-600",
                  "in-progress": "from-yellow-500 to-orange-600",
                  pending: "from-gray-500 to-slate-600"
                };
                const statusLabels = {
                  completed: "Completed",
                  "in-progress": "In Progress",
                  pending: "Pending"
                };
                const submissionCount = submissionCounts[ann.id] || 0;
                return (
                  <motion.div
                    key={ann.id}
                    whileHover={{ y: -12, scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.5, ease: "easeOut" }}
                    className="group relative bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer overflow-hidden border border-gray-100 hover:border-gray-200"
                    onClick={() => {
                      setSelectedAnnexure(ann);
                      notifications.showInfo(`Opening ${ann.title}`, "MOC Access");
                    }}
                  >
                    <div className="absolute top-6 right-6 z-10">
                      <div className="relative">
                        <div className={`w-4 h-4 rounded-full ${
                          ann.status === "completed" ? "bg-green-300" :
                          ann.status === "in-progress" ? "bg-yellow-300" : "bg-gray-300"
                        } shadow-lg ring-4 ring-white`} />
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full animate-ping opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      </div>
                    </div>
                    <div className={`absolute inset-0 bg-gradient-100 ${statusColors[ann.status]} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                    <div className="relative p-8 flex flex-col items-center text-center space-y-6">
                      <div className={`p-5 rounded-3xl bg-gray-300 ${statusColors[ann.status]} shadow-lg group-hover:scale-110 transition-transform duration-300 transform`}>
                        <Icon className="w-10 h-10 text-white drop-shadow-md" />
                      </div>
                      <div className="space-y-3">
                        <h2 className="text-3xl  text-gray-800 group-hover:text-blue-600 transition-colors duration-300 leading-tight">
                          {ann.title}
                        </h2>
                        <p className="text-lg font-semibold text-blue-600">
                          {ann.description}
                        </p>
                        <p className={`inline-block text-xs font-medium px-3 py-1 rounded-full bg-gray-100 text-gray-700`}>
                          {statusLabels[ann.status]}
                        </p>
                      </div>
                     <div className="inline-flex items-center justify-center px-6 py-3 ml-10 
  bg-gradient-to-r from-blue-300 to-purple-300 
  hover:from-blue-700 hover:to-indigo-700 
  hover:scale-105 hover:shadow-lg hover:brightness-110
  transition-all duration-300 ease-in-out 
  text-white rounded-full font-semibold text-sm shadow-md cursor-pointer"
>
  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
  {loadingCounts ? 'Loading...' : `${submissionCount} Submissions`}
</div>

                      <div className="flex items-center text-blue-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                        <span className="mr-2">Click to view</span>
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </div>
                    </div>
                    <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-blue-300 transition-colors duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-500 transform -skew-x-12 translate-x-full group-hover:translate-x-[-10%]"></div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}

        {/* Submissions List for selected annexure */}
        {!showAllSubmissions && selectedAnnexure && !currentSubmission && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl shadow-lg">
                    <FileText className="w-6 h-6 " />
                  </div>
                  <div>
                    <h2 className="text-2xl  ">{selectedAnnexure.title} Submissions</h2>
                    <p className="text-black-300 mt-1">
                      Showing {displayedSubmissions.length} submission{displayedSubmissions.length !== 1 ? 's' : ''} for {annexureTypeMap[selectedAnnexure.id]}
                    </p>
                  </div>
                </div>
                {selectedAnnexure.id === 1 ? (
                  canFillAnnexure1 ? (
                    <button
                      className="group bg-gradient-to-r from-blue-300 to-purple-300 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                      onClick={handleCreateNew}
                    >
                      <svg className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      <span className="font-medium">Create New</span>
                    </button>
                  ) : (
                    <div className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      {/* <span className="font-medium">Only Initiators can create</span> */}
                    </div>
                  )
                ) : null}
                {selectedAnnexure.id === 6 && deptName === "operations" && (
                  <button
                    className="group bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                    onClick={createTestMergedForm}
                  >
                    <svg className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="font-medium">Create Test Form</span>
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      placeholder="Search by plant, area, title, name, department, or role..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all duration-300"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all duration-300 min-w-[140px]">
                    <option value="all">All Status</option>
                    <option value="created">Created</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button onClick={handleRefresh} className="group px-6 py-3 bg-gradient-to-r from-blue-300 to-purple-300 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                    <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="font-medium">Refresh</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ✅ ✅ ✅ UPDATED TABLE WITH CORRECT COLUMNS: ID, Name, Department, Role, Plant, Area, Change Title, Status, Created Date, Actions */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '5%' }}>ID</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '15%' }}>Name</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '12%' }}>Department</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '12%' }}>Role</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '10%' }}>Plant</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '10%' }}>Area</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '18%' }}>Change Title</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '10%' }}>Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider" style={{ width: '12%' }}>Created Date</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{ width: '6%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {displayedSubmissions.map((submission, index) => (
                      <motion.tr
                        key={submission.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300 group"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            {submission.id}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 bg-blue-100 px-3 py-1 rounded-full inline-block">
                            {submission.submittedBy || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 bg-green-100 px-3 py-1 rounded-full inline-block">
                            {submission.department || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 bg-purple-100 px-3 py-1 rounded-full inline-block">
                            {submission.role || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 bg-gray-100 px-3 py-1 rounded-full inline-block">
                            {submission.plant || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 bg-gray-100 px-3 py-1 rounded-full inline-block">
                            {submission.area || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                          <div className="truncate font-medium group-hover:text-blue-600 transition-colors duration-300" title={submission.title}>
                            {submission.title || "No Title"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                            submission.status === "created"
                              ? "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200"
                              : submission.status === "pending"
                              ? "bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border border-yellow-200"
                              : submission.status === "approved"
                              ? "bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200"
                              : submission.status === "review_submit"
                              ? "bg-gradient-to-r from-purple-100 to-purple-100 text-purple-800 border border-purple-200"
                              : submission.status === "ready_for_annexure3_complex"
                              ? "bg-gradient-to-r from-indigo-100 to-indigo-100 text-indigo-800 border border-indigo-200"
                              : submission.status === "ready_for_annexure3_simple"
                              ? "bg-gradient-to-r from-cyan-100 to-cyan-100 text-cyan-800 border border-cyan-200"
                              : submission.status === "merged_simple_complete"
                              ? "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200"
                              : submission.status === "merged_complex_complete"
                              ? "bg-gradient-to-r from-purple-100 to-indigo-100 text-indigo-800 border border-indigo-200"
                              : "bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border border-red-200"
                          }`}>
                            <div className={`w-2 h-2 rounded-full mr-2 ${
                              submission.status === "created" ? "bg-green-500" :
                              submission.status === "pending" ? "bg-yellow-500" :
                              submission.status === "approved" ? "bg-blue-500" :
                              submission.status === "review_submit" ? "bg-purple-500" :
                              submission.status === "ready_for_annexure3_complex" ? "bg-indigo-500" :
                              submission.status === "ready_for_annexure3_simple" ? "bg-cyan-500" :
                              submission.status === "merged_simple_complete" ? "bg-green-500" :
                              submission.status === "merged_complex_complete" ? "bg-indigo-500" :
                              "bg-red-500"
                            }`} />
                            {submission.status === "review_submit" ? "Review & Submit" :
                             submission.status === "ready_for_annexure3_complex" ? "Ready for Annexure 3 Complex" :
                             submission.status === "ready_for_annexure3_simple" ? "Ready for Annexure 3 Simple" :
                             submission.status === "merged_simple_complete" ? "Merged (Simple)" :
                             submission.status === "merged_complex_complete" ? "Merged (Complex)" :
                             submission.status}
                          </span>
                          {selectedAnnexure?.id === 2 && submission.annexureType === "Annexure 1" && submission.approvedBy && (
                            <div className="text-xs text-gray-500 mt-1">
                              Approved by {submission.approvedBy}
                              {submission.approvedAt && ` on ${new Date(submission.approvedAt).toLocaleDateString()}`}
                            </div>
                          )}
                          {selectedAnnexure?.id === 6 && submission.status === "review_submit" && submission.rawData?.operationsApprovals && (
                            <div className="text-xs text-gray-500 mt-1">
                              <div>Head Operations: {submission.rawData.operationsApprovals.headOperations?.status || "pending"}</div>
                              <div>Mech. Maintenance: {submission.rawData.operationsApprovals.mechMaintenance?.status || "pending"}</div>
                              <div>Plant HOD: {submission.rawData.operationsApprovals.plantHod?.status || "pending"}</div>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-600 bg-gray-50 px-3 py-1 rounded-lg">
                            {new Date(submission.createdAt).toLocaleDateString()} {new Date(submission.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewSubmission(submission)}
                              className="group bg-gradient-to-r from-blue-200 to-purple-200 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                              <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              <span className="text-sm font-medium">Preview</span>
                            </button>
                            {selectedAnnexure?.id === 2 && canFillAnnexure1 && submission.isAnnexure1ForA2 && submission.canCreateA2 && (
                              <button
                                onClick={() => handleCreateAnnexure2(submission)}
                                className="group bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                <span className="text-sm font-medium">Start A2</span>
                              </button>
                            )}
                            {selectedAnnexure?.id === 3 && canFillAnnexure1 && submission.annexureType === "Annexure 1 + 2 Merged" && 
                             (submission.status === "ready_for_annexure3_complex") && (
                              <button
                                onClick={() => handleCreateAnnexure3(submission, true)}
                                className="group bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                <span className="text-sm font-medium">Create A3 Complex</span>
                              </button>
                            )}
                            {selectedAnnexure?.id === 4 && canFillAnnexure1 && submission.annexureType === "Annexure 1 + 2 Merged" && 
                             (submission.status === "ready_for_annexure3_simple" || submission.status === "ready_for_annexure3_complex") && (
                              <button
                                onClick={() => handleCreateAnnexure3(submission, submission.status === "ready_for_annexure3_complex")}
                                className="group bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                <span className="text-sm font-medium">Create A3 Simple</span>
                              </button>
                            )}
                            {(submission.annexure2Created || (submission.annexureType === "Annexure 1 + 2 Merged")) && (
                              <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-lg text-xs font-medium flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                {submission.annexureType === "Annexure 1 + 2 Merged" ? "Merged" : "A2 Created"}
                              </div>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {displayedSubmissions.length === 0 && (
                <div className="text-center py-16">
                  <div className="relative">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                      <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">No submissions found</h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    {selectedAnnexure.id === 6 && deptName === "operations" 
                      ? "No merged forms are currently awaiting Operations review. Forms will appear here after Annexure 1+2 merge is completed."
                      : `No ${annexureTypeMap[selectedAnnexure.id]} submissions have been made yet. Create your first submission to get started.`
                    }
                  </p>
                  {!(selectedAnnexure.id === 6 && deptName === "operations") && (
                   null
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Form View */}
        {!showAllSubmissions && currentSubmission && selectedAnnexure && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    className="group bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    onClick={() => {
                      setCurrentSubmission(null);
                      setMergedData(null);
                    }}
                  >
                    <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    <span className="font-medium">Back to Submissions</span>
                  </button>
                  {mergedData && selectedAnnexure.id === 2 && (
                    <div className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 px-4 py-2 rounded-lg font-medium">
                      Creating Annexure 2 from Approved Annexure 1
                    </div>
                  )}
                  {mergedData && (selectedAnnexure.id === 3 || selectedAnnexure.id === 4) && (
                    <div className="bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 px-4 py-2 rounded-lg font-medium">
                      Merging with Annexure 1+2 (ID: {mergedData.id})
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              {mergedData && selectedAnnexure.id === 2 ? (
                React.createElement(
                  annexureComponents[2],
                  { 
                    annexureId: currentSubmission.id, 
                    formData: currentSubmission.annexure2Data, 
                    mergedData: currentSubmission,
                    onSubmit: handleMergedFormSubmit 
                  },
                  null
                )
              ) : mergedData && (selectedAnnexure.id === 3 || selectedAnnexure.id === 4) ? (
                React.createElement(
                  annexureComponents[selectedAnnexure.id],
                  { 
                    annexureId: currentSubmission.id, 
                    formData: currentSubmission.annexure3Data, 
                    mergedData: currentSubmission,
                    onSubmit: handleMergedAnnexure3Submit 
                  },
                  null
                )
              ) : (
                React.createElement(
                  annexureComponents[selectedAnnexure.id],
                  { annexureId: currentSubmission.id, formData: currentSubmission, onSubmit: handleFormSubmit },
                  null
                )
              )}
            </div>
          </motion.div>
        )}

        {/* Preview Modal */}
        <AnimatePresence>
          {previewSubmission && (
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
className="absolute inset-y-0 right-0 z-50 w-full max-w-4xl bg-white shadow-2xl overflow-y-auto"            >
              <div className="flex flex-col h-full">
                {/* Drawer Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-white bg-opacity-20 rounded-xl">
                        <FileText className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">Submission Preview</h2>
                        <p className="text-blue-100 mt-1">{previewSubmission.annexureType}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleClosePreview}
                      className="p-2 bg-white bg-opacity-20 rounded-xl hover:bg-opacity-30 transition-all duration-300 transform hover:scale-110"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Drawer Content */}
                <div 
                  className="flex-1 p-8 overflow-y-auto"
                  onScroll={handlePreviewScroll}
                >
                  <AnnexurePreview submission={previewSubmission} />
                  
                  {/* Add some bottom padding to ensure content can be fully scrolled */}
                  <div className="h-20"></div>
                </div>

                {/* Drawer Footer - Only show when scrolled to bottom */}
                {showApprovalFooter && (
                  <div className="p-6 border-t border-gray-200 bg-gray-50">
                  <div className="flex justify-between">
                    <div className="flex gap-3">
                      {selectedAnnexure?.id === 1 && canViewApproveAnnexure1 && previewSubmission.status === "created" && (
                        <>
                          <button
                            onClick={() => handleApprove(previewSubmission)}
                            className="group bg-gradient-to-r from-green-600 to-emerald-700 text-white px-6 py-3 rounded-xl hover:from-green-700 hover:to-emerald-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                          >
                            <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="font-semibold">Approve</span>
                          </button>
                          <button
                            onClick={() => handleReject(previewSubmission)}
                            className="group bg-gradient-to-r from-red-600 to-pink-700 text-white px-6 py-3 rounded-xl hover:from-red-700 hover:to-pink-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                          >
                            <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span className="font-semibold">Reject</span>
                          </button>
                        </>
                      )}

                      {/* Operations approval buttons for Review & Submit */}
                      {selectedAnnexure?.id === 6 && previewSubmission.status === "review_submit" && (
                        <>
                          {/* Head Operations Approval */}
                          {frontendRoleName === "Head Operations" && 
                           previewSubmission.rawData?.operationsApprovals?.headOperations?.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleOperationsApprove(previewSubmission, "headOperations")}
                                className="group bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="font-semibold">Approve (Head Operations)</span>
                              </button>
                              <button
                                onClick={() => handleOperationsReject(previewSubmission, "headOperations")}
                                className="group bg-gradient-to-r from-red-600 to-pink-700 text-white px-6 py-3 rounded-xl hover:from-red-700 hover:to-pink-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                <span className="font-semibold">Reject (Head Operations)</span>
                              </button>
                            </>
                          )}

                          {/* Mech. Maintenance Approval */}
                          {frontendRoleName === "Mech. Maintenance" && 
                           previewSubmission.rawData?.operationsApprovals?.mechMaintenance?.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleOperationsApprove(previewSubmission, "mechMaintenance")}
                                className="group bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="font-semibold">Approve (Mech. Maintenance)</span>
                              </button>
                              <button
                                onClick={() => handleOperationsReject(previewSubmission, "mechMaintenance")}
                                className="group bg-gradient-to-r from-red-600 to-pink-700 text-white px-6 py-3 rounded-xl hover:from-red-700 hover:to-pink-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                <span className="font-semibold">Reject (Mech. Maintenance)</span>
                              </button>
                            </>
                          )}

                          {/* Plant HOD Approval */}
                          {frontendRoleName === "Plant HOD" && 
                           previewSubmission.rawData?.operationsApprovals?.plantHod?.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleOperationsApprove(previewSubmission, "plantHod")}
                                className="group bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="font-semibold">Approve (Plant HOD)</span>
                              </button>
                              <button
                                onClick={() => handleOperationsReject(previewSubmission, "plantHod")}
                                className="group bg-gradient-to-r from-red-600 to-pink-700 text-white px-6 py-3 rounded-xl hover:from-red-700 hover:to-pink-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                              >
                                <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                <span className="font-semibold">Reject (Plant HOD)</span>
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                    <button
                      onClick={handleClosePreview}
                      className="group bg-gradient-to-r from-gray-600 to-gray-700 text-white px-8 py-3 rounded-xl hover:from-gray-700 hover:to-gray-800 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      <span className="font-semibold">Close Preview</span>
                    </button>
                  </div>
                </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}