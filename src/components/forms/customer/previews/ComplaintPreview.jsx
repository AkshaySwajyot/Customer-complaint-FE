import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  X, Download, ZoomIn, ZoomOut,
  Maximize2, Minimize2, FileText,
  ChevronLeft, Loader, AlertCircle,
  Save, Edit2, Eye, CheckCircle, XCircle, ChevronRight, Plus
} from 'lucide-react';
import api from '../../../services/api';

const ComplaintPreview = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  
  // Edit mode states for Manager
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Review modal state for HOD
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewDecision, setReviewDecision] = useState('');
  const [reviewComments, setReviewComments] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  
  const [formData, setFormData] = useState({
    cftTeam: '',
    priority: '',
    rootCause: '',
    correctiveActions: '',
    preventiveActions: '',
    customerResponse: '',
    satisfactionLevel: '',
    followupRequired: '',
    companyName: '',
    customerName: '',
    maintainedBy: '',
    department: ''
  });

  // Check user roles
  const isManager = user?.role === 'QUALITY_MANAGER';
  const isHOD = user?.role === 'QUALITY_HOD';
  const isAdmin = user?.role === 'ADMIN';
  const isEngineer = user?.role === 'QUALITY_ENGINEER';
  
  const canEdit = isManager;
  const canReview = isHOD || isAdmin;
  const canView = canEdit || canReview || isEngineer;

  // Check if HOD can approve/reject current form
  const canApproveReject = canReview && form?.status === 'reviewed';

  // Fetch form data
  useEffect(() => {
    fetchForm();
  }, [id]);

  const fetchForm = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.customerForms.getFormById(id);
      setForm(response);
      
      // Parse existing form data
      if (response && response.formData) {
        try {
          const parsedData = typeof response.formData === 'string' 
            ? JSON.parse(response.formData) 
            : response.formData;
          
          // Set form data with existing values or empty
          setFormData({
            cftTeam: parsedData.cftTeam || '',
            priority: parsedData.priority || '',
            rootCause: parsedData.rootCause || '',
            correctiveActions: parsedData.correctiveActions || '',
            preventiveActions: parsedData.preventiveActions || '',
            customerResponse: parsedData.customerResponse || '',
            satisfactionLevel: parsedData.satisfactionLevel || '',
            followupRequired: parsedData.followupRequired || '',
            companyName: parsedData.companyName || '',
            customerName: parsedData.customerName || '',
            maintainedBy: parsedData.maintainedBy || '',
            department: parsedData.department || '',
            // Review data
            reviewedBy: parsedData.reviewedBy,
            reviewedAt: parsedData.reviewedAt,
            reviewedStatus: parsedData.reviewedStatus,
            reviewComments: parsedData.reviewComments,
            approvedBy: parsedData.approvedBy,
            approvedAt: parsedData.approvedAt,
            rejectedBy: parsedData.rejectedBy,
            rejectedAt: parsedData.rejectedAt,
            rejectionReason: parsedData.rejectionReason
          });
        } catch (err) {
          console.error('Error parsing form data:', err);
        }
      }
    } catch (err) {
      console.error('Error fetching form:', err);
      setError('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes for editable fields (Manager only)
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save manager's updates
  const handleSave = async () => {
    if (!canEdit) {
      alert('You do not have permission to edit this form');
      return;
    }

    setIsSaving(true);
    try {
      // Parse existing form data
      const existingData = form.formData ? 
        (typeof form.formData === 'string' ? JSON.parse(form.formData) : form.formData) 
        : {};
      
      // Merge with manager's updates
      const updatedFormData = {
        ...existingData,
        ...formData,
        // Add manager info
        reviewedBy: user?.name || user?.username || user?.email,
        reviewedAt: new Date().toISOString(),
        reviewedStatus: 'reviewed'
      };
      
      // Prepare payload
      const payload = {
        formData: JSON.stringify(updatedFormData),
        status: 'reviewed',
        // Keep other fields from original form
        companyName: form.companyName,
        customerName: form.customerName,
        createdBy: form.createdBy,
        department: form.department
      };
      
      console.log('Updating form with manager data:', payload);
      
      // Update the form
      await api.customerForms.updateForm(id, payload);
      
      // Refresh form data
      await fetchForm();
      setIsEditing(false);
      alert('Complaint analysis saved and submitted for review!');
      
    } catch (err) {
      console.error('Error saving form:', err);
      alert('Error saving form: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSaving(false);
    }
  };

  // Handle HOD approval/reject submission
  const handleReviewSubmit = async () => {
    if (!reviewDecision) {
      alert('Please select a decision');
      return;
    }

    if (reviewDecision === 'reject' && !reviewComments.trim()) {
      alert('Please provide reason for rejection');
      return;
    }

    setIsSubmittingReview(true);
    try {
      // Parse existing form data
      const existingData = form.formData ? 
        (typeof form.formData === 'string' ? JSON.parse(form.formData) : form.formData) 
        : {};

      let newStatus = '';
      let updatedData = { ...existingData };

      if (reviewDecision === 'approve') {
        newStatus = 'approved';
        updatedData = {
          ...updatedData,
          approvedBy: user?.name || user?.username || user?.email,
          approvedAt: new Date().toISOString(),
          reviewComments: reviewComments,
          reviewedStatus: 'approved'
        };
      } else {
        newStatus = 'rejected';
        updatedData = {
          ...updatedData,
          rejectedBy: user?.name || user?.username || user?.email,
          rejectedAt: new Date().toISOString(),
          rejectionReason: reviewComments,
          reviewComments: reviewComments,
          reviewedStatus: 'rejected'
        };
      }

      // Prepare payload
      const payload = {
        formData: JSON.stringify(updatedData),
        status: newStatus,
        // Keep other fields
        companyName: form.companyName,
        customerName: form.customerName,
        createdBy: form.createdBy,
        department: form.department
      };

      console.log('Submitting review:', payload);

      // Update the form
      await api.customerForms.updateForm(id, payload);

      // Close modal and refresh
      setShowReviewModal(false);
      setReviewDecision('');
      setReviewComments('');
      await fetchForm();
      
      alert(`Form ${reviewDecision === 'approve' ? 'approved' : 'rejected'} successfully!`);
      
    } catch (err) {
      console.error('Error submitting review:', err);
      alert('Error submitting review: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await api.customerForms.downloadPdf(form.id, 'complaint');
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to download PDF');
    }
  };

  // Parse complaints from form data
  const parseComplaints = () => {
    if (!form || !form.formData) return [];
    
    try {
      const data = typeof form.formData === 'string' 
        ? JSON.parse(form.formData) 
        : form.formData;
      
      return data.complaints || [];
    } catch (err) {
      console.error('Error parsing complaints:', err);
      return [];
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading form...</p>
        </div>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Form</h3>
          <p className="text-gray-600">{error || 'Form not found'}</p>
          <button
            onClick={() => navigate('/customer/complaint/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const complaints = parseComplaints();
  const parsedFormData = form.formData ? 
    (typeof form.formData === 'string' ? JSON.parse(form.formData) : form.formData) 
    : {};

  return (
    <div className="min-h-screen bg-gray-50 mt-5">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/customer/complaint/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Customer Complaint Preview
                </h1>
                <p className="text-sm text-gray-600">
                  ID: {form.id} • Status: <span className={`font-semibold ${
                    form.status === 'approved' ? 'text-green-600' :
                    form.status === 'rejected' ? 'text-red-600' :
                    form.status === 'reviewed' ? 'text-yellow-600' :
                    'text-blue-600'
                  }`}>
                    {form.status?.replace('_', ' ').toUpperCase()}
                  </span> • Created: {new Date(form.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Edit/Save Button (for managers) */}
              {canEdit && form.status === 'submitted' && (
                <div className="mr-4">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Complete Analysis
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        disabled={isSaving}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSave}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        disabled={isSaving}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        {isSaving ? 'Saving...' : 'Save & Submit for Review'}
                      </button>
                    </div>
                  )}
                </div>
              )}
              
              {/* Review Button (for HOD) */}
              {canApproveReject && (
                <div className="mr-4">
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Review NCR
                  </button>
                </div>
              )}
              
              
              
              
              
              <button
                onClick={handleDownloadPdf}
                className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal for HOD */}
      {/* Review Modal for HOD - Exact design from screenshot */}
{showReviewModal && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-lg w-full max-w-md overflow-hidden shadow-xl">
      {/* Modal Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center ">
           
            <h2 className="text-xl font-bold text-white ">Review Complaint</h2>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowReviewModal(false)}
              className="p-1.5 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Modal Body */}
      <div className="px-6 py-5">
        {/* Reviewing as section */}
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-1.5">Reviewing as</p>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
              
                {user?.name || user?.username || 'Vikram R'}
          </div>
        </div>
        
      
        
        {/* Decision section */}
        <div className="mb-7">
          <label className="block text-sm font-medium text-gray-700 mb-3.5">
            Select Decision *
          </label>
          <div className="space-y-3 justify-between">
            {/* Approve option */}
            <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="flex-shrink-0 mr-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  reviewDecision === 'approve' 
                    ? 'border-green-500 bg-green-500' 
                    : 'border-gray-300'
                }`}>
                  {reviewDecision === 'approve' && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center">
                      <span className="font-semibold text-gray-900 text-base">Approve</span>
                      {reviewDecision === 'approve' && (
                        <CheckCircle className="h-5 w-5 text-green-500 ml-2" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Send to next stage</p>
                  </div>
                  {reviewDecision === 'approve' && (
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                  )}
                </div>
              </div>
              <input
                type="radio"
                name="decision"
                value="approve"
                checked={reviewDecision === 'approve'}
                onChange={(e) => setReviewDecision(e.target.value)}
                className="sr-only"
              />
            </label>
            
            {/* Reject option */}
            <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="flex-shrink-0 mr-4">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  reviewDecision === 'reject' 
                    ? 'border-red-500 bg-red-500' 
                    : 'border-gray-300'
                }`}>
                  {reviewDecision === 'reject' && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center">
                      <span className="font-semibold text-gray-900 text-base">Reject</span>
                      {reviewDecision === 'reject' && (
                        <XCircle className="h-5 w-5 text-red-500 ml-2" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Return to Engineering</p>
                  </div>
                  {reviewDecision === 'reject' && (
                    <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                      <XCircle className="h-4 w-4 text-red-600" />
                    </div>
                  )}
                </div>
              </div>
              <input
                type="radio"
                name="decision"
                value="reject"
                checked={reviewDecision === 'reject'}
                onChange={(e) => setReviewDecision(e.target.value)}
                className="sr-only"
              />
            </label>
          </div>
        </div>
        
        {/* Comments section */}
        <div className="mb-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Comments
          </label>
          <textarea
            value={reviewComments}
            onChange={(e) => setReviewComments(e.target.value)}
            rows="3"
            className="w-full px-4 py-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            placeholder={
              reviewDecision === 'reject' 
                ? "Reason for rejection (required)..."
                : "Add comments (optional)..."
            }
          />
        </div>
      </div>
      
      {/* Modal Footer */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
        <button
          onClick={() => setShowReviewModal(false)}
          className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
          disabled={isSubmittingReview}
        >
          Cancel
        </button>
        <button
          onClick={handleReviewSubmit}
          disabled={isSubmittingReview || !reviewDecision || (reviewDecision === 'reject' && !reviewComments.trim())}
          className={`px-5 py-2.5 font-medium rounded-lg transition-all ${
            reviewDecision === 'approve'
              ? 'bg-green-600 hover:bg-green-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isSubmittingReview ? 'Submitting...' : 'Select Decision'}
        </button>
      </div>
    </div>
  </div>
)}

      <div className={`p-6 ${fullscreen ? 'fixed inset-0 bg-white z-50 overflow-auto' : ''}`}>
        <div className="max-w-7xl mx-auto">
          {/* Form Content */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Engineer's Section - Read Only */}
            <div className="mb-8 pb-8 border-b border-gray-300">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Complaint Details (Submitted by Engineer)
                </h2>
                <div className="text-sm text-gray-500">
                  Created by: <span className="font-medium">{form.createdBy}</span>
                </div>
              </div>
              
              <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-bold">Company:</span> {formData.companyName || form.companyName || 'N/A'}
                </div>
                <div>
                  <span className="font-bold">Customer:</span> {formData.customerName || form.customerName || 'N/A'}
                </div>
                <div>
                  <span className="font-bold">Maintained By:</span> {formData.maintainedBy || 'N/A'}
                </div>
                <div>
                  <span className="font-bold">Department:</span> {formData.department || form.department || 'N/A'}
                </div>
              </div>

              {/* Complaints Table - Read Only */}
              <div className="overflow-x-auto mb-4">
                <table className="min-w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-3 py-2 text-left font-bold text-sm">
                        Sr. No.
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-bold text-sm">
                        CUSTOMER
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-bold text-sm">
                        NATURE OF COMPLAINT
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-bold text-sm">
                        DATES
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-bold text-sm">
                        STATUS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.length > 0 ? (
                      complaints.map((complaint, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-3 py-2 text-center">
                            {complaint.srNo || complaint.id || index + 1}
                          </td>
                          <td className="border border-gray-300 px-3 py-2">
                            {complaint.customer || 'N/A'}
                          </td>
                          <td className="border border-gray-300 px-3 py-2">
                            {complaint.nature || 'N/A'}
                          </td>
                          <td className="border border-gray-300 px-2 py-2">
                            <div className="space-y-1">
                              <div><strong>Receipt:</strong> {complaint.dates?.receipt || 'N/A'}</div>
                              <div><strong>Forwarded:</strong> {complaint.dates?.forwarded || 'N/A'}</div>
                              <div><strong>Action:</strong> {complaint.dates?.action || 'N/A'}</div>
                              {complaint.status === 'Closed' && (
                                <div><strong>Closed:</strong> {complaint.dates?.closed || 'N/A'}</div>
                              )}
                            </div>
                          </td>
                          <td className="border border-gray-300 px-3 py-2 text-center">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              complaint.status === 'Closed' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {complaint.status || 'Open'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="border border-gray-300 px-3 py-4 text-center text-gray-500">
                          No complaint data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              <div className="text-sm text-gray-600 italic">
                This section is submitted by Quality Engineer and cannot be edited.
              </div>
            </div>

            {/* Manager's Section - Editable by Manager, Read-only for HOD */}
            <div style={{ zoom: `${zoom}%` }}>
              <div className="bg-white font-sans">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Complaint Analysis {isManager ? '(To be completed by Manager)' : '(Completed by Manager)'}
                    {!isEditing && canEdit && form.status === 'submitted' && (
                      <span className="ml-3 text-sm text-red-600 font-normal">
                        (Click "Complete Analysis" button to edit)
                      </span>
                    )}
                  </h2>
                  
                  {/* Status Badges */}
                  {formData.reviewedBy && (
                    <div className="text-sm">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full mr-2">
                        Reviewed by: {formData.reviewedBy}
                      </span>
                      {formData.reviewedAt && (
                        <span className="text-gray-500">
                          on {new Date(formData.reviewedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}
                  
                  {formData.approvedBy && (
                    <div className="text-sm">
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full mr-2">
                        Approved by: {formData.approvedBy}
                      </span>
                      {formData.approvedAt && (
                        <span className="text-gray-500">
                          on {new Date(formData.approvedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}
                  
                  {formData.rejectedBy && (
                    <div className="text-sm">
                      <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full mr-2">
                        Rejected by: {formData.rejectedBy}
                      </span>
                      {formData.rejectedAt && (
                        <span className="text-gray-500">
                          on {new Date(formData.rejectedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Display rejection reason if rejected */}
                {formData.rejectionReason && (
                  <div className="mb-6 p-4 border border-red-200 bg-red-50 rounded-lg">
                    <div className="flex items-start">
                      <XCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-red-800">Rejection Reason:</h4>
                        <p className="text-red-700 mt-1">{formData.rejectionReason}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Complaint Details Section */}
                <div className="mb-8 p-6 border border-gray-300 rounded-lg bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                    Complaint Details
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CFT (Cross Functional Team) Assigned
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.cftTeam}
                          onChange={(e) => handleInputChange('cftTeam', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                          placeholder="Enter CFT team members"
                        />
                      ) : (
                        <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100">
                          {formData.cftTeam || <span className="text-gray-400 italic">Not assigned yet</span>}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priority Level
                      </label>
                      {isEditing ? (
                        <select
                          value={formData.priority}
                          onChange={(e) => handleInputChange('priority', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">Select Priority</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      ) : (
                        <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100">
                          {formData.priority || <span className="text-gray-400 italic">Not selected</span>}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Root Cause Analysis
                    </label>
                    {isEditing ? (
                      <textarea
                        value={formData.rootCause}
                        onChange={(e) => handleInputChange('rootCause', e.target.value)}
                        rows="4"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        placeholder="Enter root cause analysis..."
                      />
                    ) : (
                      <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 min-h-[100px]">
                        {formData.rootCause || <span className="text-gray-400 italic">Not analyzed yet</span>}
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Corrective Actions Taken
                    </label>
                    {isEditing ? (
                      <textarea
                        value={formData.correctiveActions}
                        onChange={(e) => handleInputChange('correctiveActions', e.target.value)}
                        rows="4"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        placeholder="Enter corrective actions taken..."
                      />
                    ) : (
                      <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 min-h-[100px]">
                        {formData.correctiveActions || <span className="text-gray-400 italic">Not specified yet</span>}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preventive Actions
                    </label>
                    {isEditing ? (
                      <textarea
                        value={formData.preventiveActions}
                        onChange={(e) => handleInputChange('preventiveActions', e.target.value)}
                        rows="4"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        placeholder="Enter preventive actions..."
                      />
                    ) : (
                      <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 min-h-[100px]">
                        {formData.preventiveActions || <span className="text-gray-400 italic">Not specified yet</span>}
                      </div>
                    )}
                  </div>
                </div>

                {/* Customer Feedback Section */}
                <div className="p-6 border border-gray-300 rounded-lg bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                    Customer Feedback
                  </h3>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer Response
                    </label>
                    {isEditing ? (
                      <textarea
                        value={formData.customerResponse}
                        onChange={(e) => handleInputChange('customerResponse', e.target.value)}
                        rows="3"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        placeholder="Enter customer feedback..."
                      />
                    ) : (
                      <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 min-h-[75px]">
                        {formData.customerResponse || <span className="text-gray-400 italic">No feedback yet</span>}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer Satisfaction Level
                      </label>
                      {isEditing ? (
                        <select
                          value={formData.satisfactionLevel}
                          onChange={(e) => handleInputChange('satisfactionLevel', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">Select Level</option>
                          <option value="Very Satisfied">Very Satisfied</option>
                          <option value="Satisfied">Satisfied</option>
                          <option value="Neutral">Neutral</option>
                          <option value="Dissatisfied">Dissatisfied</option>
                          <option value="Very Dissatisfied">Very Dissatisfied</option>
                        </select>
                      ) : (
                        <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100">
                          {formData.satisfactionLevel || <span className="text-gray-400 italic">Not rated</span>}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Follow-up Required
                      </label>
                      {isEditing ? (
                        <select
                          value={formData.followupRequired}
                          onChange={(e) => handleInputChange('followupRequired', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      ) : (
                        <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100">
                          {formData.followupRequired || <span className="text-gray-400 italic">Not specified</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Review Info Section */}
                {(formData.reviewedBy || formData.approvedBy || formData.rejectedBy) && (
                  <div className="mt-6 p-4 border border-gray-200 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-800 mb-2">Review History</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      {formData.reviewedBy && (
                        <div>
                          <strong>Reviewed by:</strong> {formData.reviewedBy} 
                          {formData.reviewedAt && (
                            <> on {new Date(formData.reviewedAt).toLocaleDateString()} at {new Date(formData.reviewedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</>
                          )}
                        </div>
                      )}
                      {formData.approvedBy && (
                        <div>
                          <strong>Approved by:</strong> {formData.approvedBy} 
                          {formData.approvedAt && (
                            <> on {new Date(formData.approvedAt).toLocaleDateString()} at {new Date(formData.approvedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</>
                          )}
                        </div>
                      )}
                      {formData.rejectedBy && (
                        <div>
                          <strong>Rejected by:</strong> {formData.rejectedBy} 
                          {formData.rejectedAt && (
                            <> on {new Date(formData.rejectedAt).toLocaleDateString()} at {new Date(formData.rejectedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</>
                          )}
                        </div>
                      )}
                      {formData.reviewComments && !formData.rejectionReason && (
                        <div>
                          <strong>Comments:</strong> {formData.reviewComments}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintPreview;