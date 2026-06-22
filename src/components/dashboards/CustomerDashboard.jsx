import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Star,
  PackageCheck,
  AlertCircle,
  ArrowLeft,
  Users,
  FileText,
  BarChart3,
  Plus,
  Eye,
  Trash2,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp
} from 'lucide-react';
import { getRoleDisplayName } from '../utils/roleUtils';
import { getRolePermissions } from '../utils/customerPermissions';
import api from '../services/api';

const CustomerDashboard = ({ user }) => {
  const navigate = useNavigate();
  
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dashboard summary
  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.customerForms.getStatistics();
      setSummary(response);
    } catch (err) {
      console.error('Error fetching summary:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Check if user can create forms
  const canCreateForms = () => {
    const permissions = getRolePermissions(user?.role);
    return permissions.canCreate;
  };

  const cardItems = [
    {
      key: 'assessment',
      title: 'Customer Assessment',
      description: 'Schedule and manage customer assessments',
      icon: <ClipboardCheck className="h-8 w-8 text-blue-600" />,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      route: '/customer/assessment/dashboard',
      count: summary?.assessmentCount || 0
    },
    {
      key: 'satisfaction',
      title: 'Customer Satisfaction',
      description: 'Evaluate customer satisfaction surveys',
      icon: <Star className="h-8 w-8 text-green-600" />,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      route: '/customer/satisfaction/dashboard',
      count: summary?.satisfactionCount || 0
    },
    {
      key: 'return',
      title: 'Customer Returns',
      description: 'Track and manage customer return cases',
      icon: <PackageCheck className="h-8 w-8 text-orange-600" />,
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      textColor: 'text-orange-700',
      route: '/customer/return/dashboard',
      count: summary?.returnCount || 0
    },
    {
      key: 'complaint',
      title: 'Customer Complaints',
      description: 'Register and resolve customer complaints',
      icon: <AlertCircle className="h-8 w-8 text-red-600" />,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-700',
      route: '/customer/complaint/dashboard',
      count: summary?.complaintCount || 0
    }
  ];

  // Handle card click - navigate to specific dashboard
  const handleCardClick = (route) => {
    navigate(route);
  };

  // Handle create new form
  const handleCreateNew = (formType) => {
    if (!canCreateForms()) {
      alert('Only Quality Engineers can create new forms');
      return;
    }
    navigate(`/customer/${formType}/new`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
              <p className="text-gray-600">Manage all customer-related forms and assessments</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-gray-500">Role</div>
              <div className="font-semibold text-gray-900">
                {getRoleDisplayName(user?.role)}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Forms</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : summary?.totalForms || 0}
                </p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Customers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : summary?.uniqueCustomers || 0}
                </p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg. Satisfaction</p>
                <p className="text-2xl font-bold text-gray-900">
                  {summary?.satisfactionRate || 'N/A'}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Actions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? '...' : summary?.draftCount || 0}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Quick Access Cards */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cardItems.map((item) => (
            <div
              key={item.key}
              className={`${item.bgColor} border ${item.borderColor} rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
              onClick={() => handleCardClick(item.route)}
            >
              <div className="flex items-center justify-between mb-4">
                {item.icon}
                <span className="text-xs font-medium px-2 py-1 bg-white rounded-full">
                  {loading ? '...' : item.count} forms
                </span>
              </div>
              <h3 className={`text-lg font-semibold ${item.textColor} mb-2`}>
                {item.title}
              </h3>
              <p className="text-gray-600 text-sm mb-4">{item.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">
                  View Dashboard →
                </span>
                {canCreateForms() && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreateNew(item.key);
                    }}
                    className="text-xs font-medium px-3 py-1 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    + New
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">Recent Activity</h2>
        </div>
        <div className="p-6">
          <p className="text-gray-600 text-center">
            Click on any card above to view the specific dashboard
          </p>
          <div className="mt-4 text-sm text-gray-500">
            <p>• Only Quality Engineers can create new forms</p>
            <p>• Managers review submitted forms</p>
            <p>• HOD approves/rejects reviewed forms</p>
            <p>• CFT Team works on approved forms</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;