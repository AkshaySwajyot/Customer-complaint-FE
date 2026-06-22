/**
 * Customer Forms Role-Based Permissions System
 * Only Quality Engineer can create forms
 * Manager reviews → HOD approves → CFT Team works
 */

export const CUSTOMER_FORM_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
};

export const CUSTOMER_FORM_TYPES = {
  ASSESSMENT: 'assessment',
  COMPLAINT: 'complaint',
  RETURN: 'return',
  SATISFACTION: 'satisfaction'
};

export const ROLES = {
  QUALITY_ENGINEER: 'QUALITY_ENGINEER',
  QUALITY_MANAGER: 'QUALITY_MANAGER',
  QUALITY_HOD: 'QUALITY_HOD',
  CFT_TEAM: 'CFT_TEAM',
  ADMIN: 'ADMIN'
};

// Permissions for each role
export const ROLE_PERMISSIONS = {
  [ROLES.QUALITY_ENGINEER]: {
    name: 'Quality Engineer',
    canCreate: true,
    canEditOwnDraft: true,
    canDeleteOwnDraft: true,
    canSubmitOwn: true,
    canViewOwn: true,
    canViewAll: false,
    canReview: false,
    canApprove: false,
    canAssign: false,
    canComplete: false,
    allowedFormTypes: Object.values(CUSTOMER_FORM_TYPES)
  },
  
  [ROLES.QUALITY_MANAGER]: {
    name: 'Quality Manager',
    canCreate: false,
    canEditOwnDraft: false,
    canDeleteOwnDraft: false,
    canSubmitOwn: false,
    canViewOwn: false,
    canViewAll: true,
    canReview: true,
    canApprove: false,
    canAssign: false,
    canComplete: false,
    allowedFormTypes: Object.values(CUSTOMER_FORM_TYPES)
  },
  
  [ROLES.QUALITY_HOD]: {
    name: 'Quality HOD',
    canCreate: false,
    canEditOwnDraft: false,
    canDeleteOwnDraft: false,
    canSubmitOwn: false,
    canViewOwn: false,
    canViewAll: true,
    canReview: false,
    canApprove: true,
    canAssign: true,
    canComplete: false,
    allowedFormTypes: Object.values(CUSTOMER_FORM_TYPES)
  },
  
 [ROLES.CFT_TEAM]: {  // ← ADD THIS ENTIRE BLOCK
    name: 'CFT Team',
    canCreate: false,
    canEditOwnDraft: false,
    canDeleteOwnDraft: false,
    canSubmitOwn: false,
    canViewOwn: false,
    canViewAll: true,        // Can view all forms (but filtered by status)
    canReview: false,
    canApprove: false,
    canAssign: false,
    canComplete: true,       // Can mark forms as completed
    canStartWork: true,      // Custom permission for CFT
    allowedFormTypes: ['complaint'],  // Only see complaints
    canViewOnlyApproved: true // Custom flag - only see APPROVED forms
  },
  
  [ROLES.ADMIN]: {
    name: 'Admin',
    canCreate: true,
    canEditOwnDraft: true,
    canDeleteOwnDraft: true,
    canSubmitOwn: true,
    canViewOwn: true,
    canViewAll: true,
    canReview: true,
    canApprove: true,
    canAssign: true,
    canComplete: true,
    allowedFormTypes: Object.values(CUSTOMER_FORM_TYPES)
  }
};

// Get permissions for a role
export const getRolePermissions = (role) => {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[ROLES.QUALITY_ENGINEER];
};

export const isFormReadyForCFT = (form) => {
  return form?.status === CUSTOMER_FORM_STATUS.APPROVED;
};

// Check if user can perform action on form
export const canPerformAction = (user, form, action) => {
  if (!user || !form) return false;
  
  const permissions = getRolePermissions(user.role);
  
  // Admin can do everything
  if (user.role === ROLES.ADMIN) return true;
  
  switch (action) {
    case 'create':
      return permissions.canCreate;
      
    case 'edit':
      // Can edit only own draft forms
      return permissions.canEditOwnDraft && 
             form.createdBy === user.username && 
             form.status === CUSTOMER_FORM_STATUS.DRAFT;
             
    case 'delete':
      // Can delete only own draft forms
      return permissions.canDeleteOwnDraft && 
             form.createdBy === user.username && 
             form.status === CUSTOMER_FORM_STATUS.DRAFT;
             
    case 'submit':
      // Can submit only own draft forms
      return permissions.canSubmitOwn && 
             form.createdBy === user.username && 
             form.status === CUSTOMER_FORM_STATUS.DRAFT;
             
    case 'review':
      // Manager can review submitted forms
      return permissions.canReview && 
             form.status === CUSTOMER_FORM_STATUS.SUBMITTED;
             
    case 'approve':
      // HOD can approve reviewed forms
      return permissions.canApprove && 
             form.status === CUSTOMER_FORM_STATUS.UNDER_REVIEW;
             
    case 'reject':
      // HOD can reject reviewed forms
      return permissions.canApprove && 
             form.status === CUSTOMER_FORM_STATUS.UNDER_REVIEW;
             
    case 'assign':
      // HOD can assign approved forms to CFT team
      return permissions.canAssign && 
             form.status === CUSTOMER_FORM_STATUS.APPROVED;
             
    case 'start_work':
      // CFT team can start work on assigned forms
      return user.role === ROLES.CFT_TEAM && 
             form.status === CUSTOMER_FORM_STATUS.APPROVED &&
             form.currentAssignee === user.username;
             
    case 'complete':
      // CFT team can complete in-progress forms
      return permissions.canComplete && 
             form.status === CUSTOMER_FORM_STATUS.IN_PROGRESS &&
             form.currentAssignee === user.username;
             
    case 'view':
      // Can view if created by user or has view all permission
      return form.createdBy === user.username || permissions.canViewAll;
             
    default:
      return false;
  }
};

// Get forms filtered by user role
export const getFilteredForms = (forms, user) => {
  if (!user || !forms) return [];
  
  const permissions = getRolePermissions(user.role);
  
  if (permissions.canViewAll) {
    return forms;
  }
  
  if (permissions.canViewOwn) {
    return forms.filter(form => form.createdBy === user.username);
  }
  
  return [];
};



// Get allowed form types for user
export const getAllowedFormTypes = (user) => {
  if (!user) return [];
  const permissions = getRolePermissions(user.role);
  return permissions.allowedFormTypes;
};

// Get next status for workflow progression
export const getNextStatus = (currentStatus, action) => {
  const statusFlow = {
    [CUSTOMER_FORM_STATUS.DRAFT]: {
      submit: CUSTOMER_FORM_STATUS.SUBMITTED
    },
    [CUSTOMER_FORM_STATUS.SUBMITTED]: {
      review: CUSTOMER_FORM_STATUS.UNDER_REVIEW,
      reject: CUSTOMER_FORM_STATUS.REJECTED
    },
    [CUSTOMER_FORM_STATUS.UNDER_REVIEW]: {
      approve: CUSTOMER_FORM_STATUS.APPROVED,
      reject: CUSTOMER_FORM_STATUS.REJECTED
    },
    [CUSTOMER_FORM_STATUS.APPROVED]: {
      assign: CUSTOMER_FORM_STATUS.APPROVED, // Status stays same, just assignee changes
      start_work: CUSTOMER_FORM_STATUS.IN_PROGRESS
    },
    [CUSTOMER_FORM_STATUS.IN_PROGRESS]: {
      complete: CUSTOMER_FORM_STATUS.COMPLETED
    }
  };
  
  return statusFlow[currentStatus]?.[action] || currentStatus;
};