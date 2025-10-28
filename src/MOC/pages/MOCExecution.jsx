// src/pages/MOCExecution.jsx
import React from "react";
import BackButton from "../components/BackButton";
import { useNotifications } from "../../components/NotificationManager";
// import ExecutionPanel from "../components/ExecutionPanel";

export default function MOCExecution() {
  const notifications = useNotifications();
  const hasShownNotification = React.useRef(false);
  
  // Show notification when MOC Execution page loads (only once)
  React.useEffect(() => {
    if (!hasShownNotification.current) {
      notifications.showInfo("MOC Execution page opened", "MOC Access");
      hasShownNotification.current = true;
    }
  }, [notifications]);
  
  const handleConfirm = () => {
    console.log("Execution confirmed ✅");
    // TODO: call API executeMOC(...)
    notifications.showSuccess("MOC execution completed successfully", "Execution Complete");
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
      <h2 className="text-lg font-bold mb-4">MOC Execution</h2>
      {/* <ExecutionPanel onConfirm={handleConfirm} /> */}
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-600 mb-4">Execution panel will be implemented here.</p>
        <button 
          onClick={handleConfirm}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Confirm Execution
        </button>
      </div>
    </div>
  );
}
