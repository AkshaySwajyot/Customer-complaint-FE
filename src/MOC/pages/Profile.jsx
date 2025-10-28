import React from "react";
import { useAuth } from "../auth/AuthContext";

export default function Profile() {
	const { user } = useAuth();
	if (!user) return null;

	const items = [
		{ label: "Username", value: user.username },
		{ label: "Full Name", value: user?.fullName || user?.name || `${user.title ? user.title + " " : ""}${user.firstName || ""} ${user.lastName || ""}`.trim() },
		{ label: "Email", value: user.email },
		{ label: "User Type", value: user.userType },
		{ label: "Department", value: user.department?.name || "-" },
		{ label: "Role", value: user.role?.name || "-" },
	];

	return (
		<div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-6 space-y-6">
			<h1 className="text-2xl font-bold">Profile</h1>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{items.map((row) => (
					<div key={row.label} className="p-3 rounded border bg-gray-50">
						<p className="text-xs text-gray-500">{row.label}</p>
						<p className="font-medium text-gray-900 break-all">{String(row.value || "-")}</p>
					</div>
				))}
			</div>
		</div>
	);
}


