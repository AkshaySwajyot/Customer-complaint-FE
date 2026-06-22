import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  X, Download, ZoomIn, ZoomOut,
  Maximize2, Minimize2, FileText,
  ChevronLeft, Loader, AlertCircle,
  Star
} from 'lucide-react';
import api from '../../../services/api';

const SatisfactionPreview = ({ user }) => {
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
      console.log('Form response:', response); // Debug log
      setForm(response);
    } catch (err) {
      console.error('Error fetching form:', err);
      setError('Failed to load form data');
    } finally {
      setLoading(false);
    }
  };

  // Parse form data with proper rating handling
  const parseFormData = () => {
    if (!form || !form.formData) return null;
    
    try {
      let formData;
      
      if (typeof form.formData === 'string') {
        try {
          formData = JSON.parse(form.formData);
        } catch (parseError) {
          console.error('Failed to parse formData string:', parseError);
          return null;
        }
      } else {
        formData = form.formData;
      }
      
      console.log('Parsed form data:', formData); // Debug log
      console.log('Ratings data:', formData.ratings); // Debug log
      
      // Check if ratings exist and process them
      let processedRatings = {};
      if (formData.ratings) {
        // Handle both old and new format
        Object.keys(formData.ratings).forEach(key => {
          const rating = formData.ratings[key];
          if (rating && typeof rating === 'object' && 'rating' in rating) {
            // New format: { rating: "3", remark: "comment" }
            processedRatings[key] = {
              rating: rating.rating || rating.rating === 0 ? rating.rating.toString() : '',
              remark: rating.remark || ''
            };
          } else if (rating || rating === 0) {
            // Old format: just a number/string
            processedRatings[key] = {
              rating: rating.toString(),
              remark: ''
            };
          } else {
            // Empty rating
            processedRatings[key] = {
              rating: '',
              remark: ''
            };
          }
        });
      }
      
      return {
        companyName: formData.companyName || form.companyName || 'N/A',
        customerName: formData.customerName || form.customerName || 'N/A',
        reviewPeriod: formData.reviewPeriod || formData.period || 'N/A',
        ratings: processedRatings,
        companyRank: formData.companyRank || formData.ranking || 'A',
        improvementAreas: formData.improvementAreas || '',
        otherSuggestions: formData.otherSuggestions || '',
        dissatisfactionIndicators: formData.dissatisfactionIndicators || '',
        signature: formData.signature || formData.respondentName || 'N/A',
        designation: formData.designation || 'N/A',
        signatureDate: formData.signatureDate || form.createdAt?.split('T')[0] || 'N/A',
        averageRating: formData.averageRating || 'N/A'
      };
    } catch (err) {
      console.error('Error parsing form data:', err);
      console.error('Form data that caused error:', form?.formData); // Debug log
      return null;
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await api.customerForms.downloadPdf(form.id, 'satisfaction');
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
            onClick={() => navigate('/customer/satisfaction/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const formData = parseFormData();
  console.log('Form data for display:', formData); // Debug log
  
  if (!formData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Invalid Form Data</h3>
          <p className="text-gray-600">The form data could not be parsed</p>
          <button
            onClick={() => navigate('/customer/satisfaction/dashboard')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const companyName = formData.companyName;
  const customerName = formData.customerName;
  const reviewPeriod = formData.reviewPeriod;
  const ratings = formData.ratings || {};
  const companyRank = formData.companyRank;
  const averageRating = formData.averageRating;

  // Define all criteria including sub-items
  const criteriaList = [
    // Main Quality Criteria (1.x)
    { key: '1', description: 'Quality', isHeader: true },
    { key: '1.1', description: 'Consistency in Product Quality to meet specified requirement / needs', indent: 1 },
    { key: '1.1_a', description: 'a) Chemical Properties', indent: 2 },
    { key: '1.1_b', description: 'b) Mechanical Properties', indent: 2 },
    { key: '1.1_c', description: 'c) Dimensional', indent: 2 },
    { key: '1.1_d', description: 'd) Draw Ability', indent: 2 },
    { key: '1.1_e', description: 'e) Appearance', indent: 2 },
    { key: '1.1_f', description: 'f) Product Performance', indent: 2 },
    { key: '1.2', description: 'Knowledge about the products being supplied', indent: 1 },
    { key: '1.3', description: 'Response time for attending quality problems and timely corrective action taken for avoiding recurrences', indent: 1 },
    { key: '1.4', description: 'Line Disruptions / Stoppage due to Quality / Delivery problems', indent: 1 },
    { key: '1.5', description: 'Field Returns / Warranty Issues', indent: 1 },
    { key: '1.6', description: 'Supplies are mostly cleared for direct use', indent: 1 },
    { key: '1.7', description: 'Any Notification / Penalty imposed due to Quality / Delivery Problems', indent: 1 },
    
    // Cost Criteria (2.x)
    { key: '2', description: 'Cost', isHeader: true },
    { key: '2.1', description: 'Fair pricing / transparency in dealings', indent: 1 },
    { key: '2.2', description: 'Competitive prices and minor inflation\'s absorbed through productivity', indent: 1 },
    
    // Delivery Criteria (3.x)
    { key: '3', description: 'Delivery', isHeader: true },
    { key: '3.1', description: 'Supplies are made as per customer releases', indent: 1 },
    { key: '3.2', description: 'Products supplied as per agreed packing norms.', indent: 1 },
    { key: '3.3', description: 'Supplies are properly identified.', indent: 1 },
    { key: '3.4', description: 'Defective supplies/ rejections are negligible.', indent: 1 },
    { key: '3.5', description: 'Response to customer\'s production schedule changes', indent: 1 },
    { key: '3.6', description: 'Correctness of documentation', indent: 1 },
    { key: '3.7', description: 'Timely receipt of documentation', indent: 1 },
    { key: '3.8', description: 'Timely information (Delivery status)', indent: 1 },
    { key: '3.9', description: 'Premium freight paid if any', indent: 1 },
    
    // Management Criteria (4.x)
    { key: '4', description: 'Management', isHeader: true },
    { key: '4.1', description: 'Supports customer\'s vision and goal', indent: 1 },
    { key: '4.2', description: 'Solution oriented approach', indent: 1 },
    { key: '4.3', description: 'Attitudes of our employees to your needs', indent: 1 },
    { key: '4.4', description: 'Accessibility of key personnel', indent: 1 },
    { key: '4.5', description: 'Positive management attitude to your needs', indent: 1 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 mt-5">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/customer/satisfaction/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Customer Satisfaction Preview
                </h1>
                <p className="text-sm text-gray-600">
                  ID: {form.id} • Created: {new Date(form.createdAt).toLocaleDateString()}
                </p>
                {averageRating && averageRating !== 'N/A' && (
                  <p className="text-sm text-blue-600 font-medium mt-1">
                    Average Rating: {averageRating}/5
                  </p>
                )}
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
                Customer Satisfaction Details
              </h2>
              <div className="text-sm text-gray-500">
                Customer: <span className="font-medium">{customerName}</span>
              </div>
            </div>
            
            {/* Form content with zoom */}
            <div style={{ zoom: `${zoom}%` }}>
              <div className="bg-white font-sans" style={{ overflow: 'auto' }}>
                {/* Header */}
                <div className="border-b-2 border-black mb-4">
                  <div className="text-center py-2">
                    <h1 className="text-xl font-bold">{companyName}</h1>
                  </div>
                </div>

                {/* Form Title */}
                <div className="text-center mb-6">
                  <h2 className="text-lg font-bold">Customer Satisfaction Assessment Form</h2>
                </div>

                {/* Customer Info */}
                <div className="mb-6">
                  <div className="flex mb-2">
                    <div className="w-48 font-bold">Customer Name :</div>
                    <div className="flex-1">{customerName}</div>
                  </div>
                  <div className="flex">
                    <div className="w-48 font-bold">Period Under Review:</div>
                    <div className="flex-1">{reviewPeriod}</div>
                  </div>
                </div>

                {/* Rating Table */}
                <div className="mb-4">
                  <table className="min-w-full border-collapse border border-gray-800">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          Sl. #
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          Criteria Description
                        </th>
                        <th colSpan="5" className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          Rating (1-5)
                        </th>
                        <th className="border border-gray-800 px-3 py-2 text-center font-bold text-sm">
                          Comments / Remarks
                        </th>
                      </tr>
                      <tr className="bg-gray-50">
                        <th></th>
                        <th></th>
                        {['1', '2', '3', '4', '5'].map(num => (
                          <th key={num} className="border border-gray-800 px-2 py-1 text-center font-bold text-xs">
                            {num}
                          </th>
                        ))}
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Display actual ratings from saved data */}
                      {criteriaList.map((criteria, index) => {
                        const ratingData = ratings[criteria.key];
                        const ratingValue = ratingData?.rating;
                        const remark = ratingData?.remark || '';
                        
                        if (criteria.isHeader) {
                          // Header row (Quality, Cost, Delivery, Management)
                          return (
                            <tr key={criteria.key} className="bg-gray-100">
                              <td className="border border-gray-800 px-3 py-2 text-center font-bold">
                                {criteria.key}
                              </td>
                              <td className="border border-gray-800 px-3 py-2 font-bold">
                                {criteria.description}
                              </td>
                              {[1, 2, 3, 4, 5].map(() => (
                                <td key={`${criteria.key}-${Math.random()}`} className="border border-gray-800 px-2 py-1"></td>
                              ))}
                              <td className="border border-gray-800 px-3 py-2 text-center font-bold">
                                Comments
                              </td>
                            </tr>
                          );
                        }
                        
                        // Regular criteria row
                        return (
                          <tr key={criteria.key} className="hover:bg-gray-50">
                            <td className="border border-gray-800 px-3 py-2 text-center text-sm">
                              {criteria.key}
                            </td>
                            <td className={`border border-gray-800 px-3 py-2 text-sm ${
                              criteria.indent === 2 ? 'pl-8' : 
                              criteria.indent === 1 ? 'pl-4' : ''
                            }`}>
                              {criteria.description}
                            </td>
                            {[1, 2, 3, 4, 5].map(num => (
                              <td key={num} className="border border-gray-800 px-2 py-1 text-center">
                                {ratingValue && parseInt(ratingValue) === num ? (
                                  <span className="text-green-600 font-bold text-lg">✓</span>
                                ) : ''}
                              </td>
                            ))}
                            <td className="border border-gray-800 px-3 py-2 text-sm min-w-[200px]">
                              {remark ? (
                                <div className="text-gray-700 italic text-xs">
                                  "{remark}"
                                </div>
                              ) : (
                                <div className="text-gray-400 text-xs">-</div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      
                      {/* Section 5: Any other */}
                      <tr className="bg-gray-100">
                        <td className="border border-gray-800 px-3 py-2 text-center font-bold">
                          5
                        </td>
                        <td className="border border-gray-800 px-3 py-2 font-bold">
                          Any other, (Please specify)
                        </td>
                        <td colSpan="5" className="border border-gray-800 px-3 py-2 text-center font-bold">
                          RANK
                        </td>
                        <td className="border border-gray-800 px-3 py-2"></td>
                      </tr>
                      
                      {/* Ranking Options Row */}
                      <tr>
                        <td className="border border-gray-800 px-3 py-2"></td>
                        <td className="border border-gray-800 px-3 py-2"></td>
                        {['A (Top)', 'B', 'C', 'D', 'E (Poor)'].map((rank, index) => (
                          <td key={rank} className="border border-gray-800 px-2 py-1 text-center text-xs font-bold">
                            {rank}
                          </td>
                        ))}
                        <td className="border border-gray-800 px-3 py-2"></td>
                      </tr>
                      
                      {/* Section 6: Company Ranking */}
                      <tr>
                        <td className="border border-gray-800 px-3 py-2 text-center font-bold">
                          6
                        </td>
                        <td className="border border-gray-800 px-3 py-2 font-bold">
                          How do you rank Our Company as compared to other similar Suppliers?
                        </td>
                        {['A', 'B', 'C', 'D', 'E'].map(rank => (
                          <td key={rank} className="border border-gray-800 px-2 py-1 text-center">
                            {companyRank.toUpperCase() === rank ? (
                              <span className="text-green-600 font-bold text-lg">✓</span>
                            ) : ''}
                          </td>
                        ))}
                        <td className="border border-gray-800 px-3 py-2">
                          {formData?.improvementAreas ? (
                            <div className="text-gray-700 text-xs italic">
                              Note: Rank {companyRank}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                      
                      {/* Section 6.1: Improvement Areas */}
                      <tr>
                        <td className="border border-gray-800 px-3 py-2 text-center font-bold">
                          6.1
                        </td>
                        <td className="border border-gray-800 px-3 py-2 font-bold">
                          If our rank as is lower, please suggest areas for improvements
                        </td>
                        <td colSpan="5" className="border border-gray-800 px-3 py-2">
                          {formData?.improvementAreas && formData.improvementAreas.trim() ? (
                            <span className="text-gray-700">{formData.improvementAreas}</span>
                          ) : (
                            <span className="text-gray-400">No suggestions provided</span>
                          )}
                        </td>
                        <td className="border border-gray-800 px-3 py-2"></td>
                      </tr>
                      
                      {/* Section 7: Other Suggestions */}
                      <tr>
                        <td className="border border-gray-800 px-3 py-2 text-center font-bold">
                          7
                        </td>
                        <td className="border border-gray-800 px-3 py-2 font-bold">
                          Any other suggestions?
                        </td>
                        <td colSpan="5" className="border border-gray-800 px-3 py-2">
                          {formData?.otherSuggestions && formData.otherSuggestions.trim() ? (
                            <span className="text-gray-700">{formData.otherSuggestions}</span>
                          ) : (
                            <span className="text-gray-400">No suggestions provided</span>
                          )}
                        </td>
                        <td className="border border-gray-800 px-3 py-2"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Dissatisfaction Indicators Section */}
                <div className="mt-8 mb-6">
                  <h3 className="text-center font-bold text-lg mb-4">
                    Kindly specify any Specific Dis-satisfaction Indicators or Improvements required by you
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {/* Left Column */}
                    <div className="border border-gray-800 p-3">
                      <h4 className="font-bold mb-2">Dis-satisfaction Indicators (Suggested by Customers)</h4>
                      <div className="min-h-[100px] border border-gray-400 rounded p-2">
                        {formData?.dissatisfactionIndicators && formData.dissatisfactionIndicators.trim() ? 
                          formData.dissatisfactionIndicators : 
                          <span className="text-gray-400">No dissatisfaction indicators specified</span>}
                      </div>
                    </div>
                    
                    {/* Right Column */}
                    <div className="border border-gray-800 p-3">
                      <h4 className="font-bold mb-2">
                        Dis-satisfaction Indicators observed above <br />
                        <span className="text-sm font-normal">(If no indicators are suggested by Customer)</span>
                      </h4>
                      <div className="min-h-[100px] border border-gray-400 rounded p-2 text-gray-400">
                        {/* This would be filled by the company reviewing the form */}
                        [To be filled by company representative]
                      </div>
                    </div>
                  </div>
                </div>

                {/* Signature Section */}
                <div className="mt-8 mb-6">
                  <div className="flex">
                    {/* Left Column - Signature and Date */}
                    <div className="w-1/2">
                      <div className="mb-4">
                        <div className="font-bold">Signature:</div>
                        <div className="mt-2 border-b border-gray-800 w-48"></div>
                      </div>
                      <div className="mb-4">
                        <div className="font-bold">Date:</div>
                        <div className="mt-2">{formData?.signatureDate}</div>
                      </div>
                    </div>
                    
                    {/* Right Column - Name and Designation */}
                    <div className="w-1/2">
                      <div className="mb-4">
                        <div className="font-bold">Name:</div>
                        <div className="mt-2 font-medium">{formData?.signature}</div>
                      </div>
                      <div className="mb-4">
                        <div className="font-bold">Designation:</div>
                        <div className="mt-2 font-medium">{formData?.designation}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center text-sm text-gray-600 p-4 bg-gray-50 rounded-lg border border-gray-300">
                  Thank you for sparing your valuable time
                </div>

                {/* Form Reference Number */}
                <div className="mt-2 text-right text-xs text-gray-500">
                  F02/PA/MKT/03 (Rev No & Rev Date 1/04/2018)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SatisfactionPreview;