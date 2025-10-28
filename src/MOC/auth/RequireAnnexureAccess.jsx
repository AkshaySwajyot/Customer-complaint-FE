import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireAnnexureAccess({ children }) {
	const { user } = useAuth();
	if (!user) return <Navigate to="/login" replace />;
	
	const roleName = (user?.role?.name || "").toLowerCase();
	const deptName = (user?.department?.name || "").toLowerCase();
	
	// Allow HOD, Initiator, SUPER_ADMIN, and Operations + Re-Engineering & Drawing users
	const allowed = roleName.includes("hod") || 
	               roleName.includes("initiator") || 
	               user.userType === "SUPER_ADMIN" ||
	               (deptName === "operations" && roleName.includes("re-engineering & drawing"));
	
	if (!allowed) return <Navigate to="/" replace />;
	return children;
}


