import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  X, Download, ZoomIn, ZoomOut,
  Maximize2, Minimize2, FileText,
  ChevronLeft, Loader, AlertCircle,
  PackageCheck
} from 'lucide-react';
import api from '../../../services/api';

const ReturnPreview = ({ user }) => {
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
        returns: formData.returns || [],
        companyName: formData.companyName || form.companyName || 'ABC Pvt. Ltd.',
        preparedBy: formData.preparedBy,
        reviewTeam: formData.reviewTeam,
        reworkTeam: formData.reworkTeam,
        tentativeReworkCost: formData.tentativeReworkCost,
        analysisActions: formData.analysisActions
      };
    } catch (err) {
      console.error('Error parsing form data:', err);
      return null;
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await api.customerForms.downloadPdf(form.id, 'return');
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to download PDF');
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
            onClick={() => navigate('/customer/return/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const formData = parseFormData();
  const returns = formData?.returns || [];
  const companyName = formData?.companyName || 'ABC Pvt. Ltd.';

  return (
    <div className="min-h-screen bg-gray-50 mt-5">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/customer/return/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Customer Return Preview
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
                Customer Return Details
              </h2>
              <div className="text-sm text-gray-500">
                Customer: <span className="font-medium">{form.customerName}</span>
              </div>
            </div>
            
            {/* Form content with zoom */}
            <div style={{ zoom: `${zoom}%` }}>
              <div className="bg-white font-sans">
                {/* Company Header */}
                <div className="text-center py-2 border-b-2 border-black">
                  <h1 className="text-xl font-bold">{companyName}</h1>
                </div>

                {/* Title */}
                <div className="text-center py-3">
                  <h2 className="text-lg font-bold">Customer Return Tracker Sheet</h2>
                </div>

                {/* Additional Info */}
                {formData && (
                  <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-bold">Prepared By:</span> {formData.preparedBy || 'N/A'}
                    </div>
                    <div>
                      <span className="font-bold">Review Team:</span> {formData.reviewTeam || 'N/A'}
                    </div>
                    <div>
                      <span className="font-bold">Rework Team:</span> {formData.reworkTeam || 'N/A'}
                    </div>
                    <div>
                      <span className="font-bold">Tentative Rework Cost:</span> ₹{formData.tentativeReworkCost || 'N/A'}
                    </div>
                  </div>
                )}

                {/* Main Table */}
                <div className="overflow-x-auto mb-6">
                  <table className="min-w-full border-collapse border border-gray-800">
                    <thead>
                      <tr className="bg-gray-100">
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Date
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          CUSTOMER
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Part No.
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Part Name
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Qty.
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Amount
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Reason for<br />Rejection
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Review Team -<br /> Prod. and Quality
                        </th>
                        <th rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Analysis and Actions
                        </th>
                        <th colSpan="10" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Rework & Scrap Details
                        </th>
                        <th colSpan="2" rowSpan="3" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          STATUS
                        </th>
                      </tr>
                      
                      <tr className="bg-gray-50">
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Reworkable Qty.
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Non - Reworkable /<br />Scrap Qty.
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Rework Team
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Tentative<br />Rework Cost
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Rework<br />Completion date
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Final Reworked<br />OK Qty.
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Final Scrap<br />Qty.
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          OK Qty. Verified by-<br />Q /C with date
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Final Scrap<br />Disposal date
                        </th>
                        <th rowSpan="2" className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                          Scrap Parts<br />Reason
                        </th>
                      </tr>
                    </thead>
                    
                    <tbody>
                      {returns.length > 0 ? (
                        returns.map((returnItem, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            {/* Basic Details */}
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.date || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.customer || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.partNo || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.partName || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.quantity || '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-right">
                              ₹{returnItem.amount ? returnItem.amount.toLocaleString() : '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.reason || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.reviewTeam || formData?.reviewTeam || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.analysisActions || formData?.analysisActions || 'N/A'}
                            </td>
                            
                            {/* Rework & Scrap Details */}
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.reworkableQty || '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.nonReworkableQty || '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.reworkTeam || formData?.reworkTeam || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-right">
                              ₹{returnItem.reworkCost ? returnItem.reworkCost.toLocaleString() : '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.reworkDate || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.finalOkQty || '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.finalScrapQty || '0'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.verifiedBy || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.scrapDisposalDate || 'N/A'}
                            </td>
                            <td className="border border-gray-800 px-2 py-1">
                              {returnItem.scrapReason || 'N/A'}
                            </td>
                            
                            {/* Status Columns */}
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.status === 'Open' ? (
                                <span className="inline-block w-4 h-4 bg-yellow-500 rounded-full"></span>
                              ) : ''}
                            </td>
                            <td className="border border-gray-800 px-2 py-1 text-center">
                              {returnItem.status === 'Closed' ? (
                                <span className="inline-block w-4 h-4 bg-green-500 rounded-full"></span>
                              ) : ''}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="22" className="border border-gray-800 px-3 py-4 text-center text-gray-500">
                            No return data available
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Analysis Summary */}
                {formData?.analysisActions && (
                  <div className="mt-6 mb-4 border border-gray-800 p-4">
                    <h3 className="font-bold text-lg mb-2">Overall Analysis Summary:</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="font-bold">Total Returns Value:</div>
                        <div>₹{returns.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0).toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="font-bold">Total Rework Cost:</div>
                        <div>₹{returns.reduce((sum, item) => sum + (parseFloat(item.reworkCost) || 0), 0).toLocaleString()}</div>
                      </div>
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

export default ReturnPreview;