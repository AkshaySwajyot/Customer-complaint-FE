// src/components/UserManagement.jsx
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { 
  FaEdit, FaTrash, FaPlus, FaSearch, FaCheck, FaTimes, 
  FaUser, FaEnvelope, FaPhone, FaUsers
} from 'react-icons/fa';
import UserFormModal from './UserFormModal';
import ConfirmModal from './ConfirmModal';
import { userAPI } from '../userAPI';

const UserManagement = () => {
  // ========== STATE ==========
  const [allUsers, setAllUsers] = useState([]);
  const [searchAll, setSearchAll] = useState('');
  const [imageErrors, setImageErrors] = useState({});
  const [imageLoadAttempts, setImageLoadAttempts] = useState({});
  
  // User Form Modal State
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  
  // Common State
  const [confirmData, setConfirmData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_BASE = 'https://complaint.hub.swajyot.co.in:9091';

  // ========== EFFECTS ==========
  useEffect(() => {
    fetchUsers();
  }, []);

  // ========== MEMOIZED LISTS ==========
  // Only non-customer users
  const nonCustomerUsers = useMemo(() => 
    allUsers.filter(user => user.role?.toUpperCase() !== 'CUSTOMER'), 
    [allUsers]
  );

  // ========== API FUNCTIONS ==========
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await userAPI.getAll();
      setAllUsers(res.data || []);
    } catch (err) {
      setError('Failed to fetch users. Please try again.');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  });

  // ========== USER HANDLERS ==========
  const handleCreate = async (data) => {
    try {
      setError('');
      await userAPI.create(data);
      setShowForm(false);
      await fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to create user. Please check all required fields.';
      setError(msg);
      console.error('Error creating user:', err);
      throw err;
    }
  };

  const handleEdit = async (data) => {
    try {
      setError('');
      let payload = { ...data };
      if (payload.signature?.startsWith("image")) {
        payload.signature = payload.signature.split(',')[1];
      }
      if (payload.profilePhoto?.startsWith("image")) {
        payload.profilePhoto = payload.profilePhoto.split(',')[1];
      }
      await userAPI.update(editUser.id, payload);
      setShowForm(false);
      setEditUser(null);
      await fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to update user. Please check all required fields.';
      setError(msg);
      console.error('Error updating user:', err);
      throw err;
    }
  };

  const handleDelete = (user) => {
    setConfirmData({
      title: 'Delete User',
      message: `Are you sure you want to delete ${user.namePrefix || ''} ${user.firstName} ${user.lastName}? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          setError('');
          await userAPI.deleteUser(user.id);
          setConfirmData(null);
          await fetchUsers();
        } catch (err) {
          setError('Failed to delete user. Please try again.');
          console.error('Error deleting user:', err);
          setConfirmData(null);
        }
      },
      onCancel: () => setConfirmData(null),
    });
  };

  const handleToggle = (user) => {
    const isActive = user.active === true || user.active === 'true';
    setConfirmData({
      title: isActive ? 'Deactivate User' : 'Activate User',
      message: `Are you sure you want to ${isActive ? 'deactivate' : 'activate'} ${user.namePrefix || ''} ${user.firstName} ${user.lastName}?`,
      confirmText: isActive ? 'Deactivate' : 'Activate',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          setError('');
          await userAPI.toggleActive(user.id);
          setConfirmData(null);
          await fetchUsers();
        } catch (err) {
          setError('Failed to update user status.');
          console.error('Error toggling user status:', err);
          setConfirmData(null);
        }
      },
      onCancel: () => setConfirmData(null),
    });
  };

  // ========== UTILITIES ==========
  const filterUsers = (users, query) => {
    if (!query.trim()) return users;
    const searchLower = query.toLowerCase();
    return users.filter(user => {
      const fullName = `${user.namePrefix || ''} ${user.firstName || ''} ${user.lastName || ''}`.trim().toLowerCase();
      return (
        user.firstName?.toLowerCase().includes(searchLower) ||
        user.lastName?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.role?.toLowerCase().includes(searchLower) ||
        user.phone?.toLowerCase().includes(searchLower) ||
        user.userName?.toLowerCase().includes(searchLower) ||
        fullName.includes(searchLower)
      );
    });
  };

  const filteredAllUsers = useMemo(() => 
    filterUsers(nonCustomerUsers, searchAll), 
    [nonCustomerUsers, searchAll]
  );

  const getUserStatus = (user) => user.active === true || user.active === 'true';
  
  const formatUserName = (user) => {
    const parts = [];
    if (user.firstName) parts.push(user.firstName);
    if (user.lastName) parts.push(user.lastName);
    return parts.join(' ') || 'N/A';
  };

  // ✅ Memoized Profile Photo Component with Caching
  const ProfilePhoto = React.memo(({ userId, hasPhoto }) => {
    const [imgError, setImgError] = useState(!hasPhoto);
    const [imgLoading, setImgLoading] = useState(true);
    const imgRef = useRef();

    // Skip loading if no photo
    if (!hasPhoto || imgError) {
      return <FaUser className="text-blue-900 text-sm" />;
    }

    return (
      <>
        {imgLoading && (
          <div className="animate-pulse w-full h-full rounded-full bg-blue-200"></div>
        )}
        <img
          ref={imgRef}
          src={`${API_BASE}/api/users/${userId}/profile-photo`}
          alt="Profile"
          className={`w-8 h-8 rounded-full object-cover ${imgLoading ? 'hidden' : 'block'}`}
          onLoad={() => setImgLoading(false)}
          onError={() => {
            setImgError(true);
            setImgLoading(false);
          }}
          loading="lazy"
        />
      </>
    );
  });

  // ========== REUSABLE TABLE ROW ==========
  const UserTableRow = ({ user }) => {
    const hasProfilePhoto = !!user.profilePhotoPath;
    
    return (
      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
        <td className="border-b border-gray-100 px-4 py-2 align-middle text-center">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            getUserStatus(user) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {getUserStatus(user) ? 'Active' : 'Inactive'}
          </span>
        </td>
        
        <td className="border-b border-gray-100 px-4 py-2 align-middle text-center">
          <div className="flex items-center justify-center space-x-2">
            <button
              onClick={() => { setEditUser(user); setShowForm(true); }}
              className="text-blue-800 hover:text-blue-900 p-1 rounded transition-colors"
              title="Edit"
              disabled={loading}
            >
              <FaEdit />
            </button>
            <button
              onClick={() => handleToggle(user)}
              className={`p-1 rounded transition-colors ${
                getUserStatus(user) ? 'text-red-500 hover:text-red-700' : 'text-green-500 hover:text-green-700'
              }`}
              title={getUserStatus(user) ? 'Deactivate' : 'Activate'}
              disabled={loading}
            >
              {getUserStatus(user) ? <FaTimes /> : <FaCheck />}
            </button>
            <button
              onClick={() => handleDelete(user)}
              className="text-red-600 hover:text-red-800 p-1 rounded transition-colors"
              title="Delete"
              disabled={loading}
            >
              <FaTrash />
            </button>
          </div>
        </td>
        
        <td className="border-b border-gray-100 px-4 py-2 align-middle text-left">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3 overflow-hidden">
              <ProfilePhoto userId={user.id} hasPhoto={hasProfilePhoto} />
            </div>
            <span className="font-medium text-gray-900 max-w-[150px] truncate cursor-help" title={formatUserName(user)}>
              {formatUserName(user)}
            </span>
          </div>
        </td>
        
        <td className="border-b border-gray-100 px-4 py-2 text-gray-700 text-left">
          {user.userName || user.username || 'N/A'}
        </td>
        
        <td className="border-b border-gray-100 px-4 py-2 align-middle text-left">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-900">
            {user.role}
          </span>
        </td>
        
        <td className="border-b border-gray-100 px-4 py-2 align-middle text-left">
          <div className="flex items-center text-gray-700 max-w-[200px] truncate cursor-help" title={user.email}>
            <FaEnvelope className="text-gray-400 mr-2 text-sm shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
        </td>
        
        <td className="border-b border-gray-100 px-4 py-2 align-middle text-left">
          <div className="flex items-center text-gray-700 max-w-[120px] truncate">
            <FaPhone className="text-gray-400 mr-2 text-sm" />
            <span className="truncate" title={user.phone || 'N/A'}>
              {user.phone || 'N/A'}
            </span>
          </div>
        </td>
      </tr>
    );
  };

  // ========== REUSABLE TABLE COMPONENT ==========
  const UsersTable = ({ title, icon, users, searchQuery, onSearchChange, emptyMessage }) => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800 flex items-center">
          {icon}
          <span className="ml-2">{title}</span>
          <span className="ml-2 text-sm font-normal text-gray-500">({users.length})</span>
        </h2>
        <div className="relative w-64">
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all text-sm"
            placeholder={`Search ${title.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={loading}
          />
          <FaSearch className="absolute top-2.5 left-3 text-gray-400 text-sm" />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="border-b border-gray-200 px-4 py-2 text-center text-xs font-medium text-gray-700 uppercase">Status</th>
              <th className="border-b border-gray-200 px-4 py-2 text-center text-xs font-medium text-gray-700 uppercase">Actions</th>
              <th className="border-b border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Name</th>
              <th className="border-b border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Username</th>
              <th className="border-b border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Role</th>
              <th className="border-b border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Email</th>
              <th className="border-b border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Mobile</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  {emptyMessage || (searchQuery ? 'No results found.' : 'No data available.')}
                </td>
              </tr>
            ) : (
              users.map(user => <UserTableRow key={user.id} user={user} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ========== MAIN RENDER ==========
  return (
    <div className="p-6 bg-white shadow-lg rounded-lg">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <FaUsers className="mr-3 text-blue-900" />
            User Management
          </h1>
          <p className="text-gray-600 mt-1">Manage system users and their permissions</p>
        </div>
        <button
          onClick={() => {
            setEditUser(null);
            setShowForm(true);
          }}
          className="bg-blue-800 hover:bg-blue-900 text-white px-4 py-2 rounded-lg flex items-center transition-colors font-medium disabled:opacity-50"
          disabled={loading}
        >
          <FaPlus className="mr-2" /> Add User
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          <div className="flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">
              <FaTimes />
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
          <p className="mt-2 text-gray-600">Loading users...</p>
        </div>
      ) : (
        <UsersTable
          title="All Users"
          icon={<FaUsers className="text-blue-900" />}
          users={filteredAllUsers}
          searchQuery={searchAll}
          onSearchChange={setSearchAll}
          emptyMessage={searchAll ? 'No users found matching your search.' : 'No users found.'}
        />
      )}

      {/* ========== MODALS ========== */}
      
      {/* User Form Modal */}
      {showForm && (
        <UserFormModal
          isOpen={showForm}
          isEdit={!!editUser}
          defaultValues={editUser}
          loading={loading}
          onClose={() => {
            setShowForm(false);
            setEditUser(null);
            setError('');
          }}
          onSubmit={editUser ? handleEdit : handleCreate}
        />
      )}

      {/* Confirm Modal */}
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

export default UserManagement;