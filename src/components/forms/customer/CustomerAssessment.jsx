import React, { useState } from 'react';
import { useForm, } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Save, Download, Printer, Calendar, User, Package } from 'lucide-react';
import api from '../../services/api';


const CustomerAssessment = ({ user }) => {
const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm();
  const [customers, setCustomers] = useState([
    {
      srNo: 1,
      customerName: 'Tech Auto Pvt Ltd',
      partsSupplied: 'Engine Components',
      evaluatedOn: '2024-01-15',
      dueOn: '2025-01-15',
      remarks: 'Satisfactory performance'
    }
  ]);

  const onSubmit = async (data) => {
  setIsLoading(true);
  try {
    const payload = {
      formType: "assessment",
      formData: JSON.stringify({
        ...data,
        customers: customers,
        createdAt: new Date().toISOString(),
        formType: "Customer Assessment Schedule"
      }),
      createdBy: user?.name || user?.email || "anonymous",
      companyName: data.companyName || "",
      customerName: data.customerName || "",
      status: "draft",
      department: user?.department || "",
      preparedBy: user?.name || data.preparedBy || "",
      formDate: new Date().toISOString()
    };

    console.log("Submitting assessment form...");
    const result = await api.customerForms.createForm(payload);
    console.log("Form submission result:", result);

    // ✅ FIX: Check both result.data.id and result.id
    let formId = null;
    if (result && result.data && result.data.id) {
      formId = result.data.id;
    } else if (result && result.id) {
      formId = result.id; // Direct ID
    } else {
      console.error("No ID found in result:", result);
      alert('Form saved but no ID returned. Please check console.');
      return;
    }
    
    console.log("✅ Form created with ID:", formId);
    
    // ✅ CREATE FORUM FOR THIS ASSESSMENT
    try {
      const forumData = {
        groupId: `CF-${formId}`,
        groupName: `Assessment - ${data.customerName || data.companyName || 'Form ' + formId}`,
        description: `Customer Assessment Form - ${data.companyName || 'Form ID: ' + formId}`,
        createdBy: user.email,
        members: [user.email] // Just the creator
      };

      console.log("Creating forum with data:", forumData);
      
      const forumResponse = await api.client.post('/forum/8d/groups', forumData);
      console.log(`✅ Forum created successfully: CF-${formId}`, forumResponse?.data);
      alert('Form submitted successfully! Discussion forum created.');
    } catch (forumError) {
      console.error("Forum creation error:", forumError);
      alert('Form submitted successfully! (Forum creation skipped due to error)');
    }
    
    // Reset form
    reset();
    setCustomers([{
      srNo: 1,
      customerName: '',
      partsSupplied: '',
      evaluatedOn: '',
      dueOn: '',
      remarks: ''
    }]);
    
  } catch (error) {
    console.error('Error:', error);
    console.error('Error details:', error.response?.data || error.message);
    alert('Error saving form: ' + (error.response?.data?.message || error.message || error.toString()));
  } finally {
    setIsLoading(false);
  }
};

  const addCustomer = () => {
    const newCustomer = {
      srNo: customers.length + 1,
      customerName: '',
      partsSupplied: '',
      evaluatedOn: '',
      dueOn: '',
      remarks: ''
    };
    setCustomers([...customers, newCustomer]);
  };

  const removeCustomer = (index) => {
    const updated = [...customers];
    updated.splice(index, 1);
    // Update serial numbers
    updated.forEach((cust, idx) => {
      cust.srNo = idx + 1;
    });
    setCustomers(updated);
  };

  const updateCustomer = (index, field, value) => {
    const updated = [...customers];
    updated[index][field] = value;
    setCustomers(updated);
  };

  const handlePrint = () => {
    window.print();
  };

  

  return (
    <div className="min-h-screen bg-gray-50 p-6">
<button
  onClick={() => navigate('/customer/dashboard')}
  className="flex items-center text-blue-600 hover:text-blue-800 mb-6 mt-4"
>
  <ArrowLeft className="h-5 w-5 mr-2" />
  Back to Dashboard
</button>      {/* Header */}
      <div className="mb-8 bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customer Assessment Schedule</h1>
            <p className="text-gray-600">Manage customer satisfaction evaluation schedule</p>
          </div>
          
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company Name
              </label>
              <input
                type="text"
                {...register("companyName", { required: "Company name is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter company name"
              />
              {errors.companyName && (
                <p className="text-red-500 text-sm mt-1">{errors.companyName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prepared By
              </label>
              <input
                type="text"
                {...register("preparedBy")}
                defaultValue={user?.name || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                readOnly
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                {...register("date", { required: "Date is required" })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.date && (
                <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <input
                type="text"
                {...register("department")}
                defaultValue={user?.department || ''}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                readOnly
              />
            </div>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">Customer Assessment List</h2>
          <button
            onClick={addCustomer}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <User className="h-4 w-4 mr-2" />
            Add Customer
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
                  NAME OF THE CUSTOMER
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  PARTS BEING SUPPLIED
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  EVALUATED ON
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  NEXT EVALUATION DUE ON
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  REMARKS
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ACTIONS
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.map((customer, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {customer.srNo}
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={customer.customerName}
                      onChange={(e) => updateCustomer(index, 'customerName', e.target.value)}
                      className="w-full px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      placeholder="Customer name"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={customer.partsSupplied}
                      onChange={(e) => updateCustomer(index, 'partsSupplied', e.target.value)}
                      className="w-full px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      placeholder="Parts supplied"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="date"
                      value={customer.evaluatedOn}
                      onChange={(e) => updateCustomer(index, 'evaluatedOn', e.target.value)}
                      className="w-full px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="date"
                      value={customer.dueOn}
                      onChange={(e) => updateCustomer(index, 'dueOn', e.target.value)}
                      className="w-full px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={customer.remarks}
                      onChange={(e) => updateCustomer(index, 'remarks', e.target.value)}
                      className="w-full px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter remarks"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => removeCustomer(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Note Section */}
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
        <div className="flex">
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              <strong>Note:</strong> Customer Satisfaction Evaluation to be carried once in a year
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={() => reset()}
          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          disabled={isSubmitting}
        >
          Reset
        </button>
        <button
    type="button"
    onClick={handleSubmit(onSubmit)}
    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
    disabled={isSubmitting || isLoading}
>
    <Save className="h-5 w-5 mr-2" />
    {isLoading ? 'Saving...' : isSubmitting ? 'Saving...' : 'Save Assessment'}
</button>
      </div>
    </div>
  );
};

export default CustomerAssessment;       
