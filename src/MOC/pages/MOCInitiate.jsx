// src/pages/MOCInitiate.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Info, CheckCircle, AlertTriangle, ArrowRight } from "lucide-react";
import MOCForm from "../components/MOCForm";
import BackButton from "../components/BackButton";
import { useNotifications } from "../../components/NotificationManager";

export default function MOCInitiate() {
  const notifications = useNotifications();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const hasShownNotification = React.useRef(false);

  // Show notification when MOC Initiate page loads (only once)
  React.useEffect(() => {
    if (!hasShownNotification.current) {
      notifications.showInfo("MOC Initiate page opened", "MOC Access");
      hasShownNotification.current = true;
    }
  }, [notifications]);

  const handleSubmit = async (form) => {
    setIsSubmitting(true);
    console.log("Form submitted:", form);

    try {
      // TODO: Replace with actual API call: await createMOC(form);
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSubmitSuccess(true);
      notifications.showSuccess("MOC request initiated successfully", "Submission Complete");
    } catch (error) {
      notifications.showError("Submission failed. Please try again.", "Submission Error");
      console.error("Submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSuccess = () => {
    setSubmitSuccess(false);
  };

  // ✅ Success State (Clean & Minimal)
  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center"
          >
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">MOC Submitted Successfully</h2>
            <p className="text-gray-600 mb-6">
              Your request is now under review.
              <br />
              <strong className="text-emerald-700 font-medium">Reference: MOC-{Date.now().toString().slice(-6)}</strong>
            </p>
            <div className="bg-gray-50 rounded-xl p-5 mb-8 text-left">
              <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-gray-500" />
                Next Steps
              </h3>
              <ul className="text-sm text-gray-700 space-y-1.5">
                <li className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  Your HOD will review this request within 1–2 business days.
                </li>
                <li className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  You’ll receive an email when approved — then proceed to Annexure II.
                </li>
                <li className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  Track progress anytime via your dashboard.
                </li>
              </ul>
            </div>
            <button
              onClick={handleResetSuccess}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-900 text-white font-medium rounded-xl shadow-sm hover:shadow transition-all duration-200"
            >
              Submit Another MOC
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <BackButton 
            to="/moc" 
            label="Back to MOC Dashboard" 
            variant="primary"
          />
        </div>

        {/* Hero Banner — Subtle & Elegant */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Initiate Management of Change
              </h1>
              <p className="text-gray-600 mt-2 max-w-2xl">
                Fill out Annexure I to begin your change request. Accuracy ensures faster approval.
              </p>
            </div>
            <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
              <FileText className="w-8 h-8 text-gray-600" />
            </div>
          </div>
        </motion.div>

        {/* Progress Indicator — Clean & Minimal */}
        <div className="mb-8">
          <div className="flex items-center justify-center text-xs md:text-sm text-gray-500 space-x-1 md:space-x-3">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-gray-800 text-white text-xs rounded-full flex items-center justify-center font-medium">1</div>
              <span className="mt-1.5">Initiate</span>
            </div>
            <div className="w-12 md:w-16 h-0.5 bg-gray-300 rounded-full"></div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 text-xs rounded-full flex items-center justify-center font-medium">2</div>
              <span className="mt-1.5">Process</span>
            </div>
            <div className="w-12 md:w-16 h-0.5 bg-gray-300 rounded-full"></div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-gray-300 text-gray-500 text-xs rounded-full flex items-center justify-center font-medium">3</div>
              <span className="mt-1.5">Review</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-gray-600" />
                <h2 className="text-lg font-semibold text-gray-800">Annexure I: Basic Information</h2>
              </div>
              <p className="text-sm text-gray-600 mb-6">
                Complete all required fields. Incomplete forms may delay approval.
              </p>

              <MOCForm onSubmit={handleSubmit} />

              <div className="mt-8 pt-6 border-t border-gray-100">
                <button
                  type="submit"
                  form="moc-form"
                  disabled={isSubmitting}
                  className={`w-full py-3 px-5 rounded-xl font-medium text-base transition-all duration-200 ${
                    isSubmitting
                      ? "bg-gray-300 cursor-not-allowed text-gray-500"
                      : "bg-gray-800 hover:bg-gray-900 text-white shadow-sm hover:shadow"
                  }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Submitting...
                    </span>
                  ) : (
                    "Submit for Approval"
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar: Tips & Guidance — Clean Cards */}
          <div className="space-y-5">
            {/* Tips Card */}
            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
              <h3 className="font-medium text-blue-800 mb-3 flex items-center gap-1.5">
                <Info className="w-4 h-4" />
                Tips for Success
              </h3>
              <ul className="text-xs text-blue-700 space-y-2">
                <li className="flex items-start gap-1.5">
                  <span className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                  Double-check plant and area — determines approver routing.
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                  Use clear, specific titles: e.g., “Replace Valve V-205 in Distillation Unit”.
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                  Save as draft if you need to return later.
                </li>
              </ul>
            </div>

            {/* Requirements Card */}
            <div className="bg-amber-50 rounded-xl p-5 border border-amber-100">
              <h3 className="font-medium text-amber-800 mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Requirements
              </h3>
              <ul className="text-xs text-amber-700 space-y-1.5">
                <li>• Fields marked with * are required</li>
                <li>• Supporting documents recommended</li>
                <li>• HOD approval mandatory to proceed</li>
              </ul>
            </div>

            {/* Need Help? */}
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2">Need Assistance?</h3>
              <p className="text-xs text-gray-600 mb-3">
                Contact your coordinator or email:
                <br />
                <a href="mailto:moc-support@company.com" className="text-blue-600 underline hover:text-blue-800 text-xs">
                  moc-support@company.com
                </a>
              </p>
              <button className="w-full py-2 px-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-xs font-medium transition-colors mt-1">
                Download Guidelines (PDF)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}