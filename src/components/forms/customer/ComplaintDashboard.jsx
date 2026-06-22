// src/components/forms/customer/ComplaintDashboard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search, Eye, MessageCircleMore, Trash2,
  FileText, AlertCircle, Plus,
  ChevronLeft, Clock, CheckCircle, XCircle,
  Edit, Check, X, UserCheck, MessageSquareWarning
} from 'lucide-react';
import { getRoleDisplayName } from '../../utils/roleUtils';
import { getRolePermissions, canPerformAction } from '../../utils/customerPermissions';
import api from '../../services/api';
import Drawer from '../../Drawer';
import ForumThreadView from '../../forum/ForumThreadView';

const ComplaintDashboard = ({ user }) => {
  const navigate = useNavigate();
  const { status } = useParams();

  const [forms, setForms] = useState([]);
  const [filteredForms, setFilteredForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(status || 'all');
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    draft: 0,
    submitted: 0,
    reviewed: 0,
    approved: 0,
    rejected: 0,
    in_progress: 0,
    completed: 0
  });

  // Chat forum drawer state
  const [forumDrawerOpen, setForumDrawerOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [selectedFormId, setSelectedFormId] = useState(null);

  const userPermissions = getRolePermissions(user?.role);
  const canCreateForm = userPermissions.canCreate;

  // Fetch forms
  const fetchForms = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.customerForms.getFormsByType('complaint');

      // Existing sorting kept: latest/highest ID first
      const sortedForms = [...response].sort((a, b) => b.id - a.id);

      setForms(sortedForms);

      // Update stats
      const newStats = {
        total: sortedForms.length,
        draft: 0,
        submitted: 0,
        reviewed: 0,
        approved: 0,
        rejected: 0,
        in_progress: 0,
        completed: 0
      };

      sortedForms.forEach(form => {
        if (newStats[form.status] !== undefined) {
          newStats[form.status]++;
        }
      });

      setStats(newStats);

      let filtered = sortedForms;

      if (statusFilter !== 'all') {
        filtered = filtered.filter(form => form.status === statusFilter);
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(form =>
          (form.customerName && form.customerName.toLowerCase().includes(q)) ||
          (form.companyName && form.companyName.toLowerCase().includes(q)) ||
          (form.createdBy && form.createdBy.toLowerCase().includes(q)) ||
          (form.id && form.id.toString().includes(q))
        );
      }

      setFilteredForms(filtered);
    } catch (err) {
      console.error('Error fetching complaint forms:', err);
      setError('Failed to load complaint forms');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    fetchForms();
  }, [fetchForms]);

  // Handle status filter change
  const handleStatusFilter = (newStatus) => {
    setStatusFilter(newStatus);
  };

  // Handle search
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle view form
  const handleViewForm = (form) => {
    navigate(`/customer/complaint/preview/${form.id}`);
  };

  // Handle review form (for managers)
  const handleReviewForm = (form) => {
    if (user?.role === 'manager' && form.status === 'submitted') {
      navigate(`/customer/complaint/review/${form.id}`);
    }
  };

  // Handle approve/reject (for HOD)
  const handleApproveReject = async (form, action) => {
    if (user?.role === 'hod' && form.status === 'reviewed') {
      const confirmMessage = `Are you sure you want to ${action} this complaint form?`;

      if (window.confirm(confirmMessage)) {
        try {
          const newStatus = action === 'approve' ? 'approved' : 'rejected';

          // Get current form data
          const currentForm = await api.customerForms.getFormById(form.id);
          let formData = {};

          if (currentForm.formData) {
            formData = typeof currentForm.formData === 'string'
              ? JSON.parse(currentForm.formData)
              : currentForm.formData;
          }

          // Add HOD decision to form data
          const updatedFormData = {
            ...formData,
            hodDecision: {
              decision: newStatus,
              decidedBy: user?.name || user?.email,
              decidedAt: new Date().toISOString(),
              role: user?.role
            },
            statusHistory: [
              ...(formData.statusHistory || []),
              {
                status: newStatus,
                by: user?.email || user?.name,
                at: new Date().toISOString(),
                role: user?.role
              }
            ]
          };

          // Update form status
          await api.customerForms.updateForm(form.id, {
            formData: JSON.stringify(updatedFormData),
            status: newStatus,
            approvedBy: user?.email,
            approvedAt: new Date().toISOString()
          });

          fetchForms();
          alert(`Form ${newStatus} successfully!`);
        } catch (err) {
          console.error('Error updating form status:', err);
          alert('Error updating form status');
        }
      }
    }
  };

  // Handle open chat forum
  const handleOpenChatForum = (form) => {
    const groupId = `CF-${form.id}`;
    setSelectedGroupId(groupId);
    setSelectedFormId(form.id);
    setForumDrawerOpen(true);
  };

  // Handle delete form
  const handleDeleteForm = async (form) => {
    if (!canPerformAction(user, form, 'delete')) {
      alert('You do not have permission to delete this form');
      return;
    }

    if (window.confirm('Are you sure you want to delete this complaint form?')) {
      try {
        await api.customerForms.deleteForm(form.id);
        fetchForms();
        alert('Form deleted successfully');
      } catch (err) {
        alert('Error deleting form');
      }
    }
  };

  // Handle create new form
  const handleCreateNew = () => {
    const permissions = getRolePermissions(user.role);
    if (!permissions.canCreate) {
      alert('Only Quality Engineers can create new forms');
      return;
    }
    navigate('/customer/complaint/new');
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      draft: {
        color: 'bg-yellow-100/80 text-yellow-800 ring-yellow-200',
        icon: <Clock className="h-3 w-3" />,
        label: 'Draft'
      },
      submitted: {
        color: 'bg-blue-100/80 text-blue-800 ring-blue-200',
        icon: <CheckCircle className="h-3 w-3" />,
        label: 'Submitted'
      },
      reviewed: {
        color: 'bg-indigo-100/80 text-indigo-800 ring-indigo-200',
        icon: <UserCheck className="h-3 w-3" />,
        label: 'Reviewed'
      },
      approved: {
        color: 'bg-green-100/80 text-green-800 ring-green-200',
        icon: <CheckCircle className="h-3 w-3" />,
        label: 'Approved'
      },
      rejected: {
        color: 'bg-red-100/80 text-red-800 ring-red-200',
        icon: <XCircle className="h-3 w-3" />,
        label: 'Rejected'
      },
      in_progress: {
        color: 'bg-orange-100/80 text-orange-800 ring-orange-200',
        icon: <Clock className="h-3 w-3" />,
        label: 'In Progress'
      },
      completed: {
        color: 'bg-emerald-100/80 text-emerald-800 ring-emerald-200',
        icon: <CheckCircle className="h-3 w-3" />,
        label: 'Completed'
      }
    };

    const config = statusConfig[status] || {
      color: 'bg-gray-100/80 text-gray-800 ring-gray-200',
      icon: null,
      label: status || 'Unknown'
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ring-1 ${config.color}`}>
        {config.icon && <span className="mr-1">{config.icon}</span>}
        {config.label}
      </span>
    );
  };

  // Check if user can take action on form
  const canTakeActionOnForm = (form) => {
    const userRole = user?.role;
    const formStatus = form.status;

    // Manager can review submitted forms
    if (userRole === 'manager' && formStatus === 'submitted') {
      return true;
    }

    // HOD can approve/reject reviewed forms
    if (userRole === 'hod' && formStatus === 'reviewed') {
      return true;
    }

    return false;
  };

  const actionButtonClass = {
    view: 'p-2 rounded-xl text-blue-600 hover:bg-blue-100 hover:text-blue-800 transition',
    forum: 'p-2 rounded-xl text-indigo-600 hover:bg-indigo-100 hover:text-indigo-800 transition',
    review: 'p-2 rounded-xl text-orange-600 hover:bg-orange-100 hover:text-orange-800 transition',
    approve: 'p-2 rounded-xl text-green-600 hover:bg-green-100 hover:text-green-800 transition',
    reject: 'p-2 rounded-xl text-red-600 hover:bg-red-100 hover:text-red-800 transition',
    delete: 'p-2 rounded-xl text-red-600 hover:bg-red-100 hover:text-red-800 transition'
  };

  // Get action buttons based on role and status
  const getActionButtons = (form) => {
    const userRole = user?.role;
    const formStatus = form.status;
    const actions = [];

    // View button for everyone
    actions.push(
      <button
        key="view"
        onClick={() => handleViewForm(form)}
        className={actionButtonClass.view}
        title="View"
      >
        <Eye className="h-5 w-5" />
      </button>
    );

    // Forum button for everyone
    actions.push(
      <button
        key="forum"
        onClick={() => handleOpenChatForum(form)}
        className={actionButtonClass.forum}
        title="Discussion Forum"
      >
        <MessageCircleMore className="h-5 w-5" />
      </button>
    );

    // Review button for managers on submitted forms
    if (userRole === 'manager' && formStatus === 'submitted') {
      actions.push(
        <button
          key="review"
          onClick={() => handleReviewForm(form)}
          className={actionButtonClass.review}
          title="Review"
        >
          <Edit className="h-5 w-5" />
        </button>
      );
    }

    // Approve/Reject buttons for HOD on reviewed forms
    if (userRole === 'hod' && formStatus === 'reviewed') {
      actions.push(
        <button
          key="approve"
          onClick={() => handleApproveReject(form, 'approve')}
          className={actionButtonClass.approve}
          title="Approve"
        >
          <Check className="h-5 w-5" />
        </button>
      );

      actions.push(
        <button
          key="reject"
          onClick={() => handleApproveReject(form, 'reject')}
          className={actionButtonClass.reject}
          title="Reject"
        >
          <X className="h-5 w-5" />
        </button>
      );
    }

    // Delete button if user has permission
    if (canPerformAction(user, form, 'delete')) {
      actions.push(
        <button
          key="delete"
          onClick={() => handleDeleteForm(form)}
          className={actionButtonClass.delete}
          title="Delete"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      );
    }

    return actions;
  };

  // Statistics cards
  const StatCard = ({ title, value, icon, color, onClick }) => (
    <div
      className="group bg-white/75 backdrop-blur-xl rounded-2xl p-6 shadow-sm border border-white/70 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-4 rounded-2xl ${color} group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/50 flex items-center justify-center">
        <div className="text-center bg-white/75 backdrop-blur-xl rounded-3xl border border-white/70 shadow-sm px-10 py-8">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading complaint forms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/50 p-6">
      {/* Header */}
      <div className="mb-8 bg-white/70 backdrop-blur-xl rounded-3xl border border-white/70 shadow-sm p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/customer/dashboard')}
              className="p-3 bg-white/80 hover:bg-white rounded-2xl border border-white/70 shadow-sm transition-all hover:shadow-md"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 ring-1 ring-blue-200">
                <MessageSquareWarning className="h-7 w-7 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                  Customer Complaint Dashboard
                </h1>
                <p className="mt-1 text-gray-600">
                  Manage all customer complaint forms in one clean workspace
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-2xl bg-white/70 border border-white/70 px-5 py-3 text-left sm:text-right">
              <div className="text-xs font-medium uppercase tracking-wide text-gray-400">Role</div>
              <div className="font-semibold text-gray-900">
                {getRoleDisplayName(user?.role)}
              </div>
            </div>

            {canCreateForm && (
              <button
                onClick={handleCreateNew}
                className="flex items-center justify-center px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-all"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Complaint
              </button>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard
            title="Total Forms"
            value={stats.total}
            icon={<FileText className="h-6 w-6 text-blue-600" />}
            color="bg-blue-50"
            onClick={() => handleStatusFilter('all')}
          />
          <StatCard
            title="Pending Review"
            value={stats.submitted}
            icon={<AlertCircle className="h-6 w-6 text-orange-600" />}
            color="bg-orange-50"
            onClick={() => handleStatusFilter('submitted')}
          />
          <StatCard
            title="Reviewed"
            value={stats.reviewed}
            icon={<UserCheck className="h-6 w-6 text-indigo-600" />}
            color="bg-indigo-50"
            onClick={() => handleStatusFilter('reviewed')}
          />
          <StatCard
            title="Completed"
            value={stats.approved + stats.rejected + stats.completed}
            icon={<CheckCircle className="h-6 w-6 text-green-600" />}
            color="bg-green-50"
            onClick={() => handleStatusFilter('approved')}
          />
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50/90 backdrop-blur-xl border border-red-200 rounded-2xl shadow-sm">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white/75 backdrop-blur-xl rounded-3xl shadow-sm border border-white/70 mb-6 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200/70">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            {/* Status Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleStatusFilter('all')}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  statusFilter === 'all'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white/60 text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                All ({stats.total})
              </button>

              {Object.entries(stats)
                .filter(([key]) => key !== 'total')
                .map(([status, count]) => (
                  <button
                    key={status}
                    onClick={() => handleStatusFilter(status)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
                      statusFilter === status
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-white/60 text-gray-600 hover:text-gray-900 hover:bg-white'
                    }`}
                  >
                    {status.replace('_', ' ')} ({count})
                  </button>
                ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full xl:w-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by customer, company, or ID..."
                className="w-full xl:w-80 pl-11 pr-4 py-3 border border-gray-200 rounded-2xl text-sm bg-white/80 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
          </div>
        </div>

        {/* Forms Table */}
        <div className="overflow-x-auto">
          {filteredForms.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-50">
                <FileText className="h-8 w-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchQuery ? 'No matching forms found' : 'No forms found'}
              </h3>
              <p className="text-gray-600">
                {searchQuery
                  ? 'Try different search terms'
                  : 'Create your first complaint form using the button above'}
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200/70">
              <thead className="bg-slate-100/70">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    ID & Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white/40 divide-y divide-gray-200/70">
                {filteredForms.map((form) => (
                  <tr key={form.id} className="hover:bg-blue-50/60 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-2xl bg-blue-600/10 flex items-center justify-center mr-3">
                          <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">
                            #{form.id} • {form.customerName || 'No customer name'}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            Created by: {form.createdBy || 'Unknown'}
                          </div>

                          {canTakeActionOnForm(form) && (
                            <div className="mt-2 inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 ring-1 ring-green-200">
                              ✓ Action Required
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="text-sm font-medium text-gray-900">
                        {form.companyName || 'No company'}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <StatusBadge status={form.status} />
                    </td>

                    <td className="px-6 py-5">
                      <div className="text-sm font-medium text-gray-900">
                        {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : '-'}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {form.createdAt
                          ? new Date(form.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : ''}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center space-x-2">
                        {getActionButtons(form)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Chat Forum Drawer */}
      <Drawer
        isOpen={forumDrawerOpen}
        onClose={() => {
          setForumDrawerOpen(false);
          setSelectedGroupId(null);
          setSelectedFormId(null);
        }}
        title={null}
        showHeader={false}
        className="w-full sm:w-[50vw]"
        contentClassName="p-0"
        noPadding={true}
      >
        {selectedGroupId && (
          <div className="h-full">
            <ForumThreadView
              groupId={selectedGroupId}
              isInDrawer={true}
              setForumDrawerOpen={setForumDrawerOpen}
              username={user?.email || user?.username}
              currentUser={user}
              allUsers={[]}
              memberEmails={user?.email ? [user.email] : []}
              onBack={() => {
                setForumDrawerOpen(false);
                setSelectedGroupId(null);
                setSelectedFormId(null);
              }}
              groupName={`Complaint Discussion - ${selectedFormId}`}
              compactMode={true}
              hideHeader={true}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ComplaintDashboard;
