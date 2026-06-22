// src/pages/MasterDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { inspectionFormAPI, customersAPI } from '../services/api'; // ✅ Uncommented customersAPI
import AdminSidebar from './admin/AdminSidebar';
import UserManagement from './admin/user/UserManagement';
import CustomerManagement from './admin/CustomerManagement';
import { isMaster } from '../utils/roleUtils';
import RoleManagement from './admin/RoleManagement';
import FormsAnalytics from './admin/FormsAnalytics';
import AboutUs from './admin/AboutUs';
import LogoManagement from './admin/LogoManagement';
import ListManagement from './admin/ListManagement';
import LineManagement from '../forum/LineManagement';
import CustomerFormModal from './admin/user/CustomerFormModal';
import { FaBars } from 'react-icons/fa';
import { Avatar, Typography, Button, Snackbar, Alert, CircularProgress } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import qlogo from '../../assets/QsutraMXLOGOMainWhite.png';

const MasterDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();

  // Existing dashboard states
  const [pendingForms, setPendingForms] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [metrics, setMetrics] = useState({
    approvedToday: 0,
    avgApprovalTime: 0,
    qualityIssues: 0,
    complianceRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarVisible, setSidebarVisible] = useState(true);

  // Customer management states
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [notification, setNotification] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });

  // Logo states
  const [dynamicLogo, setDynamicLogo] = useState(null);
  const [logoLoading, setLogoLoading] = useState(true);

  // Fetch dynamic logo from backend
  useEffect(() => {
    const fetchDynamicLogo = async () => {
      try {
        const response = await fetch('https://complaint.hub.swajyot.co.in:9091/api/logo');
        if (response.ok) {
          const blob = await response.blob();
          const logoUrl = URL.createObjectURL(blob);
          setDynamicLogo(logoUrl);
        }
      } catch (err) {
        console.warn('Failed to load dynamic logo, using default:', err);
      } finally {
        setLogoLoading(false);
      }
    };

    fetchDynamicLogo();

    return () => {
      if (dynamicLogo) {
        URL.revokeObjectURL(dynamicLogo);
      }
    };
  }, [dynamicLogo]);

  // Fetch dashboard data on mount
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Default to user-management for MASTER role
  useEffect(() => {
    if (isMaster(user?.role)) {
      setActiveSection('user-management');
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const submittedForms = await inspectionFormAPI.getFormsByStatus('SUBMITTED');
      const allForms = await inspectionFormAPI.getAllForms();

      const sortedForms = [...allForms].sort((a, b) => {
        const dateA = a.reviewedAt || a.submittedAt || new Date(0);
        const dateB = b.reviewedAt || b.submittedAt || new Date(0);
        return new Date(dateB) - new Date(dateA);
      });

      setPendingForms(submittedForms);
      setRecentActivity(sortedForms.slice(0, 5));
      calculateMetrics(allForms);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = (forms) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const approvedToday = forms.filter(form => {
        if (!form.reviewedAt || form.status !== 'APPROVED') return false;
        const reviewDate = new Date(form.reviewedAt);
        reviewDate.setHours(0, 0, 0, 0);
        return reviewDate.getTime() === today.getTime();
      }).length;

      const approvedForms = forms.filter(form =>
        form.status === 'APPROVED' && form.submittedAt && form.reviewedAt
      );

      let totalApprovalTime = 0;
      approvedForms.forEach(form => {
        const submittedTime = new Date(form.submittedAt).getTime();
        const reviewedTime = new Date(form.reviewedAt).getTime();
        totalApprovalTime += (reviewedTime - submittedTime) / (1000 * 60 * 60);
      });

      const avgTime = approvedForms.length > 0
        ? (totalApprovalTime / approvedForms.length).toFixed(1)
        : 0;

      const qualityIssues = forms.filter(form => form.status === 'REJECTED').length;

      const decidedForms = forms.filter(form =>
        form.status === 'APPROVED' || form.status === 'REJECTED'
      );

      const complianceRate = decidedForms.length > 0
        ? ((decidedForms.length - qualityIssues) / decidedForms.length * 100).toFixed(1)
        : 100;

      setMetrics({
        approvedToday,
        avgApprovalTime: avgTime,
        qualityIssues,
        complianceRate
      });
    } catch (error) {
      console.error('Error calculating metrics:', error);
    }
  };

  // Notification helper
  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  // Customer form submission handler
  const handleCustomerSubmit = async (customerData) => {
    try {
      setCustomerLoading(true);
      
      if (editingCustomer) {
        await customersAPI.update(editingCustomer.id, customerData);
        showNotification('Customer updated successfully!');
      } else {
        await customersAPI.create(customerData);
        showNotification('Customer created successfully!');
      }
      
      setShowCustomerModal(false);
      setEditingCustomer(null);
      
      // Trigger refresh for CustomerManagement component
      if (activeSection === 'customer-management') {
        window.dispatchEvent(new CustomEvent('refreshCustomers'));
      }
      
    } catch (error) {
      console.error('Customer operation failed:', error);
      const errorMsg = error.response?.data?.message || error.message || 'Operation failed. Please try again.';
      showNotification(errorMsg, 'error');
    } finally {
      setCustomerLoading(false);
    }
  };

  // Open modal for creating customer
  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setShowCustomerModal(true);
  };

  // Open modal for editing customer
  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setShowCustomerModal(true);
  };

  // Handle customer deletion
  const handleDeleteCustomer = async (customerId) => {
    if (!window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) return;
    
    try {
      setCustomerLoading(true);
      await customersAPI.delete(customerId);
      showNotification('Customer deleted successfully!');
      
      if (activeSection === 'customer-management') {
        window.dispatchEvent(new CustomEvent('refreshCustomers'));
      }
    } catch (error) {
      console.error('Delete failed:', error);
      showNotification('Failed to delete customer: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setCustomerLoading(false);
    }
  };

  // Render content based on active section
  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <FormDashboard user={user} onLogout={onLogout} />;
      case 'logo-mgmt':
        return <LogoManagement />;
      case 'user-management':
        return isMaster(user?.role) ? <UserManagement /> : <FormDashboard user={user} onLogout={onLogout} />;
      case 'customer-management':
        return (
          <CustomerManagement
            user={user}
            onEdit={handleEditCustomer}
            onDelete={handleDeleteCustomer}
            onAdd={handleAddCustomer}
            loading={customerLoading}
          />
        );
      case 'list-mgmt':
        return <ListManagement />;
      case 'role-management':
        return <RoleManagement />;
      case 'about-us':
        return <AboutUs />;
      case 'forms-analytics':
        return <FormsAnalytics />;
      case 'line-management':
        return <LineManagement currentUser={user} />;
      default:
        return <FormDashboard user={user} onLogout={onLogout} />;
    }
  };

  // Utility functions
  const userDisplayName = (user?.name || user?.username || 'User')
    .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.|Miss|Shri|Smt)\s+/i, '');

  const profilePhotoUrl = user?.photoUrl || '';
  const userInitials = userDisplayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  const getRoleDisplayName = (role) => {
    const upperRole = role?.toUpperCase();
    const roles = {
      SHIFT_INCHARGE: 'Shift Incharge',
      QUALITY_ENGINEER: 'Quality Engineer',
      QUALITY_HOD: 'Quality HOD',
      MASTER: 'Administrator',
      OPERATOR: 'Shift Incharge',
      QA: 'Quality Manager',
      AVP: 'Quality HOD',
      ADMIN: 'Admin',
      MANAGER: 'Manager',
      QUALITY_ANALYST: 'Quality Analyst',
      PRODUCTION_SUPERVISOR: 'Production Supervisor',
      OPERATOR_POE: 'Operator POE',
      OPERATOR_EPE: 'Operator EPE',
      OPERATOR_BE: 'Operator BE',
      SITE_SUPERVISOR: 'Site Supervisor',
      HEAD_OPERATIONS: 'Head of Operations',
      INITIATOR: 'Initiator',
      CUSTOMER: 'Customer'
    };
    return roles[upperRole] || (role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : 'User');
  };

  const handleProfilePhotoError = (e) => {
    e.target.onerror = null;
    e.target.src = '';
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-background z-50 text-white shadow-md">
        <div className="max-w-full mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center">
            {/* Sidebar Toggle Button */}
            <button
              onClick={() => setSidebarVisible(!sidebarVisible)}
              className="mr-4 text-white hover:text-gray-200 focus:outline-none"
              title="Toggle Sidebar"
              aria-label="Toggle Sidebar"
            >
              <FaBars size={20} />
            </button>

            {/* Qsutra Logo */}
            <img
              src={qlogo}
              alt="Qsutra logo"
              className="w-23 h-8 mr-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white justify-center pt-1 pb-1 px-4 rounded">
              <img
                src={dynamicLogo || qlogo}
                alt="Company Logo"
                className="h-12 max-w-[160px] object-contain"
              />
            </div>

            {/* Avatar */}
            {profilePhotoUrl ? (
              <Avatar
                alt={userDisplayName}
                src={profilePhotoUrl}
                onError={handleProfilePhotoError}
                sx={{
                  width: 40,
                  height: 40,
                  border: '2px solid white'
                }}
              />
            ) : user?.id ? (
              <Avatar
                alt={userDisplayName}
                src={`/api/users/${user.id}/profile-photo`}
                onError={handleProfilePhotoError}
                sx={{
                  width: 40,
                  height: 40,
                  border: '2px solid white'
                }}
              />
            ) : (
              <Avatar
                alt={userDisplayName}
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: 'primary.main',
                  color: 'white',
                  border: '2px solid white',
                  fontWeight: 'bold'
                }}
              >
                {userInitials}
              </Avatar>
            )}

            <div className="flex flex-col mr-4 text-white">
              <Typography variant="body2" className="font-medium text-white">
                {userDisplayName}
              </Typography>
              <Typography variant="caption" className="text-white opacity-90">
                {getRoleDisplayName(user?.role)}
              </Typography>
            </div>

            <Button
              onClick={onLogout}
              variant="contained"
              color="error"
              size="small"
              startIcon={<LogoutIcon />}
              disabled={customerLoading}
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Body: Sidebar + Main */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar with smooth transition */}
        <div
          className={`bg-white shadow-md border-r overflow-hidden transition-all duration-500 ease-in-out ${
            sidebarVisible ? 'w-64 opacity-100' : 'w-0 opacity-0'
          }`}
        >
          <AdminSidebar
            user={user}
            onLogout={onLogout}
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            isCollapsed={!sidebarVisible}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 bg-gray-100">
          <DashboardLayout 
            title="Master Dashboard" 
            subtitle={
              activeSection === 'customer-management' 
                ? 'Manage customer records and relationships' 
                : 'Manage system users and their permissions'
            }
          >
            {(loading && activeSection !== 'customer-management') ? (
              <div className="flex justify-center items-center h-64">
                <CircularProgress size={48} className="text-blue-600" />
                <p className="text-gray-500 ml-4">Loading dashboard data...</p>
              </div>
            ) : customerLoading ? (
              <div className="flex justify-center items-center h-64">
                <CircularProgress size={48} className="text-blue-600" />
                <p className="text-gray-500 ml-4">Processing customer...</p>
              </div>
            ) : (
              renderContent()
            )}
          </DashboardLayout>
        </main>
      </div>

      {/* Customer Form Modal */}
      {showCustomerModal && (
        <CustomerFormModal
          onClose={() => {
            setShowCustomerModal(false);
            setEditingCustomer(null);
          }}
          onSubmit={handleCustomerSubmit}
          defaultValues={editingCustomer}
          isEdit={!!editingCustomer}
        />
      )}

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={() => setNotification(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setNotification(prev => ({ ...prev, open: false }))} 
          severity={notification.severity}
          variant="filled"
          sx={{ width: '100%' }}
          elevation={6}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default MasterDashboard;

// Dashboard Layout Component
export const DashboardLayout = ({ title, subtitle, children }) => {
  return (
    <div className="w-full">
      <h1 className="text-3xl font-semibold text-gray-900 text-left">{title}</h1>
      <p className="text-gray-600 mt-2 text-left">{subtitle}</p>
      <div className="mt-6 w-full">
        {children}
      </div>
    </div>
  );
};

// Placeholder for FormDashboard if not imported elsewhere
const FormDashboard = ({ user, onLogout }) => {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Welcome, {user?.firstName || 'User'}!</h2>
      <p className="text-gray-600">Select an option from the sidebar to get started.</p>
    </div>
  );
};