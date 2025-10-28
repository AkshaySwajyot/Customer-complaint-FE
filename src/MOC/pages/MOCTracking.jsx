// src/pages/MOCTracking.jsx
import React, { useState } from "react";
import BackButton from "../components/BackButton";
import { useNotifications } from "../../components/NotificationManager";

export default function MOCTracking() {
  const notifications = useNotifications();
  const hasShownNotification = React.useRef(false);
  
  // Show notification when MOC Tracking page loads (only once)
  React.useEffect(() => {
    if (!hasShownNotification.current) {
      notifications.showInfo("MOC Tracking page opened", "MOC Access");
      hasShownNotification.current = true;
    }
  }, [notifications]);
  const [records, setRecords] = useState([
    {
      id: 1,
      description: "Pump replacement",
      plant: "Unit-1",
      initiator: "John",
      startDate: "2025-09-01",
      closingDate: "2025-09-10",
      status: "Closed",
    },
    {
      id: 2,
      description: "Valve maintenance",
      plant: "Unit-2",
      initiator: "Asha",
      startDate: "2025-09-03",
      closingDate: "-",
      status: "Open",
    },
  ]);

  return (
    <div className="p-6">
      <div className="mb-6">
        <BackButton 
          to="/moc" 
          label="Back to MOC Dashboard" 
          variant="primary"
        />
      </div>
      <h2 className="text-lg font-bold mb-4">MOC Tracking Sheet</h2>
      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">ID</th>
            <th className="border p-2">Description</th>
            <th className="border p-2">Plant</th>
            <th className="border p-2">Initiator</th>
            <th className="border p-2">Start Date</th>
            <th className="border p-2">Closing Date</th>
            <th className="border p-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td className="border p-2">{r.id}</td>
              <td className="border p-2">{r.description}</td>
              <td className="border p-2">{r.plant}</td>
              <td className="border p-2">{r.initiator}</td>
              <td className="border p-2">{r.startDate}</td>
              <td className="border p-2">{r.closingDate}</td>
              <td className="border p-2">{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
