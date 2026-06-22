import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search, Eye, MessageCircleMore, Trash2,
  FileText, AlertCircle, Plus,
  ChevronLeft, Clock, CheckCircle, XCircle
} from 'lucide-react';
import { getRoleDisplayName } from '../../utils/roleUtils';
import { getRolePermissions, canPerformAction } from '../../utils/customerPermissions';
import api from '../../services/api';
import Drawer from '../../Drawer';
import ForumThreadView from '../../forum/ForumThreadView';

const SatisfactionDashboard = ({ user }) => {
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
    under_review: 0,
    approved: 0,
    rejected: 0,
    in_progress: 0,
    completed: 0
  });

  const [forumDrawerOpen, setForumDrawerOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [selectedFormId, setSelectedFormId] = useState(null);

  const [customerEmail, setCustomerEmail] = useState(null);
  const [isCustomerView, setIsCustomerView] = useState(false);

  const userPermissions = getRolePermissions(user?.role);
  const canCreateForm = userPermissions.canCreate;

  const fetchForms = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const path = window.location.pathname;
      const token = path.split('/').pop();
      const isCustomerView = token && token.startsWith('sat_');

      let forms = [];

      if (isCustomerView) {
        console.log('📧 Customer view detected with token:', token);

        const validationResponse = await api.client.get(`/api/customer-forms/validate-token/${token}`);

        if (validationResponse.data && validationResponse.data.valid) {
          const customerEmail = validationResponse.data.customerEmail;
          const customerName = validationResponse.data.customerName;

          console.log(`👤 Customer: ${customerName} (${customerEmail})`);

          const formsResponse = await api.client.get(`/api/customer-forms/customer/${encodeURIComponent(customerEmail)}`);
          forms = formsResponse.data || [];

          setIsCustomerView(true);
          setCustomerEmail(customerEmail);
        } else {
          setError('Invalid or expired link');
          setLoading(false);
          return;
        }
      } else {
        console.log('👨‍💼 Creator view for user:', user?.email, 'Role:', user?.role);

        if (user?.role === 'QUALITY_ENGINEER' || user?.role === 'ADMIN') {
          const createdByResponse = await api.client.get(`/api/customer-forms/created-by/${encodeURIComponent(user.email)}`);
          forms = createdByResponse.data || [];
          console.log(`📋 Found ${forms.length} forms created by ${user.email}`);
        } else {
          const typeResponse = await api.customerForms.getFormsByType('satisfaction');
          forms = typeResponse || [];
        }

        setIsCustomerView(false);
        setCustomerEmail(null);
      }

      if (!Array.isArray(forms)) {
        forms = [];
      }
      forms = [...forms].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setForms(forms);

      const newStats = {
        total: forms.length,
        draft: forms.filter(f => f.status === 'draft').length,
        submitted: forms.filter(f => f.status === 'submitted').length,
        under_review: forms.filter(f => f.status === 'under_review').length,
        approved: forms.filter(f => f.status === 'approved').length,
        rejected: forms.filter(f => f.status === 'rejected').length,
        in_progress: forms.filter(f => f.status === 'in_progress').length,
        completed: forms.filter(f => f.status === 'completed').length
      };

      setStats(newStats);

      let filtered = forms;

      if (statusFilter !== 'all') {
        filtered = filtered.filter(form => form.status === statusFilter);
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(form =>
          (form.customerName && form.customerName.toLowerCase().includes(q)) ||
          (form.customerEmail && form.customerEmail.toLowerCase().includes(q)) ||
          (form.companyName && form.companyName.toLowerCase().includes(q)) ||
          (form.createdBy && form.createdBy.toLowerCase().includes(q)) ||
          (form.id && form.id.toString().includes(q))
        );
      }

      setFilteredForms(filtered);
    } catch (err) {
      console.error('Error fetching satisfaction forms:', err);
      setError('Failed to load satisfaction forms');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, user]);

  useEffect(() => {
    fetchForms();
  }, [fetchForms]);

  const handleStatusFilter = (newStatus) => {
    setStatusFilter(newStatus);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleViewForm = (form) => {
    navigate(`/customer/satisfaction/preview/${form.id}`);
  };

  const handleOpenChatForum = (form) => {
    const groupId = `CF-${form.id}`;
    setSelectedGroupId(groupId);
    setSelectedFormId(form.id);
    setForumDrawerOpen(true);
  };

  const handleDeleteForm = async (form) => {
    if (!canPerformAction(user, form, 'delete')) {
      alert('You do not have permission to delete this form');
      return;
    }

    if (window.confirm('Are you sure you want to delete this satisfaction form?')) {
      try {
        await api.customerForms.deleteForm(form.id);
        fetchForms();
        alert('Form deleted successfully');
      } catch (err) {
        alert('Error deleting form');
      }
    }
  };

  const handleCreateNew = () => {
    const permissions = getRolePermissions(user.role);
    if (!permissions.canCreate) {
      alert('Only Quality Engineers can create new forms');
      return;
    }
    navigate('/customer/satisfaction/new');
  };

  const getStatusConfig = (status) => {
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
      under_review: {
        color: 'bg-purple-100/80 text-purple-800 ring-purple-200',
        icon: <AlertCircle className="h-3 w-3" />,
        label: 'Under Review'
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
        color: 'bg-indigo-100/80 text-indigo-800 ring-indigo-200',
        icon: <Clock className="h-3 w-3" />,
        label: 'In Progress'
      },
      completed: {
        color: 'bg-emerald-100/80 text-emerald-800 ring-emerald-200',
        icon: <CheckCircle className="h-3 w-3" />,
        label: 'Completed'
      }
    };

    return statusConfig[status] || {
      color: 'bg-gray-100/80 text-gray-800 ring-gray-200',
      icon: null,
      label: status || 'Unknown'
    };
  };

  const StatusBadge = ({ status }) => {
    const config = getStatusConfig(status);

    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${config.color}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-3xl border border-white/70 bg-white/70 p-6 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`rounded-2xl p-4 transition-transform duration-300 group-hover:scale-110 ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60">
        <div className="rounded-3xl border border-white/70 bg-white/70 px-10 py-8 text-center shadow-lg backdrop-blur-xl">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-b-blue-600" />
          <p className="mt-5 text-sm font-medium text-slate-600">Loading satisfaction forms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 overflow-hidden rounded-[2rem] border border-white/70 bg-white/70 p-6 shadow-sm backdrop-blur-xl">
          <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <button
                onClick={() => navigate('/customer/dashboard')}
                className="rounded-2xl bg-white/80 p-3 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:-translate-x-0.5 hover:bg-blue-50 hover:text-blue-700"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div>
                <div className="mb-2 inline-flex items-center rounded-full bg-blue-100/70 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                  Customer Feedback
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Customer Satisfaction Dashboard
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage customer satisfaction forms with a clean and simple view.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="rounded-2xl border border-slate-200 bg-white/75 px-4 py-3 text-left shadow-sm sm:text-right">
                <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Role</div>
                <div className="text-sm font-bold text-slate-900">
                  {getRoleDisplayName(user?.role)}
                </div>
              </div>

              {canCreateForm && (
                <button
                  onClick={handleCreateNew}
                  className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Satisfaction Form
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Forms"
              value={stats.total}
              icon={<FileText className="h-6 w-6 text-blue-600" />}
              color="bg-blue-50"
              onClick={() => handleStatusFilter('all')}
            />
            <StatCard
              title="Pending Review"
              value={stats.submitted + stats.under_review}
              icon={<AlertCircle className="h-6 w-6 text-orange-600" />}
              color="bg-orange-50"
              onClick={() => handleStatusFilter('submitted')}
            />
            <StatCard
              title="In Progress"
              value={stats.in_progress}
              icon={<Clock className="h-6 w-6 text-indigo-600" />}
              color="bg-indigo-50"
              onClick={() => handleStatusFilter('in_progress')}
            />
            <StatCard
              title="Completed"
              value={stats.completed}
              icon={<CheckCircle className="h-6 w-6 text-green-600" />}
              color="bg-green-50"
              onClick={() => handleStatusFilter('completed')}
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-3xl border border-red-200 bg-red-50/80 p-4 shadow-sm backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-red-100 p-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <p className="text-sm font-medium text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 shadow-sm backdrop-blur-xl">
          <div className="border-b border-slate-200/70 p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleStatusFilter('all')}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${statusFilter === 'all'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                      : 'bg-white/70 text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-700'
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
                      className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition-all ${statusFilter === status
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                          : 'bg-white/70 text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                    >
                      {status.replace('_', ' ')} ({count})
                    </button>
                  ))}
              </div>

              <div className="relative w-full xl:w-80">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search customer, email, company, ID..."
                  className="w-full rounded-2xl border border-slate-200 bg-white/80 py-3 pl-11 pr-4 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            {filteredForms.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100">
                  <FileText className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {searchQuery ? 'No matching forms found' : 'No forms found'}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {searchQuery
                    ? 'Try searching with a different customer name, email, company, or ID.'
                    : 'Create your first satisfaction form using the button above.'}
                </p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-200/70">
                <thead className="bg-slate-100/70">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      ID & Customer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Company
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Created
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200/70 bg-white/40">
                  {filteredForms.map((form) => (
                    <tr key={form.id} className="transition-colors hover:bg-blue-50/60">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-sm font-bold text-blue-700">
                            #{form.id}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900">
                              {form.customerName || 'No customer name'}
                            </div>
                            <div className="mt-1 text-xs text-slate-500">
                              Created by: {form.createdBy || 'Unknown'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="text-sm font-medium text-slate-800">
                          {form.customerEmail || '-'}
                        </div>
                        {form.customerEmail === customerEmail && isCustomerView && (
                          <span className="mt-2 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 ring-1 ring-green-200">
                            Yours
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <div className="text-sm font-medium text-slate-800">
                          {form.companyName || 'No company'}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <StatusBadge status={form.status} />
                      </td>

                      <td className="px-6 py-5">
                        <div className="text-sm font-semibold text-slate-800">
                          {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : '-'}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {form.createdAt
                            ? new Date(form.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                            : ''}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewForm(form)}
                            className="rounded-xl p-2 text-blue-600 transition hover:bg-blue-100 hover:text-blue-800"
                            title="View"
                          >
                            <Eye className="h-5 w-5" />
                          </button>

                          <button
                            onClick={() => handleOpenChatForum(form)}
                            className="rounded-xl p-2 text-indigo-600 transition hover:bg-indigo-100 hover:text-indigo-800"
                            title="Discussion Forum"
                          >
                            <MessageCircleMore className="h-5 w-5" />
                          </button>

                          {canPerformAction(user, form, 'delete') && (
                            <button
                              onClick={() => handleDeleteForm(form)}
                              className="rounded-xl p-2 text-red-600 transition hover:bg-red-100 hover:text-red-800"
                              title="Delete"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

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
              groupName={`Satisfaction Discussion - ${selectedFormId}`}
              compactMode={true}
              hideHeader={true}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default SatisfactionDashboard;
