// src/pages/MOCApproval.jsx
import React, { useState, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Clock,
  User,
  FileText,
  RefreshCw,
} from "lucide-react";
import ApprovalPanel from "../components/ApprovalPanel";
import BackButton from "../components/BackButton";
import { useAuth } from "../auth/AuthContext"; // Optional: for role context
import { useNotifications } from "../../components/NotificationManager";

export default function MOCApproval() {
  const { user } = useAuth(); // Optional: to personalize header
  const notifications = useNotifications();
  const [isProcessing, setIsProcessing] = useState(false);
  const [decisionMade, setDecisionMade] = useState(null); // 'approved', 'rejected', null
  const [showSuccess, setShowSuccess] = useState(false);
  const hasShownNotification = React.useRef(false);

  // Show notification when MOC Approval page loads (only once)
  React.useEffect(() => {
    if (!hasShownNotification.current) {
      notifications.showInfo("MOC Approval page opened", "MOC Access");
      hasShownNotification.current = true;
    }
  }, [notifications]);

  const handleDecision = async (decision) => {
    setIsProcessing(true);
    console.log("Decision:", decision);

    try {
      // TODO: Replace with actual API call: await approveMOC(decision);
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API delay

      setDecisionMade(decision);
      setShowSuccess(true);

      // Show notification based on decision
      if (decision === 'approved') {
        notifications.showApprovalSuccess('MOC Request');
      } else if (decision === 'rejected') {
        notifications.showRejectionSuccess('MOC Request');
      }

      // Reset after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
        setDecisionMade(null);
        setIsProcessing(false);
      }, 3000);
    } catch (error) {
      notifications.showError('Failed to process decision. Please try again.', 'Approval Error');
      console.error("Approval error:", error);
      setIsProcessing(false);
    }
  };

  // If success state is active, show success screen
  if (showSuccess && decisionMade) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-8 md:p-12 text-center border border-gray-200"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              {decisionMade === "approved" ? "✅ Approved Successfully" : "❌ Rejected Successfully"}
            </h2>
            <p className="text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Your decision has been recorded and the initiator has been notified.
              <br />
              <strong className="text-gray-800">Reference: MOC-{Date.now().toString().slice(-6)}</strong>
            </p>
            <div className="bg-gray-50 rounded-xl p-5 mb-8">
              <h3 className="font-medium text-gray-800 mb-3 flex items-center justify-center gap-2">
                <Info className="w-4 h-4 text-gray-500" />
                What happens next?
              </h3>
              <ul className="text-sm text-gray-700 space-y-2 max-w-md mx-auto">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></span>
                  The initiator will be notified via email.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></span>
                  This MOC will no longer appear in your pending approvals.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2"></span>
                  You can view history in “Approved/Rejected Submissions”.
                </li>
              </ul>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.location.reload()} // or navigate to dashboard
              className="px-8 py-4 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-200"
            >
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                View Pending Approvals
              </div>
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <BackButton 
            to="/moc" 
            label="Back to MOC Dashboard" 
            variant="primary"
          />
        </div>

        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="w-6 h-6 text-blue-600" />
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-800">MOC Approval Panel</h1>
                </div>
                <p className="text-gray-600 max-w-3xl">
                  Review the Management of Change request carefully. Your approval is required to proceed to the next stage.
                </p>
                {user && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-3 py-1.5 rounded-full">
                      <User className="w-3.5 h-3.5" />
                      {user?.fullName || user?.name || "Unknown User"}
                    </span>
                    <span className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 text-sm font-medium px-3 py-1.5 rounded-full">
                      <FileText className="w-3.5 h-3.5" />
                      Role: {user.role?.name || "Approver"}
                    </span>
                    <span className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 text-sm font-medium px-3 py-1.5 rounded-full">
                      <Clock className="w-3.5 h-3.5" />
                      Action Required
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Shield className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Approval Guidance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 bg-blue-50 border border-blue-200 rounded-2xl p-6 md:p-8"
        >
          <div className="flex items-start gap-4">
            <div className="p-2 bg-blue-600 text-white rounded-xl flex-shrink-0 mt-1">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-800 mb-3">Before You Approve</h3>
              <ul className="text-blue-700 space-y-2 text-sm md:text-base">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                  Ensure all safety and operational impacts have been assessed.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                  Verify that the change aligns with departmental and company policies.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                  If rejecting, provide clear, constructive feedback for the initiator.
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Approval Panel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 md:p-8"
        >
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-200">
            <FileText className="w-5 h-5 text-gray-600" />
            <h2 className="text-xl font-semibold text-gray-800">Change Request Details</h2>
          </div>

          <ApprovalPanel onDecision={handleDecision} />

          {/* Action Buttons */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDecision("approved")}
              disabled={isProcessing}
              className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg shadow-md transition-all duration-200 flex items-center justify-center gap-3 ${
                isProcessing
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white hover:shadow-lg"
              }`}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Approve Change
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleDecision("rejected")}
              disabled={isProcessing}
              className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg shadow-md transition-all duration-200 flex items-center justify-center gap-3 ${
                isProcessing
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white hover:shadow-lg"
              }`}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5" />
                  Reject Change
                </>
              )}
            </motion.button>
          </div>

          {/* Warning Note */}
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-amber-800 text-sm">
              <strong>Note:</strong> Rejecting a request will notify the initiator with your comments. Please ensure your feedback is clear and actionable.
            </p>
          </div>
        </motion.div>

        {/* Need Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 bg-gray-50 rounded-2xl p-6 border border-gray-200 text-center"
        >
          <h3 className="font-medium text-gray-800 mb-2">Need Assistance?</h3>
          <p className="text-sm text-gray-600 mb-4">
            Contact your system administrator or refer to the MOC Approval Guidelines.
          </p>
          <a
            href="#"
            className="inline-block px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm font-medium transition-colors"
          >
            View Approval Guidelines
          </a>
        </motion.div>
      </div>
    </div>
  );
}