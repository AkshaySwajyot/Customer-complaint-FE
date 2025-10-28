import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { adminApi } from "../../components/services/api.jsx";

export default function AdminDashboard() {
	const { user } = useAuth();
	const [tab, setTab] = useState("roles");
	const [departments, setDepartments] = useState([]);
	const [roles, setRoles] = useState([]);
	const [users, setUsers] = useState([]);

	const isAdmin = user?.userType === "ADMIN" || user?.userType === "SUPER_ADMIN";
	if (!isAdmin) return <Navigate to="/" replace />;

	useEffect(() => {
		loadAll();
	}, []);

	async function loadAll() {
		try {
			const [deps, rls, us] = await Promise.all([
				adminApi.listDepartments(),
				adminApi.listRoles(),
				adminApi.listUsers(),
			]);
			setDepartments(deps || []);
			setRoles(rls || []);
			setUsers(us || []);
		} catch (e) {
			console.error(e);
		}
	}

	async function handleAddRole(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		await adminApi.createRole({ name: form.get("name"), isActive: true });
		e.currentTarget.reset();
		loadAll();
	}

	async function handleAddUser(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		await adminApi.createUser({
			username: form.get("username"),
			password: form.get("password"),
			firstName: form.get("firstName"),
			lastName: form.get("lastName"),
			userType: form.get("userType"),
			isEnabled: true,
		});
		e.currentTarget.reset();
		loadAll();
	}

	return (
		<div className="p-6 space-y-6">
			<h1 className="text-2xl font-bold">Admin</h1>
			<div className="flex gap-3">
				<button className={`px-3 py-1 rounded ${tab === "roles" ? "bg-blue-600 text-white" : "bg-gray-200"}`} onClick={() => setTab("roles")}>Roles</button>
				<button className={`px-3 py-1 rounded ${tab === "users" ? "bg-blue-600 text-white" : "bg-gray-200"}`} onClick={() => setTab("users")}>Users</button>
				<button className={`px-3 py-1 rounded ${tab === "departments" ? "bg-blue-600 text-white" : "bg-gray-200"}`} onClick={() => setTab("departments")}>Departments</button>
			</div>

			{tab === "roles" && (
				<div className="space-y-4">
					<form onSubmit={handleAddRole} className="flex gap-2">
						<input name="name" placeholder="Role name" className="border rounded px-2 py-1" />
						<button className="bg-green-600 text-white px-3 py-1 rounded">Add</button>
					</form>
					<table className="w-full bg-white shadow rounded">
						<thead className="bg-gray-100">
							<tr>
								<th className="text-left p-2">Name</th>
								<th className="text-left p-2">Actions</th>
							</tr>
						</thead>
						<tbody>
							{roles.map((r) => (
								<tr key={r.id} className="border-t">
									<td className="p-2">{r.name}</td>
									<td className="p-2 space-x-2">
										<button className="text-blue-600" onClick={async () => { const name = prompt("Edit role name", r.name); if (name) { await adminApi.updateRole(r.id, { ...r, name }); loadAll(); }}}>Edit</button>
										<button className="text-red-600" onClick={async () => { await adminApi.deleteRole(r.id); loadAll(); }}>Delete</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{tab === "users" && (
				<div className="space-y-4">
					<form onSubmit={handleAddUser} className="grid grid-cols-2 gap-2">
						<input name="firstName" placeholder="First name" className="border rounded px-2 py-1" />
						<input name="lastName" placeholder="Last name" className="border rounded px-2 py-1" />
						<input name="username" placeholder="Username" className="border rounded px-2 py-1" />
						<input name="password" type="password" placeholder="Password" className="border rounded px-2 py-1" />
						<select name="userType" className="border rounded px-2 py-1">
							<option value="ADMIN">ADMIN</option>
							<option value="DEPARTMENT_HEAD">DEPARTMENT_HEAD</option>
							<option value="ROLE_HEAD">ROLE_HEAD</option>
							<option value="USER">USER</option>
						</select>
						<button className="bg-green-600 text-white px-3 py-1 rounded col-span-2">Add User</button>
					</form>
					<table className="w-full bg-white shadow rounded">
						<thead className="bg-gray-100">
							<tr>
								<th className="text-left p-2">Name</th>
								<th className="text-left p-2">Username</th>
								<th className="text-left p-2">Type</th>
								<th className="text-left p-2">Actions</th>
							</tr>
						</thead>
						<tbody>
							{users.map((u) => (
								<tr key={u.id} className="border-t">
									<td className="p-2">{u.firstName} {u.lastName}</td>
									<td className="p-2">{u.username}</td>
									<td className="p-2">{u.userType}</td>
									<td className="p-2 space-x-2">
										<button className="text-blue-600" onClick={async () => { const firstName = prompt("Edit first name", u.firstName); const lastName = prompt("Edit last name", u.lastName); const userType = prompt("Edit user type", u.userType); if (firstName && lastName && userType) { await adminApi.updateUser(u.id, { ...u, firstName, lastName, userType }); loadAll(); }}}>Edit</button>
										<button className="text-red-600" onClick={async () => { await adminApi.deleteUser(u.id); loadAll(); }}>Delete</button>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{tab === "departments" && (
				<div className="space-y-4">
					<table className="w-full bg-white shadow rounded">
						<thead className="bg-gray-100">
							<tr>
								<th className="text-left p-2">Name</th>
							</tr>
						</thead>
						<tbody>
							{departments.map((d) => (
								<tr key={d.id} className="border-t">
									<td className="p-2">{d.name}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}


