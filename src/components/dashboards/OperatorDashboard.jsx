// src/components/OperatorDashboard.jsx
import React from "react";
import { DashboardLayout } from "../SharedComponents";
import LandingPage1 from "../../pages/LandingPage1";

const OperatorDashboard = ({ user, onLogout }) => {
  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      title="Operator Dashboard"
      subtitle="8D Flow – Create & Manage Events"
    >
      <LandingPage1 />
    </DashboardLayout>
  );
};

export default OperatorDashboard;
