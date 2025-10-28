import React, { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { superAdminApi, departmentAPI, roleAPI, mocUserAPI as userAPI, fileAPI, adminApi } from "../../components/services/api.jsx";
import { Users, Building2, UserCheck, Calendar, Shield, Activity, Plus, Edit2, Trash2, Upload, X } from "lucide-react";
import { motion } from "framer-motion";

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("departments");
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);

  // Department modal state
  const [depModalOpen, setDepModalOpen] = useState(false);
  const [depEditing, setDepEditing] = useState(null);
  const [depForm, setDepForm] = useState({
    name: "",
    headTitle: "Mr.",
    headFirstName: "",
    headLastName: "",
    headEmail: "",
    headUsername: "",
    headPassword: "",
    headSignatureImage: "",
  });
  const [depSignatureFile, setDepSignatureFile] = useState(null);
  const [depSignaturePreview, setDepSignaturePreview] = useState(null);
  const [depUploading, setDepUploading] = useState(false);

  // Role modal state
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleEditing, setRoleEditing] = useState(null);
  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    departmentId: "",
    headTitle: "Mr.",
    headFirstName: "",
    headLastName: "",
    headEmail: "",
    headUsername: "",
    headPassword: "",
    headSignatureImage: "",
  });
  const [roleSignatureFile, setRoleSignatureFile] = useState(null);
  const [roleSignaturePreview, setRoleSignaturePreview] = useState(null);
  const [roleUploading, setRoleUploading] = useState(false);

  // User modal state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userEditing, setUserEditing] = useState(null);
  const [userForm, setUserForm] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    title: "Mr.",
    password: "",
    userType: "USER",
    departmentId: "",
    roleId: "",
    signatureImage: "",
  });
  const [userSignatureFile, setUserSignatureFile] = useState(null);
  const [userSignaturePreview, setUserSignaturePreview] = useState(null);
  const [userUploading, setUserUploading] = useState(false);

  const isSuperAdmin = user?.userType === "SUPER_ADMIN";
  if (!isSuperAdmin) return <Navigate to="/" replace />;

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const depsPromise = departmentAPI.getAll().catch(async () => await adminApi.listDepartments());
      const rolesPromise = roleAPI.getAll().catch(async () => await adminApi.listRoles());
      const usersPromise = userAPI.getAll().catch(async () => await adminApi.listUsers());

      const [deps, rls, us] = await Promise.all([depsPromise, rolesPromise, usersPromise]);
      setDepartments(deps || []);
      setRoles(rls || []);
      setUsers(us || []);
    } catch (e) {
      console.error("Failed to load data:", e);
      setDepartments([]);
      setRoles([]);
      setUsers([]);
    }
  }

  const stats = useMemo(() => ([
    {
      name: "Total Users",
      value: String(users?.length || 0),
      icon: Users,
      color: "from-blue-500 to-blue-600",
      change: "+0%",
      changeType: "positive",
    },
    {
      name: "Departments",
      value: String(departments?.length || 0),
      icon: Building2,
      color: "from-green-500 to-emerald-600",
      change: "+0%",
      changeType: "positive",
    },
    {
      name: "Active Roles",
      value: String(roles?.length || 0),
      icon: UserCheck,
      color: "from-purple-500 to-indigo-600",
      change: "+0%",
      changeType: "positive",
    },
    {
      name: "System Status",
      value: "Online",
      icon: Activity,
      color: "from-emerald-500 to-green-600",
      change: "100%",
      changeType: "positive",
    },
  ]), [users, departments, roles]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(dateString);
    }
  };

  async function handleAddDepartment(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await superAdminApi.createDepartment({ name: form.get("name"), isActive: true });
    e.currentTarget.reset();
    loadAll();
  }

  async function handleAddRole(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await superAdminApi.createRole({ name: form.get("name"), isActive: true });
    e.currentTarget.reset();
    loadAll();
  }

  async function handleAddUser(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await superAdminApi.createUser({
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

  const Modal = ({ isOpen, onClose, title, children, isLoading = false }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-white">{title}</h3>
              <button
                onClick={onClose}
                disabled={isLoading}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors duration-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-8">
            {children}
          </div>
        </motion.div>
      </div>
    );
  };

  const FormField = ({ label, children, required = false }) => (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );

  const FormInput = ({ type = "text", placeholder, value, onChange, required = false, ...props }) => (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 hover:bg-white"
      {...props}
    />
  );

  const FormSelect = ({ value, onChange, children, required = false, ...props }) => (
    <select
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 hover:bg-white"
      {...props}
    >
      {children}
    </select>
  );

  const FileUpload = ({ preview, onChange, label = "Upload Signature" }) => (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-700">{label}</label>
      <div className="flex items-center gap-4">
        <label className="relative cursor-pointer">
          <div className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl">
            <Upload className="w-5 h-5" />
            <span>Choose File</span>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={onChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </label>
        {preview && (
          <div className="relative">
            <img
              alt="signature preview"
              src={preview}
              className="h-20 w-20 object-cover rounded-2xl border-2 border-gray-200 shadow-md"
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                Welcome back, {user?.title} {user?.firstName}!
              </h1>
              <p className="text-gray-600 mt-2 text-lg">
                Manage your organization's structure, roles, and users from one powerful dashboard.
              </p>
            </div>
            <div className="flex items-center space-x-4 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-2xl">
              <Calendar className="h-6 w-6 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">Today</p>
                <p className="text-lg font-semibold text-gray-900">{new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ y: -5, scale: 1.02 }}
            className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 hover:shadow-2xl transition-all duration-300"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">{stat.name}</p>
                <p className="text-3xl font-extrabold text-gray-900 mb-1">{stat.value}</p>
                <div className="flex items-center">
                  <span className={`text-sm font-semibold ${
                    stat.changeType === "positive" ? "text-green-600" : "text-red-600"
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-sm text-gray-500 ml-2">from last month</span>
                </div>
              </div>
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                <stat.icon className="h-8 w-8 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* User Info + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* User Profile Card */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Shield className="w-7 h-7 text-blue-600 mr-3" />
            Your Profile
          </h3>
          <div className="space-y-5">
            <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-2xl">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">User Type</p>
                <p className="text-lg font-semibold text-blue-700 capitalize">
                  {user?.userType?.toLowerCase().replace("_", " ")}
                </p>
              </div>
            </div>

            {user?.department && (
              <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-2xl">
                <div className="p-3 bg-green-100 rounded-xl">
                  <Building2 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Department</p>
                  <p className="text-lg font-semibold text-green-700">{user.department.name}</p>
                </div>
              </div>
            )}

            {user?.role && (
              <div className="flex items-center space-x-4 p-4 bg-purple-50 rounded-2xl">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <UserCheck className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Role</p>
                  <p className="text-lg font-semibold text-purple-700">{user.role.name}</p>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl">
              <div className="p-3 bg-gray-100 rounded-xl">
                <Calendar className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Last Login</p>
                <p className="text-lg font-semibold text-gray-700">{formatDate(user?.lastLogin)}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions Card */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Activity className="w-7 h-7 text-indigo-600 mr-3" />
            Quick Actions
          </h3>
          <div className="space-y-4">
            <button
              onClick={() => setTab("users")}
              className="w-full text-left p-5 rounded-2xl border border-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 group"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-xl group-hover:bg-blue-200 transition-colors duration-300">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900">Manage Users</p>
                  <p className="text-sm text-gray-600">Add, edit, or remove users</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setTab("departments")}
              className="w-full text-left p-5 rounded-2xl border border-gray-200 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 transition-all duration-300 group"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-xl group-hover:bg-green-200 transition-colors duration-300">
                  <Building2 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900">Manage Departments</p>
                  <p className="text-sm text-gray-600">Organize your departments</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setTab("roles")}
              className="w-full text-left p-5 rounded-2xl border border-gray-200 hover:bg-gradient-to-r hover:from-purple-50 hover:to-indigo-50 transition-all duration-300 group"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-100 rounded-xl group-hover:bg-purple-200 transition-colors duration-300">
                  <UserCheck className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900">Manage Roles</p>
                  <p className="text-sm text-gray-600">Define user roles and permissions</p>
                </div>
              </div>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-3 mb-8">
        <button
          className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-2 ${
            tab === "departments"
              ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
          }`}
          onClick={() => setTab("departments")}
        >
          <Building2 className="w-5 h-5" />
          Departments
        </button>
        <button
          className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-2 ${
            tab === "roles"
              ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg"
              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
          }`}
          onClick={() => setTab("roles")}
        >
          <UserCheck className="w-5 h-5" />
          Roles
        </button>
        <button
          className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-2 ${
            tab === "users"
              ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg"
              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
          }`}
          onClick={() => setTab("users")}
        >
          <Users className="w-5 h-5" />
          Users
        </button>
      </div>

      {/* Departments Tab */}
      {tab === "departments" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Department Management</h2>
            <button
              onClick={() => {
                setDepEditing(null);
                setDepForm({
                  name: "",
                  headTitle: "Mr.",
                  headFirstName: "",
                  headLastName: "",
                  headEmail: "",
                  headUsername: "",
                  headPassword: "",
                  headSignatureImage: "",
                });
                setDepSignatureFile(null);
                setDepSignaturePreview(null);
                setDepModalOpen(true);
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Plus className="w-5 h-5" />
              Add Department
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Head</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {departments.map((d, index) => (
                    <motion.tr
                      key={d.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{d.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{d.headTitle} {d.headFirstName} {d.headLastName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-blue-600">{d.headEmail}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => {
                              setDepEditing(d);
                              setDepForm({
                                name: d.name,
                                headTitle: d.headTitle,
                                headFirstName: d.headFirstName,
                                headLastName: d.headLastName,
                                headEmail: d.headEmail,
                                headUsername: d.headUsername,
                                headPassword: "",
                                headSignatureImage: d.headSignatureImage || "",
                              });
                              setDepSignatureFile(null);
                              setDepSignaturePreview(d.headSignatureImage ? d.headSignatureImage : null);
                              setDepModalOpen(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors duration-200"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm("Are you sure you want to delete this department?")) {
                                await superAdminApi.deleteDepartment(d.id);
                                loadAll();
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors duration-200"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {departments.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                  <Building2 className="w-12 h-12 text-blue-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No departments found</h3>
                <p className="text-gray-600 mb-6">Create your first department to get started.</p>
                <button
                  onClick={() => {
                    setDepEditing(null);
                    setDepForm({
                      name: "",
                      headTitle: "Mr.",
                      headFirstName: "",
                      headLastName: "",
                      headEmail: "",
                      headUsername: "",
                      headPassword: "",
                      headSignatureImage: "",
                    });
                    setDepSignatureFile(null);
                    setDepSignaturePreview(null);
                    setDepModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Plus className="w-5 h-5" />
                  Create First Department
                </button>
              </div>
            )}
          </div>

          {/* Department Modal */}
          <Modal
            isOpen={depModalOpen}
            onClose={() => {
              setDepModalOpen(false);
              setDepEditing(null);
            }}
            title={depEditing ? "Edit Department" : "Add New Department"}
            isLoading={depUploading}
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                let signatureUrl = depForm.headSignatureImage;
                if (depSignatureFile) {
                  setDepUploading(true);
                  try {
                    const up = await fileAPI.upload(depSignatureFile);
                    signatureUrl = up.url;
                  } finally {
                    setDepUploading(false);
                  }
                }
                const payload = { ...depForm, headSignatureImage: signatureUrl };
                if (depEditing) {
                  await departmentAPI.update(depEditing.id, payload);
                } else {
                  await departmentAPI.create(payload);
                }
                setDepModalOpen(false);
                setDepEditing(null);
                setDepSignatureFile(null);
                setDepSignaturePreview(null);
                await loadAll();
              }}
              className="space-y-6"
            >
              <FormField label="Department Name" required>
                <FormInput
                  placeholder="Enter department name"
                  value={depForm.name}
                  onChange={(e) => setDepForm({ ...depForm, name: e.target.value })}
                  required
                />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Head Title" required>
                  <FormSelect
                    value={depForm.headTitle}
                    onChange={(e) => setDepForm({ ...depForm, headTitle: e.target.value })}
                    required
                  >
                    <option value="Mr.">Mr.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Dr.">Dr.</option>
                  </FormSelect>
                </FormField>

                <FormField label="Head First Name" required>
                  <FormInput
                    placeholder="Enter first name"
                    value={depForm.headFirstName}
                    onChange={(e) => setDepForm({ ...depForm, headFirstName: e.target.value })}
                    required
                  />
                </FormField>
              </div>

              <FormField label="Head Last Name" required>
                <FormInput
                  placeholder="Enter last name"
                  value={depForm.headLastName}
                  onChange={(e) => setDepForm({ ...depForm, headLastName: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Head Email" required>
                <FormInput
                  type="email"
                  placeholder="Enter email address"
                  value={depForm.headEmail}
                  onChange={(e) => setDepForm({ ...depForm, headEmail: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Head Username" required>
                <FormInput
                  placeholder="Enter username"
                  value={depForm.headUsername}
                  onChange={(e) => setDepForm({ ...depForm, headUsername: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Head Password" required={!depEditing}>
                <FormInput
                  type="password"
                  placeholder="Enter password"
                  value={depForm.headPassword}
                  onChange={(e) => setDepForm({ ...depForm, headPassword: e.target.value })}
                  required={!depEditing}
                />
              </FormField>

              <FileUpload
                preview={depSignaturePreview}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setDepSignatureFile(file);
                    const reader = new FileReader();
                    reader.onload = (ev) => setDepSignaturePreview(String(ev.target?.result));
                    reader.readAsDataURL(file);
                  }
                }}
                label="Head Signature"
              />

              <div className="flex justify-end gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setDepModalOpen(false);
                    setDepEditing(null);
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-100 transition-colors duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={depUploading}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50"
                >
                  {depUploading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Uploading...
                    </>
                  ) : depEditing ? (
                    "Update Department"
                  ) : (
                    "Create Department"
                  )}
                </button>
              </div>
            </form>
          </Modal>
        </motion.div>
      )}

      {/* Roles Tab */}
      {tab === "roles" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Role Management</h2>
            <button
              onClick={() => {
                setRoleEditing(null);
                setRoleForm({
                  name: "",
                  description: "",
                  departmentId: "",
                  headTitle: "Mr.",
                  headFirstName: "",
                  headLastName: "",
                  headEmail: "",
                  headUsername: "",
                  headPassword: "",
                  headSignatureImage: "",
                });
                setRoleSignatureFile(null);
                setRoleSignaturePreview(null);
                setRoleModalOpen(true);
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Plus className="w-5 h-5" />
              Add Role
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-purple-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Head</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {roles.map((r, index) => (
                    <motion.tr
                      key={r.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gradient-to-r hover:from-purple-50 hover:to-indigo-50 transition-all duration-300"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{r.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{r.department?.name || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{r.headTitle} {r.headFirstName} {r.headLastName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => {
                              setRoleEditing(r);
                              setRoleForm({
                                name: r.name,
                                description: r.description || "",
                                departmentId: r.department?.id ? String(r.department.id) : "",
                                headTitle: r.headTitle,
                                headFirstName: r.headFirstName,
                                headLastName: r.headLastName,
                                headEmail: r.headEmail,
                                headUsername: r.headUsername,
                                headPassword: "",
                                headSignatureImage: r.headSignatureImage || "",
                              });
                              setRoleSignatureFile(null);
                              setRoleSignaturePreview(r.headSignatureImage ? r.headSignatureImage : null);
                              setRoleModalOpen(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors duration-200"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm("Are you sure you want to delete this role?")) {
                                await superAdminApi.deleteRole(r.id);
                                loadAll();
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors duration-200"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {roles.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center">
                  <UserCheck className="w-12 h-12 text-purple-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No roles found</h3>
                <p className="text-gray-600 mb-6">Create your first role to get started.</p>
                <button
                  onClick={() => {
                    setRoleEditing(null);
                    setRoleForm({
                      name: "",
                      description: "",
                      departmentId: "",
                      headTitle: "Mr.",
                      headFirstName: "",
                      headLastName: "",
                      headEmail: "",
                      headUsername: "",
                      headPassword: "",
                      headSignatureImage: "",
                    });
                    setRoleSignatureFile(null);
                    setRoleSignaturePreview(null);
                    setRoleModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Plus className="w-5 h-5" />
                  Create First Role
                </button>
              </div>
            )}
          </div>

          {/* Role Modal */}
          <Modal
            isOpen={roleModalOpen}
            onClose={() => {
              setRoleModalOpen(false);
              setRoleEditing(null);
            }}
            title={roleEditing ? "Edit Role" : "Add New Role"}
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                let signatureUrl = roleForm.headSignatureImage;
                if (roleSignatureFile) {
                  const up = await fileAPI.upload(roleSignatureFile);
                  signatureUrl = up.url;
                }
                const payload = {
                  ...roleForm,
                  headSignatureImage: signatureUrl,
                  department: { id: parseInt(roleForm.departmentId) },
                };
                if (roleEditing) {
                  await roleAPI.update(roleEditing.id, payload);
                } else {
                  await roleAPI.create(payload);
                }
                setRoleModalOpen(false);
                setRoleEditing(null);
                setRoleSignatureFile(null);
                setRoleSignaturePreview(null);
                await loadAll();
              }}
              className="space-y-6"
            >
              <FormField label="Role Name" required>
                <FormInput
                  placeholder="Enter role name"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Description">
                <textarea
                  placeholder="Enter role description"
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 bg-gray-50 hover:bg-white"
                  rows={3}
                />
              </FormField>

              <FormField label="Department" required>
                <FormSelect
                  value={roleForm.departmentId}
                  onChange={(e) => setRoleForm({ ...roleForm, departmentId: e.target.value })}
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </FormSelect>
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Head Title" required>
                  <FormSelect
                    value={roleForm.headTitle}
                    onChange={(e) => setRoleForm({ ...roleForm, headTitle: e.target.value })}
                    required
                  >
                    <option value="Mr.">Mr.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Dr.">Dr.</option>
                  </FormSelect>
                </FormField>

                <FormField label="Head First Name" required>
                  <FormInput
                    placeholder="Enter first name"
                    value={roleForm.headFirstName}
                    onChange={(e) => setRoleForm({ ...roleForm, headFirstName: e.target.value })}
                    required
                  />
                </FormField>
              </div>

              <FormField label="Head Last Name" required>
                <FormInput
                  placeholder="Enter last name"
                  value={roleForm.headLastName}
                  onChange={(e) => setRoleForm({ ...roleForm, headLastName: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Head Email" required>
                <FormInput
                  type="email"
                  placeholder="Enter email address"
                  value={roleForm.headEmail}
                  onChange={(e) => setRoleForm({ ...roleForm, headEmail: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Head Username" required>
                <FormInput
                  placeholder="Enter username"
                  value={roleForm.headUsername}
                  onChange={(e) => setRoleForm({ ...roleForm, headUsername: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Head Password" required={!roleEditing}>
                <FormInput
                  type="password"
                  placeholder="Enter password"
                  value={roleForm.headPassword}
                  onChange={(e) => setRoleForm({ ...roleForm, headPassword: e.target.value })}
                  required={!roleEditing}
                />
              </FormField>

              <FileUpload
                preview={roleSignaturePreview}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setRoleSignatureFile(file);
                    const reader = new FileReader();
                    reader.onload = (ev) => setRoleSignaturePreview(String(ev.target?.result));
                    reader.readAsDataURL(file);
                  }
                }}
                label="Head Signature"
              />

              <div className="flex justify-end gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setRoleModalOpen(false);
                    setRoleEditing(null);
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-100 transition-colors duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {roleEditing ? "Update Role" : "Create Role"}
                </button>
              </div>
            </form>
          </Modal>
        </motion.div>
      )}

      {/* Users Tab */}
      {tab === "users" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
            <button
              onClick={() => {
                setUserEditing(null);
                setUserForm({
                  username: "",
                  email: "",
                  firstName: "",
                  lastName: "",
                  title: "Mr.",
                  password: "",
                  userType: "USER",
                  departmentId: "",
                  roleId: "",
                  signatureImage: "",
                });
                setUserSignatureFile(null);
                setUserSignaturePreview(null);
                setUserModalOpen(true);
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Plus className="w-5 h-5" />
              Add User
            </button>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Username</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((u, index) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{u.firstName} {u.lastName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-blue-600">{u.username}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{u.department?.name || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{u.role?.name || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {u.userType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-3">
                          <button
                            onClick={() => {
                              setUserEditing(u);
                              setUserForm({
                                username: u.username,
                                email: u.email,
                                firstName: u.firstName,
                                lastName: u.lastName,
                                title: u.title || "Mr.",
                                password: "",
                                userType: u.userType,
                                departmentId: u.department?.id ? String(u.department.id) : "",
                                roleId: u.role?.id ? String(u.role.id) : "",
                                signatureImage: u.signatureImage || "",
                              });
                              setUserSignatureFile(null);
                              setUserSignaturePreview(u.signatureImage ? u.signatureImage : null);
                              setUserModalOpen(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors duration-200"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm("Are you sure you want to delete this user?")) {
                                await superAdminApi.deleteUser(u.id);
                                loadAll();
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors duration-200"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                  <Users className="w-12 h-12 text-blue-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No users found</h3>
                <p className="text-gray-600 mb-6">Create your first user to get started.</p>
                <button
                  onClick={() => {
                    setUserEditing(null);
                    setUserForm({
                      username: "",
                      email: "",
                      firstName: "",
                      lastName: "",
                      title: "Mr.",
                      password: "",
                      userType: "USER",
                      departmentId: "",
                      roleId: "",
                      signatureImage: "",
                    });
                    setUserSignatureFile(null);
                    setUserSignaturePreview(null);
                    setUserModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Plus className="w-5 h-5" />
                  Create First User
                </button>
              </div>
            )}
          </div>

          {/* User Modal */}
          <Modal
            isOpen={userModalOpen}
            onClose={() => {
              setUserModalOpen(false);
              setUserEditing(null);
            }}
            title={userEditing ? "Edit User" : "Add New User"}
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                let signatureUrl = userForm.signatureImage;
                if (userSignatureFile) {
                  const up = await fileAPI.upload(userSignatureFile);
                  signatureUrl = up.url;
                }
                const payload = {
                  ...userForm,
                  signatureImage: signatureUrl,
                  department: userForm.departmentId ? { id: parseInt(userForm.departmentId) } : null,
                  role: userForm.roleId ? { id: parseInt(userForm.roleId) } : null,
                };
                if (userEditing) {
                  await userAPI.update(userEditing.id, payload);
                } else {
                  await userAPI.create(payload);
                }
                setUserModalOpen(false);
                setUserEditing(null);
                setUserSignatureFile(null);
                setUserSignaturePreview(null);
                await loadAll();
              }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Title" required>
                  <FormSelect
                    value={userForm.title}
                    onChange={(e) => setUserForm({ ...userForm, title: e.target.value })}
                    required
                  >
                    <option value="Mr.">Mr.</option>
                    <option value="Ms.">Ms.</option>
                    <option value="Dr.">Dr.</option>
                  </FormSelect>
                </FormField>

                <FormField label="First Name" required>
                  <FormInput
                    placeholder="Enter first name"
                    value={userForm.firstName}
                    onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })}
                    required
                  />
                </FormField>
              </div>

              <FormField label="Last Name" required>
                <FormInput
                  placeholder="Enter last name"
                  value={userForm.lastName}
                  onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Username" required>
                <FormInput
                  placeholder="Enter username"
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Email" required>
                <FormInput
                  type="email"
                  placeholder="Enter email address"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  required
                />
              </FormField>

              <FormField label="Password" required={!userEditing}>
                <FormInput
                  type="password"
                  placeholder="Enter password"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  required={!userEditing}
                />
              </FormField>

              <FormField label="User Type" required>
                <FormSelect
                  value={userForm.userType}
                  onChange={(e) => setUserForm({ ...userForm, userType: e.target.value })}
                  required
                >
                  <option value="USER">User</option>
                  <option value="ROLE_HEAD">Role Head</option>
                  <option value="DEPARTMENT_HEAD">Department Head</option>
                  <option value="ADMIN">Admin</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </FormSelect>
              </FormField>

              <FormField label="Department">
                <FormSelect
                  value={userForm.departmentId}
                  onChange={(e) => setUserForm({ ...userForm, departmentId: e.target.value })}
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </FormSelect>
              </FormField>

              <FormField label="Role">
                <FormSelect
                  value={userForm.roleId}
                  onChange={(e) => setUserForm({ ...userForm, roleId: e.target.value })}
                >
                  <option value="">Select Role</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </FormSelect>
              </FormField>

              <FileUpload
                preview={userSignaturePreview}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setUserSignatureFile(file);
                    const reader = new FileReader();
                    reader.onload = (ev) => setUserSignaturePreview(String(ev.target?.result));
                    reader.readAsDataURL(file);
                  }
                }}
                label="User Signature"
              />

              <div className="flex justify-end gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setUserModalOpen(false);
                    setUserEditing(null);
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-100 transition-colors duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {userEditing ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </Modal>
        </motion.div>
      )}
    </div>
  );
}