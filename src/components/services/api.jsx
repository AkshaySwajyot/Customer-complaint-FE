// api.js - Centralized API service module
import axios from 'axios';

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || (typeof process !== 'undefined' ? process.env?.VITE_API_BASE_URL : '')) || 'https://complaint.hub.swajyot.co.in:9091';

// Create an axios instance with default configurations
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Lightweight logging to surface networking issues clearly in console
apiClient.interceptors.request.use((config) => {
  try {
    const fullUrl = `${config.baseURL || ''}${config.url || ''}`;
    console.debug('[api] request', config.method, fullUrl);
  } catch (_) {}
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response) {
      console.error('[api] response error', {
        url: error.config?.url,
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers,
      });
    } else if (error?.request) {
      console.error('[api] network error/no response', {
        url: error.config?.url,
      });
    } else {
      console.error('[api] setup error', error?.message);
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: async (username, password) => {
    try {
      const form = new URLSearchParams();
      form.append('username', username);
      form.append('password', password);

      try {
        const response = await apiClient.post('/api/users/login', form, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        return response.data;
      } catch (err) {
        const response = await apiClient.post('/api/users/login', { username, password });
        return response.data;
      }
    } catch (error) {
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/api/users/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// Inspection Forms API
export const inspectionFormAPI = {
  getAllForms: async () => {
    try {
      const response = await apiClient.get('/api/inspection-forms');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormById: async (id) => {
    try {
      const response = await apiClient.get(`/api/inspection-forms/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormsByStatus: async (status) => {
    try {
      const response = await apiClient.get(`/api/inspection-forms/status/${status}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormsBySubmitter: async (submitter) => {
    try {
      const response = await apiClient.get(`/api/inspection-forms/submitter/${submitter}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createForm: async (formData) => {
    try {
      const response = await apiClient.post('/api/inspection-forms', formData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateForm: async (id, formData) => {
    try {
      const response = await apiClient.put(`/api/inspection-forms/${id}`, formData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  submitForm: async (id, submittedBy) => {
    try {
      const response = await apiClient.post(`/api/inspection-forms/${id}/submit`, null, {
        params: { submittedBy },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  approveForm: async (id, reviewedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/inspection-forms/${id}/approve`, null, {
        params: { reviewedBy, comments },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  rejectForm: async (id, reviewedBy, comments) => {
    try {
      const response = await apiClient.post(`/api/inspection-forms/${id}/reject`, null, {
        params: { reviewedBy, comments },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  downloadPdf: async (id, username) => {
    try {
      const response = await apiClient.get(`/api/inspection-forms/${id}/pdf/${username}`, {
        responseType: 'blob',
        headers: { 'Accept': 'application/pdf' },
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `inspection_form_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  },

  sendEmailWithPdf: async (id, emailData) => {
    try {
      const response = await apiClient.post(`/api/inspection-forms/${id}/email-pdf`, emailData);
      return response.data;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  },
};

// Printing Inspection Forms API
export const printingInspectionAPI = {
  getAllReports: async () => {
    try {
      const response = await apiClient.get('/api/printing-inspection');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getReportById: async (id) => {
    try {
      const response = await apiClient.get(`/api/printing-inspection/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getReportsByStatus: async (status) => {
    try {
      const response = await apiClient.get(`/api/printing-inspection/status`, {
        params: { status }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createReport: async (reportData) => {
    try {
      const response = await apiClient.post('/api/printing-inspection', reportData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateReport: async (id, reportData) => {
    try {
      const response = await apiClient.put(`/api/printing-inspection/${id}`, reportData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  submitReport: async (id, userName) => {
    try {
      const response = await apiClient.put(`/api/printing-inspection/submit/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  approveReport: async (id, userName, comments = '') => {
    try {
      const response = await apiClient.put(`/api/printing-inspection/approve/${id}`, null, {
        params: { comments }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  rejectReport: async (id, userName, comments) => {
    try {
      const response = await apiClient.put(`/api/printing-inspection/reject/${id}`, null, {
        params: { comments }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteReport: async (id) => {
    try {
      await apiClient.delete(`/api/printing-inspection/${id}`);
      return true;
    } catch (error) {
      throw error;
    }
  },

  downloadPdf: async (id, userName) => {
    try {
      const response = await apiClient.get(`/api/printing-inspection/pdf/${id}`, {
        responseType: 'blob',
        headers: { 'Accept': 'application/pdf' }
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `inspection-report-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  },

  getReportSummary: async () => {
    try {
      const response = await apiClient.get('/api/printing-inspection/summary');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// Line Clearance Forms API
export const lineClearanceAPI = {
  getAllForms: async () => {
    try {
      const response = await apiClient.get('/api/line-clearance');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormById: async (id) => {
    try {
      const response = await apiClient.get(`/api/line-clearance/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormsByStatus: async (status) => {
    try {
      const response = await apiClient.get(`/api/line-clearance/status/${status}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormsBySubmitter: async (submitter) => {
    try {
      const response = await apiClient.get(`/api/line-clearance/submitter/${submitter}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createForm: async (formData) => {
    try {
      const response = await apiClient.post('/api/line-clearance', formData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateForm: async (id, formData) => {
    try {
      const response = await apiClient.put(`/api/line-clearance/${id}`, formData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  submitForm: async (id, submittedBy) => {
    try {
      const response = await apiClient.post(`/api/line-clearance/${id}/submit`, null, {
        params: { submittedBy },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  approveForm: async (id, reviewedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/line-clearance/${id}/approve`, null, {
        params: { reviewedBy, comments },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  rejectForm: async (id, reviewedBy, comments) => {
    try {
      const response = await apiClient.post(`/api/line-clearance/${id}/reject`, null, {
        params: { reviewedBy, comments },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  downloadPdf: async (id, username) => {
    try {
      const response = await apiClient.get(`/api/line-clearance/${id}/pdf/${username}`, {
        responseType: 'blob',
        headers: { 'Accept': 'application/pdf' },
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `line_clearance_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw error;
    }
  },

  sendEmailWithPdf: async (id, emailData) => {
    try {
      const response = await apiClient.post(`/api/line-clearance/${id}/email-pdf`, emailData);
      return response.data;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  },
};

// User Management API
export const userAPI = {
  getAllUsers: async () => {
    try {
      const response = await apiClient.get('/api/users');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getUsersByRole: async (role) => {
    try {
      const response = await apiClient.get(`/api/users/role/${role}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

// ============================================================================
// CUSTOMER FORMS API - UPDATED TO MATCH BACKEND WITH PDF METHODS
// ============================================================================

// Customer Forms API - Generic endpoints for all customer forms
export const customerFormAPI = {
  // ==================== GENERIC FORM OPERATIONS ====================
  getAllForms: async () => {
    try {
      const response = await apiClient.get('/api/customer-forms');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getFormById: async (id) => {
    try {
      const response = await apiClient.get(`/api/customer-forms/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createForm: async (formData) => {
    try {
      const response = await apiClient.post('/api/customer-forms', formData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateForm: async (id, formData) => {
    try {
      const response = await apiClient.put(`/api/customer-forms/${id}`, formData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteForm: async (id) => {
    try {
      const response = await apiClient.delete(`/api/customer-forms/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== FILTER & SEARCH ====================
  getFormsByType: async (formType) => {
    try {
      const response = await apiClient.get(`/api/customer-forms/type/${formType}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  searchForms: async (params) => {
    try {
      const response = await apiClient.get('/api/customer-forms/search', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== STATISTICS ====================
  getStatistics: async () => {
    try {
      const response = await apiClient.get('/api/customer-forms/statistics');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== SEMANTIC SEARCH ====================
  searchSimilarForms: async (query, limit = 20) => {
    try {
      console.log('Performing semantic search for:', query);
      const response = await apiClient.post('/api/customer-forms/search/similar', {
        query,
        limit
      });
      return response.data;
    } catch (error) {
      console.error('Semantic search error:', error);
      throw error;
    }
  },

  // ==================== QUICK ACCESS ENDPOINTS ====================
  getCustomerAssessments: async () => {
    try {
      const response = await apiClient.get('/api/customer-forms/type/assessment');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCustomerComplaints: async () => {
    try {
      const response = await apiClient.get('/api/customer-forms/type/complaint');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCustomerReturns: async () => {
    try {
      const response = await apiClient.get('/api/customer-forms/type/return');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCustomerSatisfactions: async () => {
    try {
      const response = await apiClient.get('/api/customer-forms/type/satisfaction');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ==================== PDF DOWNLOAD ====================
  downloadPdf: async (formId, formType) => {
    try {
      console.log(`Downloading PDF: ${formType}/${formId}`);
      const response = await apiClient.get(`/api/pdf/${formType}/${formId}`, {
        responseType: 'blob',
        headers: { 
          'Accept': 'application/pdf',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${formType}_${formId}_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);
      
      return true;
    } catch (error) {
      console.error(`Error downloading ${formType} PDF:`, error);
      throw error;
    }
  },

  downloadAssessmentPdf: async (formId) => {
    return await customerFormAPI.downloadPdf(formId, 'assessment');
  },

  downloadComplaintPdf: async (formId) => {
    return await customerFormAPI.downloadPdf(formId, 'complaint');
  },

  downloadReturnPdf: async (formId) => {
    return await customerFormAPI.downloadPdf(formId, 'return');
  },

  downloadSatisfactionPdf: async (formId) => {
    return await customerFormAPI.downloadPdf(formId, 'satisfaction');
  }
};

// ============================================================================
// LEGACY CUSTOMER API (KEPT FOR BACKWARD COMPATIBILITY) - NO PDF METHODS
// ============================================================================

export const customerAPI = {
  getCustomerAssessments: async () => {
    try {
      const response = await apiClient.get('/api/customer/assessments');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createCustomerAssessment: async (data) => {
    try {
      const response = await apiClient.post('/api/customer/assessments', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateCustomerAssessment: async (id, data) => {
    try {
      const response = await apiClient.put(`/api/customer/assessments/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteCustomerAssessment: async (id) => {
    try {
      const response = await apiClient.delete(`/api/customer/assessments/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCustomerSatisfactions: async () => {
    try {
      const response = await apiClient.get('/api/customer/satisfactions');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createCustomerSatisfaction: async (data) => {
    try {
      const response = await apiClient.post('/api/customer/satisfactions', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateCustomerSatisfaction: async (id, data) => {
    try {
      const response = await apiClient.put(`/api/customer/satisfactions/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteCustomerSatisfaction: async (id) => {
    try {
      const response = await apiClient.delete(`/api/customer/satisfactions/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCustomerReturns: async () => {
    try {
      const response = await apiClient.get('/api/customer/returns');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createCustomerReturn: async (data) => {
    try {
      const response = await apiClient.post('/api/customer/returns', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateCustomerReturn: async (id, data) => {
    try {
      const response = await apiClient.put(`/api/customer/returns/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteCustomerReturn: async (id) => {
    try {
      const response = await apiClient.delete(`/api/customer/returns/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getCustomerComplaints: async () => {
    try {
      const response = await apiClient.get('/api/customer/complaints');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createCustomerComplaint: async (data) => {
    try {
      const response = await apiClient.post('/api/customer/complaints', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateCustomerComplaint: async (id, data) => {
    try {
      const response = await apiClient.put(`/api/customer/complaints/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteCustomerComplaint: async (id) => {
    try {
      const response = await apiClient.delete(`/api/customer/complaints/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getAllCustomerData: async () => {
    try {
      const [assessments, satisfactions, returns, complaints] = await Promise.all([
        customerAPI.getCustomerAssessments(),
        customerAPI.getCustomerSatisfactions(),
        customerAPI.getCustomerReturns(),
        customerAPI.getCustomerComplaints()
      ]);
      return {
        assessments,
        satisfactions,
        returns,
        complaints
      };
    } catch (error) {
      throw error;
    }
  },

  submitForm: async (formId, submittedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/customer-forms/${formId}/submit`, {
        submittedBy,
        comments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  reviewForm: async (formId, reviewedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/customer-forms/${formId}/review`, {
        reviewedBy,
        comments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  approveForm: async (formId, approvedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/customer-forms/${formId}/approve`, {
        approvedBy,
        comments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  rejectForm: async (formId, rejectedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/customer-forms/${formId}/reject`, {
        rejectedBy,
        comments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  startWork: async (formId, assignedTo, comments = '') => {
    try {
      const response = await apiClient.post(`/api/customer-forms/${formId}/start-work`, {
        assignedTo,
        comments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  completeForm: async (formId, completedBy, comments = '') => {
    try {
      const response = await apiClient.post(`/api/customer-forms/${formId}/complete`, {
        completedBy,
        comments
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// ==================== DIRECT HTTP METHODS ====================
export const http = {
  get: (url, config) => apiClient.get(url, config),
  post: (url, data, config) => apiClient.post(url, data, config),
  put: (url, data, config) => apiClient.put(url, data, config),
  delete: (url, config) => apiClient.delete(url, config),
  patch: (url, data, config) => apiClient.patch(url, data, config),
};

// Token management functions
export const setAuthToken = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const clearAuthToken = () => {
  delete apiClient.defaults.headers.common['Authorization'];
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Export grouped API modules
export default {
  // Authentication
  auth: authAPI,
  
  // Customer Forms (NEW - use these for the 4 forms)
  customerForms: customerFormAPI,
  
  // Customer Forms (LEGACY - kept for backward compatibility)
  customer: customerAPI,
  
  // Existing forms
  inspectionForms: inspectionFormAPI,
  printingForms: printingInspectionAPI,
  lineClearance: lineClearanceAPI,
  
  // User Management
  users: userAPI,
  
  // HTTP methods
  http,
  
  // Client instance
  client: apiClient,
  
  // Token utilities
  setAuthToken,
  getAuthToken,
  clearAuthToken
};
// ============================================================================
// CUSTOMER ENTITY API - For managing Customer records (NOT customer forms)
// ============================================================================

export const customersAPI = {
  // ==================== CRUD OPERATIONS ====================
  
  getAll: async (params = {}) => {
    try {
      const response = await apiClient.get('/api/customers', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await apiClient.get(`/api/customers/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching customer ${id}:`, error);
      throw error;
    }
  },

  create: async (customerData) => {
    try {
      // Handle multipart form data for image uploads
      const formData = new FormData();
      
      Object.entries(customerData).forEach(([key, value]) => {
        if (value === null || value === undefined) return;
        
        if (key === 'profilePhoto' && typeof value === 'string' && value.startsWith('data:image')) {
          // Convert base64 to blob
          fetch(value)
            .then(res => res.blob())
            .then(blob => formData.append('profilePhoto', blob, 'profile.jpg'));
        } else if (key === 'idProof' && typeof value === 'string' && value.startsWith('data:image')) {
          fetch(value)
            .then(res => res.blob())
            .then(blob => formData.append('idProof', blob, 'id-proof.jpg'));
        } else if (key === 'dateOfBirth' && value) {
          // Ensure date format consistency
          formData.append(key, new Date(value).toISOString().split('T')[0]);
        } else {
          formData.append(key, value);
        }
      });

      const response = await apiClient.post('/api/customers', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  },

  update: async (id, customerData) => {
    try {
      const formData = new FormData();
      
      Object.entries(customerData).forEach(([key, value]) => {
        if (value === null || value === undefined) return;
        
        if (key === 'profilePhoto' && typeof value === 'string' && value.startsWith('data:image')) {
          fetch(value)
            .then(res => res.blob())
            .then(blob => formData.append('profilePhoto', blob, 'profile.jpg'));
        } else if (key === 'idProof' && typeof value === 'string' && value.startsWith('data:image')) {
          fetch(value)
            .then(res => res.blob())
            .then(blob => formData.append('idProof', blob, 'id-proof.jpg'));
        } else if (key === 'dateOfBirth' && value) {
          formData.append(key, new Date(value).toISOString().split('T')[0]);
        } else {
          formData.append(key, value);
        }
      });

      const response = await apiClient.put(`/api/customers/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating customer ${id}:`, error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await apiClient.delete(`/api/customers/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting customer ${id}:`, error);
      throw error;
    }
  },

  // ==================== SEARCH & FILTER ====================
  
  search: async (query, params = {}) => {
    try {
      const response = await apiClient.get('/api/customers/search', {
        params: { q: query, ...params }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching customers:', error);
      throw error;
    }
  },

  getByType: async (customerType) => {
    try {
      const response = await apiClient.get(`/api/customers/type/${customerType}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching customers by type ${customerType}:`, error);
      throw error;
    }
  },

  getByStatus: async (status) => {
    try {
      const response = await apiClient.get(`/api/customers/status/${status}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching customers by status ${status}:`, error);
      throw error;
    }
  },

  // ==================== BULK OPERATIONS ====================
  
  bulkCreate: async (customersData) => {
    try {
      const response = await apiClient.post('/api/customers/bulk', customersData);
      return response.data;
    } catch (error) {
      console.error('Error bulk creating customers:', error);
      throw error;
    }
  },

  bulkUpdate: async (updates) => {
    try {
      const response = await apiClient.put('/api/customers/bulk', updates);
      return response.data;
    } catch (error) {
      console.error('Error bulk updating customers:', error);
      throw error;
    }
  },

  // ==================== EXPORT/IMPORT ====================
  
  exportToCSV: async (filters = {}) => {
    try {
      const response = await apiClient.get('/api/customers/export/csv', {
        params: filters,
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (error) {
      console.error('Error exporting customers:', error);
      throw error;
    }
  },

  // ==================== STATISTICS ====================
  
  getStatistics: async () => {
    try {
      const response = await apiClient.get('/api/customers/statistics');
      return response.data;
    } catch (error) {
      console.error('Error fetching customer statistics:', error);
      throw error;
    }
  }
};