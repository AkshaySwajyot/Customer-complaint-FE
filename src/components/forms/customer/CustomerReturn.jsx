import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Save, Package, Clock, AlertTriangle, CheckCircle, XCircle, Plus, Trash2, FileText } from 'lucide-react';
import api from '../../services/api';

const CustomerReturn = ({ user }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showDummyData, setShowDummyData] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch } = useForm({
    defaultValues: {
      companyName: '', // EMPTY - no hardcoded data
      preparedBy: user?.name || '', // Only user name, no hardcoded
      customerName: '',
      reviewTeam: '',
      reworkTeam: '',
      tentativeReworkCost: '',
      analysisActions: ''
    }
  });
  
  const [returns, setReturns] = useState([
    {
      id: 1,
      date: '', // EMPTY - no hardcoded date
      customer: '', // EMPTY
      partNo: '', // EMPTY
      partName: '', // EMPTY
      quantity: '', // EMPTY
      amount: '', // EMPTY
      reason: '', // EMPTY
      reworkableQty: '', // EMPTY
      nonReworkableQty: '', // EMPTY
      reworkTeam: '', // EMPTY
      reworkCost: '', // EMPTY
      reworkDate: '', // EMPTY
      finalOkQty: '', // EMPTY
      finalScrapQty: '', // EMPTY
      verifiedBy: '', // EMPTY
      scrapDisposalDate: '', // EMPTY
      scrapReason: '', // EMPTY
      status: 'Open'
    }
  ]);

  // ============ FILL DUMMY DATA FUNCTION ============
  const fillDummyData = () => {
    setShowDummyData(true);
    
    // Fill form fields with dummy data
    setValue('companyName', 'ABC Pvt. Ltd.');
    setValue('customerName', 'Tech Auto Industries');
    setValue('reviewTeam', 'Rahul Sharma, Priya Patel');
    setValue('reworkTeam', 'Amit Kumar, Suresh Reddy');
    setValue('tentativeReworkCost', '25000');
    setValue('analysisActions', 'Root cause identified as material hardness issue. Process parameters adjusted. Additional inspection station added.');
    
    // Fill returns table with dummy data
    setReturns([
      {
        id: 1,
        date: '2024-02-15',
        customer: 'Tech Auto Industries',
        partNo: 'EN-VALVE-2024',
        partName: 'Engine Exhaust Valve',
        quantity: '15',
        amount: '45000',
        reason: 'Surface cracks detected after heat treatment',
        reworkableQty: '12',
        nonReworkableQty: '3',
        reworkTeam: 'Amit Kumar, Suresh Reddy',
        reworkCost: '8500',
        reworkDate: '2024-02-20',
        finalOkQty: '12',
        finalScrapQty: '3',
        verifiedBy: 'Vikram Mehta',
        scrapDisposalDate: '2024-02-22',
        scrapReason: 'Non-repairable cracks',
        status: 'Open'
      },
      {
        id: 2,
        date: '2024-02-10',
        customer: 'Precision Components Ltd',
        partNo: 'BRK-PAD-123',
        partName: 'Brake Pad Set',
        quantity: '8',
        amount: '12400',
        reason: 'Dimensional variation in thickness',
        reworkableQty: '6',
        nonReworkableQty: '2',
        reworkTeam: 'Rajan Iyer',
        reworkCost: '3200',
        reworkDate: '2024-02-18',
        finalOkQty: '6',
        finalScrapQty: '2',
        verifiedBy: 'Neha Gupta',
        scrapDisposalDate: '2024-02-19',
        scrapReason: 'Out of tolerance',
        status: 'Closed'
      }
    ]);
  };

  // ============ CLEAR ALL DATA ============
  const clearAllData = () => {
    setShowDummyData(false);
    
    // Clear form fields
    setValue('companyName', '');
    setValue('customerName', '');
    setValue('reviewTeam', '');
    setValue('reworkTeam', '');
    setValue('tentativeReworkCost', '');
    setValue('analysisActions', '');
    
    // Clear returns table
    setReturns([
      {
        id: 1,
        date: '',
        customer: '',
        partNo: '',
        partName: '',
        quantity: '',
        amount: '',
        reason: '',
        reworkableQty: '',
        nonReworkableQty: '',
        reworkTeam: '',
        reworkCost: '',
        reworkDate: '',
        finalOkQty: '',
        finalScrapQty: '',
        verifiedBy: '',
        scrapDisposalDate: '',
        scrapReason: '',
        status: 'Open'
      }
    ]);
  };

  const addReturn = () => {
    const newReturn = {
      id: returns.length + 1,
      date: '',
      customer: '',
      partNo: '',
      partName: '',
      quantity: '',
      amount: '',
      reason: '',
      reworkableQty: '',
      nonReworkableQty: '',
      reworkTeam: '',
      reworkCost: '',
      reworkDate: '',
      finalOkQty: '',
      finalScrapQty: '',
      verifiedBy: '',
      scrapDisposalDate: '',
      scrapReason: '',
      status: 'Open'
    };
    setReturns([...returns, newReturn]);
  };

  const removeReturn = (id) => {
    if (returns.length === 1) {
      alert('You must have at least one return case');
      return;
    }
    setReturns(returns.filter(ret => ret.id !== id));
  };

  const updateReturn = (id, field, value) => {
    setReturns(returns.map(ret => 
      ret.id === id ? { ...ret, [field]: value } : ret
    ));
  };

  const toggleStatus = (id) => {
    setReturns(returns.map(ret => 
      ret.id === id ? { ...ret, status: ret.status === 'Open' ? 'Closed' : 'Open' } : ret
    ));
  };

  const calculateTotal = (field) => {
    return returns.reduce((sum, ret) => sum + (parseFloat(ret[field]) || 0), 0);
  };

  const onSubmit = async (data) => {
    // Validate that there's at least one return entry
    if (!returns || returns.length === 0) {
      alert('Please add at least one return case');
      setIsLoading(false);
      return;
    }

    // Check if any return has empty required fields
    const hasEmptyRequired = returns.some(r => 
      !r.customer || !r.partNo || !r.partName || !r.reason
    );

    if (hasEmptyRequired) {
      alert('⚠️ Please fill in all required fields:\n• Customer\n• Part No.\n• Part Name\n• Reason for rejection');
      return;
    }

    setIsLoading(true);
    try {
      const totalQuantity = returns.reduce((sum, r) => sum + (parseFloat(r.quantity) || 0), 0);
      const totalAmount = returns.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
      const totalReworkCost = returns.reduce((sum, r) => sum + (parseFloat(r.reworkCost) || 0), 0);
      const totalReworkableQty = returns.reduce((sum, r) => sum + (parseFloat(r.reworkableQty) || 0), 0);
      const totalScrapQty = returns.reduce((sum, r) => sum + (parseFloat(r.finalScrapQty) || 0), 0);

      const payload = {
        formType: "return",
        formData: JSON.stringify({
          ...data,
          returns: returns,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          formType: "Customer Return Form",
          totalReturns: returns.length,
          totalOpenCases: returns.filter(r => r.status === 'Open').length,
          totalClosedCases: returns.filter(r => r.status === 'Closed').length,
          totalQuantity,
          totalAmount,
          totalReworkCost,
          totalReworkableQty,
          totalScrapQty,
          submittedBy: user?.name || user?.email || "anonymous",
          submittedAt: new Date().toISOString(),
          userEmail: user?.email || '',
          userRole: user?.role || ''
        }),
        createdBy: user?.name || user?.email || "anonymous",
        companyName: data.companyName || "",
        customerName: data.customerName || "",
        status: "submitted",
        department: user?.department || "Quality",
        preparedBy: user?.name || data.preparedBy || "",
        formDate: new Date().toISOString()
      };

      console.log("📤 Submitting return form:", payload);
      
      const result = await api.customerForms.createForm(payload);
      
      // Get form ID
      let formId = null;
      if (result?.data?.id) formId = result.data.id;
      else if (result?.id) formId = result.id;
      else if (result?.data) formId = result.data;
      else if (typeof result === 'number' || typeof result === 'string') formId = result;
      
      console.log("✅ Form created with ID:", formId);
      
      // Try to create forum (non-blocking)
      try {
        if (formId) {
          await api.client.post('/forum/8d/groups', {
            groupId: `CF-${formId}`,
            groupName: `Return - ${data.customerName || data.companyName || 'Form ' + formId}`,
            description: `Customer Return Form - ${formId}`,
            createdBy: user?.email || user?.name || "system",
            members: [user?.email || user?.name].filter(Boolean)
          });
        }
      } catch (forumError) {
        console.error('Forum creation skipped:', forumError);
      }
      
      alert('✅ Return form submitted successfully!');
      navigate('/customer/return/dashboard');
      
    } catch (error) {
      console.error('❌ Error submitting form:', error);
      alert('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header with Dummy Data Button */}
      <div className="mb-8 bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customer Return Tracker Sheet</h1>
            <p className="text-gray-600">Track and manage customer returns and rework</p>
          </div>
          <div className="flex items-center space-x-4">
            {/* DUMMY DATA BUTTONS */}
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={fillDummyData}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
              >
                <FileText className="h-4 w-4 mr-2" />
                Fill Dummy Data
              </button>
              {showDummyData && (
                <button
                  type="button"
                  onClick={clearAllData}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear All
                </button>
              )}
            </div>
            <div className="text-center px-4 border-l border-gray-200">
              <div className="text-2xl font-bold text-red-600">{returns.length}</div>
              <div className="text-sm text-gray-500">Total Returns</div>
            </div>
            <div className="text-center px-4">
              <div className="text-2xl font-bold text-blue-600">
                {returns.filter(r => r.status === 'Open').length}
              </div>
              <div className="text-sm text-gray-500">Open Cases</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name
            </label>
            <input
              type="text"
              {...register("companyName")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter company name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer Name
            </label>
            <input
              type="text"
              {...register("customerName")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter customer name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prepared By
            </label>
            <input
              type="text"
              {...register("preparedBy")}
              defaultValue={user?.name || ''}
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <input
              type="text"
              value={user?.department || 'Quality'}
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
              readOnly
            />
          </div>
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">Return Cases</h2>
          <button
            type="button"
            onClick={addReturn}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Return Case
          </button>
        </div>

        <div className="overflow-x-auto" style={{ maxHeight: '600px', overflowY: 'auto' }}>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer*</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Part No.*</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Part Name*</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason*</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rework</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Scrap</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {returns.map((ret, index) => (
                <tr key={ret.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2">
                    <input
                      type="date"
                      value={ret.date}
                      onChange={(e) => updateReturn(ret.id, 'date', e.target.value)}
                      className="w-32 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ret.customer}
                      onChange={(e) => updateReturn(ret.id, 'customer', e.target.value)}
                      className="w-32 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Customer"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ret.partNo}
                      onChange={(e) => updateReturn(ret.id, 'partNo', e.target.value)}
                      className="w-32 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Part No."
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ret.partName}
                      onChange={(e) => updateReturn(ret.id, 'partName', e.target.value)}
                      className="w-32 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Part Name"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={ret.quantity}
                      onChange={(e) => updateReturn(ret.id, 'quantity', e.target.value)}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="0"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={ret.amount}
                      onChange={(e) => updateReturn(ret.id, 'amount', e.target.value)}
                      className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={ret.reason}
                      onChange={(e) => updateReturn(ret.id, 'reason', e.target.value)}
                      className="w-40 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Reason"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <div className="space-y-1">
                      <input
                        type="number"
                        value={ret.reworkableQty}
                        onChange={(e) => updateReturn(ret.id, 'reworkableQty', e.target.value)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="Qty"
                      />
                      <input
                        type="number"
                        value={ret.reworkCost}
                        onChange={(e) => updateReturn(ret.id, 'reworkCost', e.target.value)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="Cost"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <div className="space-y-1">
                      <input
                        type="number"
                        value={ret.nonReworkableQty}
                        onChange={(e) => updateReturn(ret.id, 'nonReworkableQty', e.target.value)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="Qty"
                      />
                      <input
                        type="number"
                        value={ret.finalScrapQty}
                        onChange={(e) => updateReturn(ret.id, 'finalScrapQty', e.target.value)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="Final"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(ret.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${
                        ret.status === 'Open'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {ret.status === 'Open' ? (
                        <>
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Open
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Closed
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      onClick={() => removeReturn(ret.id)}
                      className="text-red-600 hover:text-red-800 text-sm flex items-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Rework Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Rework & Analysis Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Review Team (Prod. and Quality)
            </label>
            <input
              type="text"
              {...register("reviewTeam")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter review team members"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rework Team
            </label>
            <input
              type="text"
              {...register("reworkTeam")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter rework team members"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tentative Rework Cost (₹)
            </label>
            <input
              type="number"
              {...register("tentativeReworkCost")}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter estimated cost"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Analysis and Actions Taken
          </label>
          <textarea
            {...register("analysisActions")}
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Enter detailed root cause analysis and corrective actions taken..."
          />
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-sm text-gray-600">Total Quantity</div>
            <div className="text-xl font-bold text-gray-900">{calculateTotal('quantity')}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-sm text-gray-600">Total Amount</div>
            <div className="text-xl font-bold text-gray-900">₹{calculateTotal('amount').toLocaleString()}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-sm text-gray-600">Total Rework Cost</div>
            <div className="text-xl font-bold text-gray-900">₹{calculateTotal('reworkCost').toLocaleString()}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-sm text-gray-600">Open/Closed</div>
            <div className="text-xl font-bold text-gray-900">
              {returns.filter(r => r.status === 'Open').length} / {returns.filter(r => r.status === 'Closed').length}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Are you sure you want to reset all data?')) {
              reset();
              clearAllData();
            }
          }}
          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          disabled={isSubmitting || isLoading}
        >
          Reset Form
        </button>
        <button
          type="button"
          onClick={handleSubmit(onSubmit)}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting || isLoading}
        >
          <Save className="h-5 w-5 mr-2" />
          {isLoading ? 'Saving...' : 'Save Return Tracker'}
        </button>
      </div>
    </div>
  );
};

export default CustomerReturn;
