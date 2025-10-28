import useMOCStore from "../api/mocStore";

export default function ApprovalPanel({ onDecision, onOperationsApprove, onOperationsReject, submission, user }) {
  const isOperationsUser = user?.department === "operations" && 
    (user?.role?.includes("head operations") || user?.role?.includes("mech. maintenance") || user?.role?.includes("plant hod"));
  
  const isReviewSubmit = submission?.status === "review_submit";
  const operationsApprovals = submission?.rawData?.operationsApprovals || {};
  
  // Determine which approval type this user can perform
  const canApproveHeadOps = user?.role?.includes("head operations");
  const canApproveMechMain = user?.role?.includes("mech. maintenance");
  const canApprovePlantHod = user?.role?.includes("plant hod");
  
  const headOpsStatus = operationsApprovals.headOperations?.status || "pending";
  const mechMainStatus = operationsApprovals.mechMaintenance?.status || "pending";
  const plantHodStatus = operationsApprovals.plantHod?.status || "pending";

  if (isOperationsUser && isReviewSubmit) {
    return (
      <div className="my-4">
        <div className="mb-4 p-3 bg-gray-50 rounded">
          <h4 className="font-semibold mb-2">Operations Approvals Status:</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium">Head Operations:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                headOpsStatus === "approved" ? "bg-green-100 text-green-800" :
                headOpsStatus === "rejected" ? "bg-red-100 text-red-800" :
                "bg-yellow-100 text-yellow-800"
              }`}>
                {headOpsStatus}
              </span>
              {headOpsStatus !== "pending" && (
                <div className="text-xs text-gray-600 mt-1">
                  {operationsApprovals.headOperations?.approvedBy || operationsApprovals.headOperations?.rejectedBy}
                </div>
              )}
            </div>
            <div>
              <span className="font-medium">Mech. Maintenance:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                mechMainStatus === "approved" ? "bg-green-100 text-green-800" :
                mechMainStatus === "rejected" ? "bg-red-100 text-red-800" :
                "bg-yellow-100 text-yellow-800"
              }`}>
                {mechMainStatus}
              </span>
              {mechMainStatus !== "pending" && (
                <div className="text-xs text-gray-600 mt-1">
                  {operationsApprovals.mechMaintenance?.approvedBy || operationsApprovals.mechMaintenance?.rejectedBy}
                </div>
              )}
            </div>
            <div>
              <span className="font-medium">Plant HOD:</span>
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                plantHodStatus === "approved" ? "bg-green-100 text-green-800" :
                plantHodStatus === "rejected" ? "bg-red-100 text-red-800" :
                "bg-yellow-100 text-yellow-800"
              }`}>
                {plantHodStatus}
              </span>
              {plantHodStatus !== "pending" && (
                <div className="text-xs text-gray-600 mt-1">
                  {operationsApprovals.plantHod?.approvedBy || operationsApprovals.plantHod?.rejectedBy}
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          {canApproveHeadOps && headOpsStatus === "pending" && (
            <>
              <button className="px-4 py-2 bg-green-600 text-white rounded"
                onClick={() => onOperationsApprove(submission, "headOperations")}>
                Approve (Head Operations)
              </button>
              <button className="px-4 py-2 bg-red-600 text-white rounded"
                onClick={() => onOperationsReject(submission, "headOperations")}>
                Reject (Head Operations)
              </button>
            </>
          )}
          {canApproveMechMain && mechMainStatus === "pending" && (
            <>
              <button className="px-4 py-2 bg-green-600 text-white rounded"
                onClick={() => onOperationsApprove(submission, "mechMaintenance")}>
                Approve (Mech. Maintenance)
              </button>
              <button className="px-4 py-2 bg-red-600 text-white rounded"
                onClick={() => onOperationsReject(submission, "mechMaintenance")}>
                Reject (Mech. Maintenance)
              </button>
            </>
          )}
          {canApprovePlantHod && plantHodStatus === "pending" && (
            <>
              <button className="px-4 py-2 bg-green-600 text-white rounded"
                onClick={() => onOperationsApprove(submission, "plantHod")}>
                Approve (Plant HOD)
              </button>
              <button className="px-4 py-2 bg-red-600 text-white rounded"
                onClick={() => onOperationsReject(submission, "plantHod")}>
                Reject (Plant HOD)
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Default approval panel for HOD approvals
  return (
    <div className="flex gap-3 my-4">
      <button className="px-4 py-2 bg-green-600 text-white rounded"
        onClick={() => onDecision("Approved")}>Approve</button>
      <button className="px-4 py-2 bg-red-600 text-white rounded"
        onClick={() => onDecision("Rejected")}>Reject</button>
      <button className="px-4 py-2 bg-yellow-500 text-white rounded"
        onClick={() => onDecision("Returned")}>Return</button>
    </div>
  );
}
