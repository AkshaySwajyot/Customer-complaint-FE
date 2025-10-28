// src/pages/MOCReview.jsx
import React, { useState } from "react";
import Checklist from "../components/Checklist";
import MOCForm from "../components/MOCForm";
import BackButton from "../components/BackButton";
import { useNotifications } from "../../components/NotificationManager";

export default function MOCReview() {
  const notifications = useNotifications();
  const [answers, setAnswers] = useState({});
  const hasShownNotification = React.useRef(false);
  
  // Show notification when MOC Review page loads (only once)
  React.useEffect(() => {
    if (!hasShownNotification.current) {
      notifications.showInfo("MOC Review page opened", "MOC Access");
      hasShownNotification.current = true;
    }
  }, [notifications]);
  
  const handleAnswer = (index, value) => {
    setAnswers((prev) => ({ ...prev, [index]: value }));
  };

  const handleSubmit = () => {
    console.log("Checklist Answers:", answers);
    // TODO: send to backend along with MOC form data
    notifications.showSuccess("Review submitted successfully", "Review Complete");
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
      <h2 className="text-lg font-bold mb-4">MOC Review</h2>
      <Checklist answers={answers} onAnswer={handleAnswer} />
      <div className="mt-4">
        <button
          onClick={handleSubmit}
          className="bg-blue-400 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit Review
        </button>
      </div>
    </div>
  );
}
