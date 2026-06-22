import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, AlertCircle, Clock, CheckCircle, Users, FileText } from 'lucide-react';
import api from '../../services/api';

const CustomerComplaint = ({ user }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm();
  const [complaints, setComplaints] = useState([
    {
      id: 1,
      srNo: 1,
      customer: '',
      nature: '',
      dates: {
        receipt: new Date().toISOString().split('T')[0],
        forwarded: '',
        action: '',
        closed: ''
      },
      status: 'Open'
    }
  ]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      // Engineer ONLY submits basic info and complaints list
      const payload = {
        formType: "complaint",
        formData: JSON.stringify({
          companyName: data.companyName,
          customerName: data.customerName,
          complaints: complaints,
          maintainedBy: user?.name || user?.email || "anonymous",
          department: user?.department || "",
          // Manager sections - EMPTY when engineer submits
          cftTeam: "",
          priority: "",
          rootCause: "",
          correctiveActions: "",
          preventiveActions: "",
          customerResponse: "",
          satisfactionLevel: "",
          followupRequired: "",
          // Technical fields
          createdAt: new Date().toISOString(),
          formType: "Customer Complaint Register"
        }),
        createdBy: user?.email || user?.username || "anonymous",
        companyName: data.companyName || "",
        customerName: data.customerName || "",
        status: "submitted", // When engineer submits, status is "submitted" (not draft)
        department: user?.department || "",
        preparedBy: user?.name || data.maintainedBy || "",
        formDate: new Date().toISOString()
      };

      console.log("Submitting complaint form...");
      const result = await api.customerForms.createForm(payload);
      console.log("Complaint submission result:", result);

      // Get form ID
      let formId = null;
      if (result && result.data && result.data.id) {
        formId = result.data.id;
      } else if (result && result.id) {
        formId = result.id;
      } else {
        console.error("No ID found in result:", result);
        alert('Complaint registered but no ID returned.');
        return;
      }
      
      console.log("✅ Complaint form created with ID:", formId);
      
      // Create forum for this complaint
      try {
        const forumData = {
          groupId: `CF-${formId}`,
          groupName: `Complaint - ${data.customerName || data.companyName || 'Form ' + formId}`,
          description: `Customer Complaint Register - ${data.companyName || 'Form ID: ' + formId}`,
          createdBy: user.email,
          members: [user.email]
        };

        await api.client.post('/forum/8d/groups', forumData);
        console.log(`✅ Complaint forum created: CF-${formId}`);
        alert('Complaint registered successfully! It will be reviewed by Manager.');
      } catch (forumError) {
        console.error("Forum creation error:", forumError);
        alert('Complaint registered successfully!');
      }
      
      // Reset form
      reset();
      setComplaints([{
        id: 1,
        srNo: 1,
        customer: '',
        nature: '',
        dates: {
          receipt: new Date().toISOString().split('T')[0],
          forwarded: '',
          action: '',
          closed: ''
        },
        status: 'Open'
      }]);
      
    } catch (error) {
      console.error('Error submitting complaint:', error);
      console.error('Error details:', error.response?.data || error.message);
      alert('Error submitting complaint: ' + (error.response?.data?.message || error.message || error.toString()));
    } finally {
      setIsLoading(false);
    }
  };

  const addComplaint = () => {
    const newComplaint = {
      id: complaints.length + 1,
      srNo: complaints.length + 1,
      customer: '',
      nature: '',
      dates: {
        receipt: new Date().toISOString().split('T')[0],
        forwarded: '',
        action: '',
        closed: ''
      },
      status: 'Open'
    };
    setComplaints([...complaints, newComplaint]);
  };

  const removeComplaint = (id) => {
    const updated = complaints.filter(c => c.id !== id);
    // Update serial numbers
    updated.forEach((comp, idx) => {
      comp.srNo = idx + 1;
    });
    setComplaints(updated);
  };

  const updateComplaint = (id, field, value) => {
    if (field.startsWith('dates.')) {
      const dateField = field.split('.')[1];
      setComplaints(complaints.map(c => 
        c.id === id 
          ? { ...c, dates: { ...c.dates, [dateField]: value } }
          : c
      ));
    } else {
      setComplaints(complaints.map(c => 
        c.id === id ? { ...c, [field]: value } : c
      ));
    }
  };

  const toggleStatus = (id) => {
    setComplaints(complaints.map(c => 
      c.id === id ? { ...c, status: c.status === 'Open' ? 'Closed' : 'Open' } : c
    ));
  };

  const getStatusCount = (status) => {
    return complaints.filter(c => c.status === status).length;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8 bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customer Complaint Register</h1>
            <p className="text-gray-600">Register customer complaints (Manager will complete analysis)</p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{getStatusCount('Closed')}</div>
              <div className="text-sm text-gray-500">Resolved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{getStatusCount('Open')}</div>
              <div className="text-sm text-gray-500">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{complaints.length}</div>
              <div className="text-sm text-gray500">Total</div>
            </div>
          </div>
        </div>

        {/* Basic Info - Engineer fills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name *
            </label>
            <input
              type="text"
              {...register("companyName", { required: "Company name is required" })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter company name"
            />
            {errors.companyName && (
              <p className="text-red-500 text-sm mt-1">{errors.companyName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Customer Name *
            </label>
            <input
              type="text"
              {...register("customerName", { required: "Customer name is required" })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Enter customer name"
            />
            {errors.customerName && (
              <p className="text-red-500 text-sm mt-1">{errors.customerName.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Register Maintained By
            </label>
            <input
              type="text"
              {...register("maintainedBy")}
              defaultValue={user?.name || ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              readOnly
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <input
              type="text"
              {...register("department")}
              defaultValue={user?.department || ''}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              readOnly
            />
          </div>
        </div>
      </div>

      {/* Complaints Table - ONLY section engineer fills */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">Complaints List *</h2>
            <button
              type="button"
              onClick={addComplaint}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              Add Complaint
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SR.NO
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CUSTOMER *
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    NATURE OF COMPLAINT *
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    DATES
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    STATUS
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ACTIONS
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {complaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {complaint.srNo}
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={complaint.customer}
                        onChange={(e) => updateComplaint(complaint.id, 'customer', e.target.value)}
                        className="w-full px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                        placeholder="Customer name"
                        required
                      />
                    </td>
                    <td className="px-6 py-4">
                      <textarea
                        value={complaint.nature}
                        onChange={(e) => updateComplaint(complaint.id, 'nature', e.target.value)}
                        className="w-full px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                        placeholder="Nature of complaint"
                        rows="2"
                        required
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500 w-20">Receipt:</span>
                          <input
                            type="date"
                            value={complaint.dates.receipt}
                            onChange={(e) => updateComplaint(complaint.id, 'dates.receipt', e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                            required
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500 w-20">Forwarded:</span>
                          <input
                            type="date"
                            value={complaint.dates.forwarded}
                            onChange={(e) => updateComplaint(complaint.id, 'dates.forwarded', e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500 w-20">Action:</span>
                          <input
                            type="date"
                            value={complaint.dates.action}
                            onChange={(e) => updateComplaint(complaint.id, 'dates.action', e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                        {complaint.status === 'Closed' && (
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500 w-20">Closed:</span>
                            <input
                              type="date"
                              value={complaint.dates.closed}
                              onChange={(e) => updateComplaint(complaint.id, 'dates.closed', e.target.value)}
                              className="px-2 py-1 border border-gray-300 rounded text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleStatus(complaint.id)}
                        className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          complaint.status === 'Open'
                            ? 'bg-red-100 text-red-800 hover:bg-red-200'
                            : 'bg-green-100 text-green-800 hover:bg-green-200'
                        }`}
                      >
                        {complaint.status === 'Open' ? (
                          <>
                            <AlertCircle className="h-3 w-3 mr-1" />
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
                    <td className="px-6 py-4 whitespace-nowrap">
                      {complaints.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeComplaint(complaint.id)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {complaints.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No complaints added. Click "Add Complaint" to start.
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="text-sm text-gray-600">
              <strong>Note:</strong> Manager will complete the analysis (CFT Team, Root Cause, Corrective Actions, etc.) in the next step.
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => {
              reset();
              setComplaints([{
                id: 1,
                srNo: 1,
                customer: '',
                nature: '',
                dates: {
                  receipt: new Date().toISOString().split('T')[0],
                  forwarded: '',
                  action: '',
                  closed: ''
                },
                status: 'Open'
              }]);
            }}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Reset
          </button>
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
            disabled={isSubmitting || isLoading}
          >
            <Save className="h-5 w-5 mr-2" />
            {isLoading ? 'Submitting...' : isSubmitting ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerComplaint;
