// roleUtils.js - Centralized role management utilities

/**
 * Helper function to normalize role names for backward compatibility
 * @param {string} role - The role to normalize
 * @returns {string} - Normalized role name
 */
export const normalizeRole = (role) => {
  if (!role) return null;
  
  const upperRole = role.toUpperCase();
  
  // Handle both old and new role names
  switch (upperRole) {
    case 'SHIFT_INCHARGE':
    case 'SHIFT_ENGINEER':
      return 'SHIFT_ENGINEER';
    case 'QUALITY_ENGINEER':
    case 'QUALITY_MANAGER':
      return 'QUALITY_MANAGER';
    case 'QUALITY_HOD':
      return 'QUALITY_HOD';
    case 'MASTER':
      return 'MASTER';
    case 'MANAGER':
      return 'MANAGER';
    case 'ADMIN':
      return 'ADMIN';
    case 'USER':
      return 'USER';
    case 'INITIATOR':
      return 'INITIATOR';
    case 'HOD':
      return 'HOD';
    case 'HEAD_OPERATIONS':
      return 'HEAD_OPERATIONS';
    case 'HEAD_MECH_MAINTENANCE':
      return 'HEAD_MECH_MAINTENANCE';
    case 'PLANT_HOD':
      return 'PLANT_HOD';
    default:
      return upperRole;
  }
};

/**
 * Get display name for role
 * @param {string} role - The role to get display name for
 * @returns {string} - User-friendly role display name
 */
export const getRoleDisplayName = (role) => {
  const normalizedRole = normalizeRole(role);
  
  switch (normalizedRole) {
    case 'SHIFT_ENGINEER':
      return 'Shift Engineer';
    case 'QUALITY_MANAGER':
      return 'Quality Manager';
    case 'QUALITY_HOD':
      return 'Quality HOD';
    case 'MASTER':
      return 'Master';
    case 'MANAGER':
      return 'Manager';
    case 'ADMIN':
      return 'Admin';
    case 'USER':
      return 'User';
    case 'INITIATOR':
      return 'Initiator';
    case 'HOD':
      return 'HOD';
    case 'HEAD_OPERATIONS':
      return 'Head Operations';
    case 'HEAD_MECH_MAINTENANCE':
      return 'Head Mech. Maintenance';
    case 'PLANT_HOD':
      return 'Plant HOD';
    // Fallback for old role names
    case 'SHIFT_INCHARGE':
      return 'Shift Engineer';
    case 'QUALITY_ENGINEER':
      return 'Quality Manager';
    default:
      return role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : 'User';
  }
};

/**
 * Role checking utilities with backward compatibility
 */
export const isOperator = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'SHIFT_ENGINEER' || role === 'operator';
};

export const isQA = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'QUALITY_MANAGER' || role === 'qa';
};

export const isAVP = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'QUALITY_HOD' || role === 'avp';
};

export const isMaster = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'MASTER' || role === 'master';
};

export const isManager = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'MANAGER' || role === 'manager';
};

export const isAdmin = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'ADMIN' || role === 'admin';
};

export const isUser = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'USER' || role === 'user';
};

export const isPlantHOD = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'PLANT_HOD' || role === 'plant_hod';
};

export const isHeadOperations = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'HEAD_OPERATIONS' || role === 'head_operations';
};

export const isHeadMechMaintenance = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'HEAD_MECH_MAINTENANCE' || role === 'head_mech_maintenance';
};

export const isInitiator = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'INITIATOR' || role === 'initiator';
};

export const isHOD = (role) => {
  const normalizedRole = normalizeRole(role);
  return normalizedRole === 'HOD' || role === 'hod';
};

/**
 * Get dashboard path based on user role
 * @param {object} user - User object with role property
 * @returns {string} - Dashboard path
 */
/**
 * Get dashboard path based on user role AND department
 * @param {object} user - User object with role and department properties
 * @returns {string} - Dashboard path
 */
export const getDashboardPath = (user) => {
  if (!user) return '/';

  // Extract role and department (handle both string and object formats)
  const rawRole = typeof user === 'string' ? user : (user?.role || user);
  const rawDept = user?.department;

  // Normalize role
  const normalizedRole = normalizeRole(
    typeof rawRole === 'object' ? (rawRole?.name || '') : (rawRole || '')
  );

  // Normalize department (use displayName if object, else use as-is)
  const normalizedDept = typeof rawDept === 'object' 
    ? (rawDept?.displayName || rawDept?.name || '').toUpperCase()
    : (rawDept || '').toUpperCase();

  // Admins always go to main dashboard
  if (normalizedRole === 'ADMIN' || normalizedRole === 'ADMIN') {
    return '/dashboard';
  }
  if (normalizedRole === 'MASTER' || normalizedRole === 'MASTER') {
    return '/master';
  }

  // Department-specific dashboards (case-insensitive match)
  if (normalizedDept.includes('IN-PROCESS') || normalizedDept === 'IP') {
    return '/dashboard/renewsys';
  }
  if (normalizedDept.includes('FINISHED GOODS') || normalizedDept === 'FG') {
    return '/dashboard/fg';
  }
  if (normalizedDept.includes('PROCESS AUDIT') || normalizedDept === 'PA') {
    return '/dashboard/pa';
  }

  // Legacy role-based routing (for backward compatibility)
  if (normalizedRole === 'SHIFT_ENGINEER') return '/operator';
  if (normalizedRole === 'QUALITY_MANAGER') return '/qa';
  if (normalizedRole === 'QUALITY_HOD') return '/avp';
  if (normalizedRole === 'MANAGER') return '/manager';

  // Default fallback
  return '/dashboard';
};

/**
 * All available roles for dropdowns and forms
 */
export const ALL_ROLES = [
  'SHIFT_ENGINEER',
  'QUALITY_MANAGER',
  'QUALITY_HOD',
  'MASTER',
  'MANAGER',
  'ADMIN',
  'USER',
  'INITIATOR',
  'HOD',
  'HEAD_OPERATIONS',
  'HEAD_MECH_MAINTENANCE',
  'PLANT_HOD'
];

/**
 * Role mapping for login form options
 */
export const LOGIN_ROLE_OPTIONS = [
  // { value: 'operator', label: 'Shift Engineer', role: 'SHIFT_ENGINEER' },
  // { value: 'qa', label: 'Quality Manager', role: 'QUALITY_MANAGER' },
  // { value: 'avp', label: 'Quality HOD', role: 'QUALITY_HOD' },
  { value: 'master', label: 'Master', role: 'MASTER' },
  // { value: 'manager', label: 'Manager', role: 'MANAGER' },
  { value: 'admin', label: 'Admin', role: 'ADMIN' },
  // { value: 'user', label: 'User', role: 'USER' },
  // Additional roles from backend User.Role
  { value: 'initiator', label: 'Initiator', role: 'INITIATOR' },
  { value: 'hod', label: 'HOD', role: 'HOD' },
  // { value: 'head_ops', label: 'Head Operations', role: 'HEAD_OPERATIONS' },
  // { value: 'head_mech', label: 'Head Mech. Maintenance', role: 'HEAD_MECH_MAINTENANCE' },
  // { value: 'plant_hod', label: 'Plant HOD', role: 'PLANT_HOD' }
];

/**
 * Check if user has permission to access certain features
 * @param {string} userRole - User's role
 * @param {string} requiredRole - Required role level
 * @returns {boolean} - Whether user has permission
 */
export const hasPermission = (userRole, requiredRole) => {
  const roleHierarchy = {
    'USER': 1,
    'SHIFT_ENGINEER': 2,
    'QUALITY_MANAGER': 3,
    'QUALITY_HOD': 4,
    'MANAGER': 5,
    'ADMIN': 6,
    'MASTER': 7,
    'INITIATOR': 8,
    'HOD': 9,
    'HEAD_OPERATIONS': 10,
    'HEAD_MECH_MAINTENANCE': 10,
    'PLANT_HOD': 11
  };
  
  const userLevel = roleHierarchy[normalizeRole(userRole)] || 0;
  const requiredLevel = roleHierarchy[normalizeRole(requiredRole)] || 0;
  
  return userLevel >= requiredLevel;
};

/**
 * Get accessible form types based on user role
 * @param {string} userRole - User's role
 * @returns {Array} - Array of accessible form types
 */
export const getAccessibleFormTypes = (userRole) => {
  const normalizedRole = normalizeRole(userRole);
  
  // All roles have access to these basic forms
  const basicForms = ['quality', 'coating', 'clearance', 'printing'];
  
  switch (normalizedRole) {
    case 'MASTER':
    case 'ADMIN':
      // Masters and Admins have access to all forms
      return [...basicForms, 'maintenance', 'inventory', 'safety', 'training', 'moc'];
    case 'MANAGER':
    case 'QUALITY_HOD':
    case 'PLANT_HOD':
    case 'HOD':
      // Managers, HODs, and Plant HODs have access to most forms including MOC
      return [...basicForms, 'maintenance', 'safety', 'moc'];
    case 'INITIATOR':
    case 'HEAD_OPERATIONS':
    case 'HEAD_MECH_MAINTENANCE':
      // Initiators and department heads have access to MOC and operational forms
      return [...basicForms, 'moc'];
    case 'QUALITY_MANAGER':
    case 'SHIFT_ENGINEER':
      // QA and Operators have access to basic operational forms
      return basicForms;
    default:
      return basicForms;
  }
};


