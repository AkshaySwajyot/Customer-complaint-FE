// src/components/CustomerManagement.jsx
import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { 
  FaEdit, FaTrash, FaPlus, FaSearch, FaCheck, FaTimes, 
  FaUser, FaEnvelope, FaPhone, FaBuilding, FaArrowLeft
} from 'react-icons/fa';
import CustomerFormModal from './user/CustomerFormModal';
import ConfirmModal from './user/ConfirmModal';
import { userAPI } from './userAPI';

// ✅ Use environment variable for API base URL
const API_BASE = import.meta.env.VITE_API_BASE || 'https://complaint.hub.swajyot.co.in:9091';

// ✅ Image cache to prevent repeated requests
const imageCache = new Map();

const CustomerManagement = ({ onBack }) => {
  // ========== STATE ==========
  const [allUsers, setAllUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [confirmData, setConfirmData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadedImages, setLoadedImages] = useState({});
  const [imageErrors, setImageErrors] = useState({});
  const observerRef = useRef(null);

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchUsers();
    
    // Cleanup observer on unmount
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  // ========== MEMOIZED LISTS ==========
  const customers = useMemo(() => 
    allUsers.filter(user => user.role?.toUpperCase() === 'CUSTOMER'), 
    [allUsers]
  );

  const filteredCustomers = useMemo(() => {
    if (!searchQuery.trim()) return customers;
    const searchLower = searchQuery.toLowerCase();
    return customers.filter(customer => {
      const fullName = `${customer.namePrefix || ''} ${customer.firstName || ''} ${customer.lastName || ''}`.trim().toLowerCase();
      return (
        customer.firstName?.toLowerCase().includes(searchLower) ||
        customer.lastName?.toLowerCase().includes(searchLower) ||
        customer.email?.toLowerCase().includes(searchLower) ||
        customer.phone?.toLowerCase().includes(searchLower) ||
        customer.userName?.toLowerCase().includes(searchLower) ||
        fullName.includes(searchLower) ||
        customer.customerId?.toLowerCase().includes(searchLower) ||
        customer.address?.toLowerCase().includes(searchLower)
      );
    });
  }, [customers, searchQuery]);

  // ========== API FUNCTIONS ==========
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await userAPI.getAll();
      setAllUsers(res.data || []);
    } catch (err) {
      setError('Failed to fetch customers. Please try again.');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  // ========== CUSTOMER HANDLERS ==========
  const handleCustomerSubmit = async (customerData) => {
    try {
      setLoading(true);
      setError('');
      
      let payload = { ...customerData };
      
      if (payload.signature?.startsWith('data:image')) {
        payload.signature = payload.signature.split(',')[1];
      }
      if (payload.profilePhoto?.startsWith('data:image')) {
        payload.profilePhoto = payload.profilePhoto.split(',')[1];
      }

      if (editingCustomer) {
        await userAPI.update(editingCustomer.id, payload);
      } else {
        await userAPI.create(payload);
      }

      setShowCustomerForm(false);
      setEditingCustomer(null);
      await fetchUsers();
      
    } catch (err) {
      const message = err.response?.data?.message || err.message || `Failed to ${editingCustomer ? 'update' : 'create'} customer`;
      setError(message);
      console.error('Customer operation error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = () => {
    setEditingCustomer(null);
    setShowCustomerForm(true);
  };

  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setShowCustomerForm(true);
  };

  const handleDeleteCustomer = (customer) => {
    setConfirmData({
      title: 'Delete Customer',
      message: `Are you sure you want to delete ${formatUserName(customer)}? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          setError('');
          await userAPI.delete(customer.id);
          setConfirmData(null);
          await fetchUsers();
        } catch (err) {
          const message = err.response?.data?.message || err.message || 'Failed to delete customer';
          setError(message);
          console.error('Error deleting customer:', err);
          setConfirmData(null);
        }
      },
      onCancel: () => setConfirmData(null),
    });
  };

  const handleToggleCustomer = (customer) => {
    const isActive = getUserStatus(customer);
    setConfirmData({
      title: isActive ? 'Deactivate Customer' : 'Activate Customer',
      message: `Are you sure you want to ${isActive ? 'deactivate' : 'activate'} ${formatUserName(customer)}?`,
      confirmText: isActive ? 'Deactivate' : 'Activate',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          setError('');
          await userAPI.toggleActive(customer.id);
          setConfirmData(null);
          await fetchUsers();
        } catch (err) {
          const message = err.response?.data?.message || err.message || 'Failed to update customer status';
          setError(message);
          console.error('Error toggling customer:', err);
          setConfirmData(null);
        }
      },
      onCancel: () => setConfirmData(null),
    });
  };

  // ========== UTILITIES ==========
  const getUserStatus = (user) => user.active === true || user.active === 'true';
  
  const formatUserName = (user) => {
    const parts = [];
    if (user.firstName) parts.push(user.firstName);
    if (user.lastName) parts.push(user.lastName);
    return parts.join(' ') || 'N/A';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  // ✅ Optimized Profile Photo Component with Intersection Observer
  const OptimizedProfilePhoto = ({ userId, hasPhoto }) => {
    const [imgError, setImgError] = useState(imageErrors[userId] || !hasPhoto);
    const [isLoaded, setIsLoaded] = useState(loadedImages[userId] || false);
    const [shouldLoad, setShouldLoad] = useState(false);
    const imgRef = useRef();

    // Check cache first
    useEffect(() => {
      if (imageCache.has(userId)) {
        setIsLoaded(true);
        setShouldLoad(true);
      }
    }, [userId]);

    // Setup intersection observer
    useEffect(() => {
      if (!hasPhoto || imgError || isLoaded) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              setShouldLoad(true);
              observer.disconnect();
            }
          });
        },
        { rootMargin: '100px' }
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => observer.disconnect();
    }, [hasPhoto, imgError, isLoaded, userId]);

    // Load image when shouldLoad becomes true
    useEffect(() => {
      if (!shouldLoad || imgError || isLoaded || !hasPhoto) return;

      const img = new Image();
      img.src = `${API_BASE}/api/users/${userId}/profile-photo`;
      
      img.onload = () => {
        imageCache.set(userId, img.src);
        setIsLoaded(true);
        setLoadedImages(prev => ({ ...prev, [userId]: true }));
      };
      
      img.onerror = () => {
        setImgError(true);
        setImageErrors(prev => ({ ...prev, [userId]: true }));
      };
    }, [shouldLoad, userId, hasPhoto, imgError, isLoaded]);

    if (!hasPhoto || imgError) {
      return <FaUser className="text-blue-900 text-lg" />;
    }

    return (
      <div ref={imgRef} className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center overflow-hidden">
        {!isLoaded ? (
          <div className="animate-pulse w-full h-full rounded-full bg-blue-200"></div>
        ) : (
          <img
            src={`${API_BASE}/api/users/${userId}/profile-photo`}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover"
            loading="lazy"
          />
        )}
      </div>
    );
  };

  // ========== TABLE ROW COMPONENT ==========
  const CustomerRow = React.memo(({ customer }) => (
    <tr className="hover:bg-gray-50 transition-colors border-b border-gray-100">
      <td className="px-4 py-3 align-middle text-center">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          getUserStatus(customer) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {getUserStatus(customer) ? 'Active' : 'Inactive'}
        </span>
       </td>
      <td className="px-4 py-3 align-middle text-center">
        <div className="flex items-center justify-center space-x-2">
          <button
            onClick={() => handleEditCustomer(customer)}
            className="text-blue-800 hover:text-blue-900 p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
            title="Edit"
            disabled={loading}
          >
            <FaEdit />
          </button>
          <button
            onClick={() => handleToggleCustomer(customer)}
            className={`p-1.5 rounded-lg transition-colors ${
              getUserStatus(customer) 
                ? 'text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100' 
                : 'text-green-600 hover:text-green-800 bg-green-50 hover:bg-green-100'
            }`}
            title={getUserStatus(customer) ? 'Deactivate' : 'Activate'}
            disabled={loading}
          >
            {getUserStatus(customer) ? <FaTimes /> : <FaCheck />}
          </button>
          <button
            onClick={() => handleDeleteCustomer(customer)}
            className="text-red-600 hover:text-red-800 p-1.5 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"
            title="Delete"
            disabled={loading}
          >
            <FaTrash />
          </button>
        </div>
       </td>
      <td className="px-4 py-3 align-middle">
        <div className="flex items-center">
          <OptimizedProfilePhoto 
            userId={customer.id} 
            hasPhoto={!!customer.profilePhotoPath}
          />
          <span className="font-semibold text-gray-900 ml-3">{formatUserName(customer)}</span>
        </div>
       </td>
      <td className="px-4 py-3 align-middle text-gray-700 max-w-[200px] truncate" title={customer.email}>
        <div className="flex items-center">
          <FaEnvelope className="text-gray-400 mr-2 text-sm" />
          <span className="truncate">{customer.email}</span>
        </div>
       </td>
      <td className="px-4 py-3 align-middle text-gray-700">
        <div className="flex items-center">
          <FaPhone className="text-gray-400 mr-2 text-sm" />
          <span>{customer.phone || 'N/A'}</span>
        </div>
       </td>
      <td className="px-4 py-3 align-middle text-gray-700 text-center">
        {formatDate(customer.createdAt || customer.registeredDate)}
       </td>
     </tr>
  ));

  // ========== MAIN RENDER ==========
  return (
    <div className="p-6 bg-white shadow-lg rounded-lg animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 pb-4 border-b border-gray-200 gap-4">
        <div className="flex items-center">
          {onBack && (
            <button
              onClick={onBack}
              className="mr-4 p-2 text-gray-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
              title="Back to User Management"
              disabled={loading}
            >
              <FaArrowLeft className="text-lg" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaBuilding className="mr-3 text-blue-900" />
              Customer Management
            </h1>
            <p className="text-gray-600 mt-1">View and manage all customer accounts with detailed information</p>
          </div>
        </div>
        <button
          onClick={handleAddCustomer}
          className="bg-blue-800 hover:bg-blue-900 text-white px-5 py-2.5 rounded-lg flex items-center transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          <FaPlus className="mr-2" /> Add New Customer
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 ml-4">
            <FaTimes />
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
          <p className="mt-2 text-gray-600">Loading customers...</p>
        </div>
      ) : (
        <>
          {/* Search */}
          <div className="mb-4 flex justify-end">
            <div className="relative w-72">
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all text-sm"
                placeholder="Search customers by name, email, ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={loading}
              />
              <FaSearch className="absolute top-2.5 left-3 text-gray-400 text-sm" />
            </div>
          </div>

          {/* Customer Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">Actions</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase">Phone</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-700 uppercase">Registered</th>
                 </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      {searchQuery ? 'No customers found matching your search.' : 'No customers found.'}
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map(customer => <CustomerRow key={customer.id} customer={customer} />)
                )}
              </tbody>
            </table>
          </div>

          {/* Quick Stats */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <FaCheck className="text-green-700" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Customers</p>
                <p className="text-lg font-bold text-green-800">
                  {filteredCustomers.filter(c => getUserStatus(c)).length}
                </p>
              </div>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                <FaTimes className="text-red-700" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Inactive Customers</p>
                <p className="text-lg font-bold text-red-800">
                  {filteredCustomers.filter(c => !getUserStatus(c)).length}
                </p>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <FaBuilding className="text-blue-700" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Customers</p>
                <p className="text-lg font-bold text-blue-800">{filteredCustomers.length}</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ========== MODALS ========== */}
      {showCustomerForm && (
        <CustomerFormModal
          isOpen={showCustomerForm}
          isEdit={!!editingCustomer}
          defaultValues={editingCustomer}
          loading={loading}
          onClose={() => {
            setShowCustomerForm(false);
            setEditingCustomer(null);
            setError('');
          }}
          onSubmit={handleCustomerSubmit}
          apiBaseUrl={API_BASE}
        />
      )}

      {confirmData && (
        <ConfirmModal
          isOpen={!!confirmData}
          title={confirmData.title}
          message={confirmData.message}
          confirmText={confirmData.confirmText}
          cancelText={confirmData.cancelText}
          confirmVariant={confirmData.title.includes('Delete') || confirmData.title.includes('Deactivate') ? 'danger' : 'primary'}
          loading={loading}
          onConfirm={confirmData.onConfirm}
          onCancel={confirmData.onCancel}
        />
      )}
    </div>
  );
};

export default CustomerManagement;