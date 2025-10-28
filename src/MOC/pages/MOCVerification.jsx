// src/pages/MOCVerification.jsx
import React from "react";
import VerificationPanel from "../components/VerificationPanel";
import BackButton from "../components/BackButton";
import { useNotifications } from "../../components/NotificationManager";

export default function MOCVerification() {
  const notifications = useNotifications();
  const hasShownNotification = React.useRef(false);
  
  // Show notification when MOC Verification page loads (only once)
  React.useEffect(() => {
    if (!hasShownNotification.current) {
      notifications.showInfo("MOC Verification page opened", "MOC Access");
      hasShownNotification.current = true;
    }
  }, [notifications]);
  
  const handleVerify = (status) => {
    console.log("Verification status:", status);
    // TODO: call API verifyMOC(...)
    notifications.showSuccess("Verification completed successfully", "Verification Complete");
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <BackButton 
          to="/moc" 
          label="Back to MOC Dashboard" 
          variant="primary"
        />
      </div>
      <h2 className="text-lg font-bold mb-4">MOC Verification</h2>
      <VerificationPanel onVerify={handleVerify} />
    </div>
  );
}
