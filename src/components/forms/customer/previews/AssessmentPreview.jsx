import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  X, Download, ZoomIn, ZoomOut,
  Maximize2, Minimize2, FileText,
  ChevronLeft, Loader, AlertCircle,
  ClipboardCheck
} from 'lucide-react';
import api from '../../../services/api';

const AssessmentPreview = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);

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
    } catch (err) {
      console.error('Error fetching form:', err);
      setError('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  // Parse form data
  const parseFormData = () => {
    if (!form || !form.formData) return null;
    
    try {
      const formData = typeof form.formData === 'string' 
        ? JSON.parse(form.formData) 
        : form.formData;
      
      return {
        customers: formData.customers || [],
        companyName: formData.companyName || form.companyName || 'Company Name'
      };
    } catch (err) {
      console.error('Error parsing form data:', err);
      return null;
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await api.customerForms.downloadPdf(form.id, 'assessment');
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to download PDF');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center ">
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
            onClick={() => navigate('/customer/assessment/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const formData = parseFormData();
  const customers = formData?.customers || [];
  const companyName = formData?.companyName || 'Company Name';

  return (
    <div className="min-h-screen bg-gray-50 mt-5">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/customer/assessment/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Customer Assessment Preview
                </h1>
                <p className="text-sm text-gray-600">
                  ID: {form.id} • Created: {new Date(form.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
             
              
              
              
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

      <div className={`p-6 ${fullscreen ? 'fixed inset-0 bg-white z-50 overflow-auto' : ''}`}>
        <div className="max-w-7xl mx-auto">
          {/* Form Content */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Customer Assessment Details
              </h2>
              <div className="text-sm text-gray-500">
                Customer: <span className="font-medium">{form.customerName}</span>
              </div>
            </div>
            
            {/* Form content with zoom */}
            <div style={{ zoom: `${zoom}%` }}>
              <div className="bg-white font-sans">
                {/* Header */}
                <div className="border-b-2 border-black mb-6">
                  <div className="text-center py-2">
                    <h1 className="text-xl font-bold">{companyName}</h1>
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-8">
                  <h2 className="text-lg font-bold">CUSTOMER ASSESSMENT SCHEDULE</h2>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse border border-gray-800">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          SR.NO
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          NAME OF<br />THE CUSTOMER
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          PARTS BEING<br />SUPPLIED
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          CUSTOMER SATISFACTION<br />EVALUATED ON
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          NEXT CUSTOMER SATISFACTION<br />EVALUATION DUE ON
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          REMARKS
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.length > 0 ? (
                        customers.map((customer, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="border border-gray-800 px-3 py-2 text-center">
                              {customer.srNo || index + 1}
                            </td>
                            <td className="border border-gray-800 px-3 py-2">
                              {customer.name || customer.customerName || `Customer ${index + 1}`}
                            </td>
                            <td className="border border-gray-800 px-3 py-2">
                              {customer.parts || customer.partsSupplied || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-3 py-2 text-center">
                              {customer.evaluatedOn || customer.evaluationDate || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-3 py-2 text-center">
                              {customer.dueOn || customer.nextEvaluationDate || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-3 py-2">
                              {customer.remarks || customer.comments || ''}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="border border-gray-800 px-3 py-4 text-center text-gray-500">
                            No customer data available
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Footer Note */}
                <div className="mt-8 p-3 bg-yellow-50 border border-yellow-200">
                  <p className="text-sm font-bold">
                    NOTE:- CUSTOMER SATISFACTION EVALUATION TO BE CARRIED ONCE IN A YEAR
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentPreview;