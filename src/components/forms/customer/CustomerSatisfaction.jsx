// src/components/forms/customer/CustomerSatisfaction.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Save, Star, ChartBar, Send, CheckCircle, ArrowLeft, 
  Award, TrendingUp, Package, Users, Share2, Home,
  ThumbsDown, ThumbsUp, AlertCircle, Check, X,
  Loader, Clock, AlertTriangle, Save as SaveIcon,
  MessageSquare, Edit2, ChevronDown, Search, UserPlus,
  CheckSquare, Square, Mail, FileText, Eye, EyeOff
} from 'lucide-react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import ShareFormModal from './ShareFormModal';

const CustomerSatisfaction = ({ user, isPublic = false }) => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, watch, setValue, getValues } = useForm();
  
  // State to store ratings with remarks
  const [ratings, setRatings] = useState({});
  
  // Customer multi-select dropdown state
  const [customers, setCustomers] = useState([]);
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const customerDropdownRef = useRef(null);
  
  // State to manage remark input visibility and values
  const [remarks, setRemarks] = useState({});
  const [showRemarkInput, setShowRemarkInput] = useState({});
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState(null);
  const [averageRating, setAverageRating] = useState(0);
  
  // Public mode states
  const [tokenInfo, setTokenInfo] = useState(null);
  const [isLoadingForm, setIsLoadingForm] = useState(true);
  const [tokenError, setTokenError] = useState('');
  const [formData, setFormData] = useState(null);
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  
  // ✅ State to control full form visibility in BOTH modes
  const [showFullForm, setShowFullForm] = useState(false);

  // Watch customer name for Share modal
  const customerName = watch('customerName');

  // ========== COMPLETE RATING CRITERIA (ALL QUESTIONS) ==========
  const ratingCriteria = [
    {
      section: "1. Quality",
      icon: <Award className="h-5 w-5 text-blue-600" />,
      items: [
        { 
          id: "1.1", 
          label: "Consistency in Product Quality to meet specified requirement / needs", 
          subItems: [
            { id: "a", label: "Chemical Properties" },
            { id: "b", label: "Mechanical Properties" },
            { id: "c", label: "Dimensional" },
            { id: "d", label: "Draw Ability" },
            { id: "e", label: "Appearance" },
            { id: "f", label: "Product Performance" }
          ]
        },
        { id: "1.2", label: "Knowledge about the products being supplied" },
        { id: "1.3", label: "Response time for attending quality problems and timely corrective action" },
        { id: "1.4", label: "Line Disruptions / Stoppage due to Quality / Delivery problems" },
        { id: "1.5", label: "Field Returns / Warranty Issues" },
        { id: "1.6", label: "Supplies are mostly cleared for direct use" },
        { id: "1.7", label: "Any Notification / Penalty imposed due to Quality / Delivery Problems" }
      ]
    },
    {
      section: "2. Cost",
      icon: <TrendingUp className="h-5 w-5 text-green-600" />,
      items: [
        { id: "2.1", label: "Fair pricing / transparency in dealings" },
        { id: "2.2", label: "Competitive prices and minor inflation's absorbed through productivity" }
      ]
    },
    {
      section: "3. Delivery",
      icon: <Package className="h-5 w-5 text-purple-600" />,
      items: [
        { id: "3.1", label: "Supplies are made as per customer releases" },
        { id: "3.2", label: "Products supplied as per agreed packing norms" },
        { id: "3.3", label: "Supplies are properly identified" },
        { id: "3.4", label: "Defective supplies/ rejections are negligible" },
        { id: "3.5", label: "Response to customer's production schedule changes" },
        { id: "3.6", label: "Correctness of documentation" },
        { id: "3.7", label: "Timely receipt of documentation" },
        { id: "3.8", label: "Timely information (Delivery status)" },
        { id: "3.9", label: "Premium freight paid if any" }
      ]
    },
    {
      section: "4. Management",
      icon: <Users className="h-5 w-5 text-amber-600" />,
      items: [
        { id: "4.1", label: "Supports customer's vision and goal" },
        { id: "4.2", label: "Solution oriented approach" },
        { id: "4.3", label: "Attitudes of our employees to your needs" },
        { id: "4.4", label: "Accessibility of key personnel" },
        { id: "4.5", label: "Positive management attitude to your needs" }
      ]
    }
  ];

  // ========== CUSTOMER DROPDOWN LOGIC ==========
  useEffect(() => {
    if (!isPublic && !token) {
      const fetchCustomers = async () => {
        setIsLoadingCustomers(true);
        try {
          const response = await api.users.getActiveCustomers();
          setCustomers(response || []);
        } catch (error) {
          console.error('Failed to fetch customers:', error);
          try {
            const legacyResponse = await api.users.getUsersByRole('CUSTOMER');
            setCustomers(legacyResponse?.filter(u => u.active) || []);
          } catch (legacyError) {
            console.error('Legacy fetch also failed:', legacyError);
          }
        } finally {
          setIsLoadingCustomers(false);
        }
      };
      fetchCustomers();
    }
  }, [isPublic, token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (customerDropdownRef.current && !customerDropdownRef.current.contains(event.target)) {
        setShowCustomerDropdown(false);
      }
    };
    
    if (showCustomerDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showCustomerDropdown]);

  const filteredCustomers = customers.filter(customer => {
    const searchLower = customerSearch.toLowerCase();
    const fullName = customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
    return (
      fullName.toLowerCase().includes(searchLower) ||
      customer.email?.toLowerCase().includes(searchLower) ||
      customer.companyName?.toLowerCase().includes(searchLower)
    );
  });

  const handleCustomerToggle = (customer) => {
    setSelectedCustomers(prev => {
      const isSelected = prev.some(c => c.id === customer.id);
      let newSelected;
      if (isSelected) {
        newSelected = prev.filter(c => c.id !== customer.id);
      } else {
        newSelected = [...prev, customer];
      }
      
      const names = newSelected.map(c => 
        c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim()
      ).join(', ');
      
      setValue('customerName', names, { shouldValidate: true });
      return newSelected;
    });
  };

  const handleSelectAllCustomers = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([]);
      setValue('customerName', '', { shouldValidate: true });
    } else {
      setSelectedCustomers([...filteredCustomers]);
      setValue('customerName', filteredCustomers.map(c => 
        c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim()
      ).join(', '), { shouldValidate: true });
    }
  };

  const handleRemoveSelectedCustomer = (customer, e) => {
    e.stopPropagation();
    setSelectedCustomers(prev => {
      const newSelected = prev.filter(c => c.id !== customer.id);
      const names = newSelected.map(c => 
        c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim()
      ).join(', ');
      setValue('customerName', names, { shouldValidate: true });
      return newSelected;
    });
  };

  useEffect(() => {
    if (selectedCustomers.length === 1) {
      const customer = selectedCustomers[0];
      setValue('customerEmail', customer.email || '');
      setValue('companyName', customer.companyName || '');
      if (customer.phone) setValue('customerPhone', customer.phone);
      if (customer.address) setValue('customerAddress', customer.address);
    } else if (selectedCustomers.length > 1) {
      setValue('customerEmail', '');
      setValue('customerPhone', '');
      setValue('customerAddress', '');
    }
  }, [selectedCustomers, setValue]);

  // ========== UPDATE AVERAGE RATING ==========
  useEffect(() => {
    const values = Object.values(ratings).map(v => v?.rating || v).filter(v => v);
    if (values.length === 0) {
      setAverageRating(0);
      return;
    }
    const sum = values.reduce((a, b) => a + parseInt(b), 0);
    const avg = (sum / values.length).toFixed(1);
    setAverageRating(avg);
  }, [ratings]);

  // ========== PUBLIC MODE - LOAD FORM DATA ==========
  useEffect(() => {
    if (isPublic && token) {
      const loadTokenData = async () => {
        setIsLoadingForm(true);
        setTokenError('');
        
        try {
          console.log('Validating token:', token);
          const tokenResponse = await api.client.get(`/api/customer-forms/validate-token/${token}`);
          const tokenData = tokenResponse.data;
          
          console.log('Token ', tokenData);
          
          if (tokenData.isSubmitted) {
            setTokenInfo(tokenData);
            setIsSubmitted(true);
            setSubmissionId(`SAT-${tokenData.formId}`);
            setIsLoadingForm(false);
            return;
          }
          
          setTokenInfo(tokenData);
          
          const formResponse = await api.customerForms.getFormById(tokenData.formId);
          console.log('Form response:', formResponse);
          
          let parsedFormData = {};
          if (formResponse.formData) {
            parsedFormData = typeof formResponse.formData === 'string' 
              ? JSON.parse(formResponse.formData) 
              : formResponse.formData;
          }
          
          setFormData(parsedFormData);
          
          if (parsedFormData.ratings) {
            const isNewFormat = Object.values(parsedFormData.ratings).some(v => typeof v === 'object');
            
            if (isNewFormat) {
              setRatings(parsedFormData.ratings);
              
              const extractedRemarks = {};
              const extractedShowInput = {};
              
              Object.keys(parsedFormData.ratings).forEach(key => {
                if (parsedFormData.ratings[key]?.remark) {
                  extractedRemarks[key] = parsedFormData.ratings[key].remark;
                  extractedShowInput[key] = false;
                }
              });
              
              setRemarks(extractedRemarks);
              setShowRemarkInput(extractedShowInput);
            } else {
              const newRatings = {};
              Object.keys(parsedFormData.ratings).forEach(key => {
                newRatings[key] = {
                  rating: parsedFormData.ratings[key],
                  remark: ''
                };
              });
              setRatings(newRatings);
            }
          }
          
          if (parsedFormData.averageRating) {
            setAverageRating(parsedFormData.averageRating);
          }
          
          // Pre-fill form fields
          if (parsedFormData.companyName) setValue("companyName", parsedFormData.companyName);
          if (parsedFormData.customerName) {
            setValue("customerName", parsedFormData.customerName);
            if (parsedFormData.customerName?.includes(',')) {
              const names = parsedFormData.customerName.split(',').map(n => n.trim());
              const matched = customers.filter(c => {
                const fullName = c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim();
                return names.includes(fullName);
              });
              if (matched.length > 0) setSelectedCustomers(matched);
            }
          }
          if (parsedFormData.reviewPeriod) setValue("reviewPeriod", parsedFormData.reviewPeriod);
          if (parsedFormData.respondentName) setValue("respondentName", parsedFormData.respondentName);
          if (parsedFormData.customerEmail) setValue("customerEmail", parsedFormData.customerEmail);
          if (parsedFormData.designation) setValue("designation", parsedFormData.designation);
          if (parsedFormData.signatureDate) setValue("signatureDate", parsedFormData.signatureDate);
          if (parsedFormData.signature) setValue("signature", parsedFormData.signature);
          if (parsedFormData.companyRank) setValue("companyRank", parsedFormData.companyRank);
          if (parsedFormData.improvementAreas) setValue("improvementAreas", parsedFormData.improvementAreas);
          if (parsedFormData.otherSuggestions) setValue("otherSuggestions", parsedFormData.otherSuggestions);
          if (parsedFormData.dissatisfactionIndicators) setValue("dissatisfactionIndicators", parsedFormData.dissatisfactionIndicators);
          
        } catch (error) {
          console.error('Error loading token/form:', error);
          const errorMessage = error.response?.data?.error || error.message || 'Invalid or expired link';
          setTokenError(errorMessage);
        } finally {
          setIsLoadingForm(false);
        }
      };
      
      loadTokenData();
    }
  }, [isPublic, token, setValue, customers]);

  // ========== DRAFT SAVE FUNCTION ==========
  const saveDraft = useCallback(async () => {
    if (!token || isSubmitted) return;
    
    setIsSavingDraft(true);
    try {
      const formValues = getValues();
      
      const draftData = {
        ...formValues,
        ratings: ratings,
        averageRating: averageRating,
        savedAsDraft: true,
        lastSavedAt: new Date().toISOString(),
        selectedCustomerIds: selectedCustomers.map(c => c.id)
      };
      
      const draftRequest = {
        submittedBy: formValues.respondentName || formValues.customerEmail || 'Anonymous',
        formData: draftData,
        saveAsDraft: true
      };
      
      console.log('Saving draft...', draftRequest);
      
      const response = await api.client.post(`/api/customer-forms/save-draft/${token}`, draftRequest);
      
      setIsDraftSaved(true);
      setTimeout(() => setIsDraftSaved(false), 3000);
      
      console.log('Draft saved:', response.data);
      
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Error saving draft: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsSavingDraft(false);
    }
  }, [token, isSubmitted, getValues, ratings, averageRating, selectedCustomers]);

  // Auto-save draft every 30 seconds
  useEffect(() => {
    if (!isPublic || !token || isSubmitted) return;
    
    const autoSaveTimer = setInterval(() => {
      const hasData = Object.keys(ratings).length > 0 || getValues().customerEmail || selectedCustomers.length > 0;
      if (hasData) saveDraft();
    }, 30000);
    
    return () => clearInterval(autoSaveTimer);
  }, [isPublic, token, isSubmitted, ratings, getValues, selectedCustomers, saveDraft]);

  // ========== RATING HELPER FUNCTIONS - SMALL, NO BG, LIGHT BORDERS ==========
  const getRatingColor = (value) => {
    switch (value) {
      case '1': return {
        border: 'border-red-300',
        text: 'text-red-500',
        icon: 'text-red-500',
        hover: 'hover:border-red-400'
      };
      case '2': return {
        border: 'border-orange-300',
        text: 'text-orange-500',
        icon: 'text-orange-500',
        hover: 'hover:border-orange-400'
      };
      case '3': return {
        border: 'border-yellow-300',
        text: 'text-yellow-600',
        icon: 'text-yellow-600',
        hover: 'hover:border-yellow-400'
      };
      case '4': return {
        border: 'border-green-300',
        text: 'text-green-500',
        icon: 'text-green-500',
        hover: 'hover:border-green-400'
      };
      case '5': return {
        border: 'border-emerald-300',
        text: 'text-emerald-500',
        icon: 'text-emerald-500',
        hover: 'hover:border-emerald-400'
      };
      default: return {
        border: 'border-gray-300',
        text: 'text-gray-500',
        icon: 'text-gray-500',
        hover: 'hover:border-gray-400'
      };
    }
  };

  const getRatingBorderColor = (value) => {
    switch (value) {
      case '1': return 'border-red-300 text-red-500';
      case '2': return 'border-orange-300 text-orange-500';
      case '3': return 'border-yellow-300 text-yellow-600';
      case '4': return 'border-green-300 text-green-500';
      case '5': return 'border-emerald-300 text-emerald-500';
      default: return 'border-gray-300 text-gray-500';
    }
  };

  const getRatingIcon = (value, filled = false) => {
    const iconClass = filled ? 'text-white' : 'currentColor';
    const sizeClass = filled ? 'h-6 w-6' : 'h-5 w-5';
    
    switch (value) {
      case '1': return <ThumbsDown className={`${sizeClass} ${iconClass}`} />;
      case '2': return <AlertCircle className={`${sizeClass} ${iconClass}`} />;
      case '3': return <span className={`text-2xl font-bold ${iconClass}`}>○</span>;
      case '4': return <ThumbsUp className={`${sizeClass} ${iconClass}`} />;
      case '5': return <CheckCircle className={`${sizeClass} ${iconClass}`} />;
      default: return <span className={`text-2xl font-bold ${iconClass}`}>○</span>;
    }
  };

  const getRatingLabel = (value) => {
    switch (value) {
      case '1': return 'Dissatisfied';
      case '2': return 'Somewhat Dissatisfied';
      case '3': return 'Neutral';
      case '4': return 'Satisfied';
      case '5': return 'Fully Satisfied';
      default: return 'Not Rated';
    }
  };

  // ========== RATING HANDLERS ==========
  const handleRatingChange = (id, value) => {
    setRatings(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        rating: value,
        remark: prev[id]?.remark || ''
      }
    }));
  };

  const handleRemarkChange = (id, remark) => {
    setRemarks(prev => ({ ...prev, [id]: remark }));
    setRatings(prev => ({
      ...prev,
      [id]: { ...prev[id], remark }
    }));
  };

  // ========== SUBMISSION HANDLERS ==========
  const handleInternalSubmit = async (data) => {
    if (selectedCustomers.length === 0) {
      alert('Please select at least one customer');
      return;
    }
    
    setIsLoading(true);
    try {
      const payload = {
        formType: "satisfaction",
        formData: JSON.stringify({
          ...data,
          ratings: ratings,
          averageRating: averageRating,
          createdAt: new Date().toISOString(),
          formType: "Customer Satisfaction Assessment Form",
          tokenStatus: "inactive",
          selectedCustomerIds: selectedCustomers.map(c => c.id)
        }),
        createdBy: user?.name || user?.email || "anonymous",
        companyName: data.companyName || "",
        customerName: selectedCustomers.map(c => 
          c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim()
        ).join(', '),
        status: "submitted",
        department: user?.department || "",
        preparedBy: user?.name || data.respondentName || "",
        formDate: new Date().toISOString()
      };

      console.log("Submitting satisfaction form (internal)...", payload);
      const result = await api.customerForms.createForm(payload);
      
      let formId = null;
      if (result?.data?.id) formId = result.data.id;
      else if (result?.id) formId = result.id;
      
      if (formId) {
        try {
          const forumData = {
            groupId: `CF-${formId}`,
            groupName: `Satisfaction - ${selectedCustomers.map(c => 
              c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim()
            ).join(', ') || 'Form ' + formId}`,
            description: `Customer Satisfaction Assessment - ${data.companyName || 'Form ID: ' + formId}`,
            createdBy: user.email,
            members: [user.email]
          };

          await fetch('https://complaint.hub.swajyot.co.in:9091/api/forum/8d/groups', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(forumData)
          });
          
          console.log(`✅ Satisfaction forum created: CF-${formId}`);
          alert('Satisfaction form submitted successfully! Forum created for discussion.');
        } catch (forumError) {
          console.error("Forum creation error:", forumError);
          alert('Satisfaction form submitted successfully! (Forum creation skipped)');
        }
      }
      
      reset();
      setRatings({});
      setRemarks({});
      setShowRemarkInput({});
      setSelectedCustomers([]);
      setAverageRating(0);
      
    } catch (error) {
      console.error('Error submitting satisfaction form:', error);
      alert('Error submitting form: ' + (error.response?.data?.message || error.message || error.toString()));
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublicSubmit = async (data) => {
    setIsLoading(true);
    try {
      const formSubmissionData = {
        ...data,
        ratings: ratings,
        averageRating: averageRating,
        submittedByCustomer: data.respondentName || data.customerEmail,
        customerSubmittedAt: new Date().toISOString(),
        tokenStatus: "submitted",
        status: "submitted",
        isFinalSubmission: true,
        selectedCustomerIds: selectedCustomers.map(c => c.id)
      };
      
      const submitRequest = {
        submittedBy: data.respondentName || data.customerEmail,
        formData: formSubmissionData,
        saveAsDraft: false
      };
      
      console.log('Final submission via token:', token, submitRequest);
      const response = await api.client.post(`/api/customer-forms/submit-with-token/${token}`, submitRequest);
      
      setSubmissionId(`SAT-${response.data.formId}`);
      setIsSubmitted(true);
      
      alert('✅ Thank you! Your feedback has been submitted successfully.');
      
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Error submitting form: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsLoading(false);
    }
  };

  // ========== RATING ITEM COMPONENT (REUSABLE) ==========
  const RatingItemWithRemark = ({ item, isSubItem = false, parentId = null }) => {
    const itemId = parentId ? `${parentId}_${item.id}` : item.id;
    const currentRating = ratings[itemId]?.rating;
    const [localRemark, setLocalRemark] = useState(ratings[itemId]?.remark || '');
    
    useEffect(() => {
      if (ratings[itemId]?.remark !== localRemark) {
        setLocalRemark(ratings[itemId]?.remark || '');
      }
    }, [ratings[itemId]?.remark, itemId]);
    
    const handleLocalRemarkChange = (e) => setLocalRemark(e.target.value);
    
    const handleBlur = () => {
      setRatings(prev => ({
        ...prev,
        [itemId]: { ...prev[itemId], remark: localRemark }
      }));
      setRemarks(prev => ({ ...prev, [itemId]: localRemark }));
    };

    return (
      <div className={`${isSubItem ? 'pl-4 mt-4' : ''} space-y-4`}>
        <div className={`p-5 ${isSubItem ? 'bg-white border border-gray-100' : 'bg-gray-50 border border-gray-200'} rounded-lg`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
            <div className="mb-3 lg:mb-0 lg:max-w-2xl">
              <span className="font-bold text-gray-900">{item.id}</span>
              <span className="ml-2 text-gray-700">{item.label}</span>
            </div>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((rating) => {
                const isSelected = currentRating === rating.toString();
                const borderColor = getRatingBorderColor(rating.toString());
                
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => handleRatingChange(itemId, rating.toString())}
                    className={`h-9 w-9 rounded-lg flex items-center justify-center transition-all duration-200 ${
                      isSelected
                        ? `bg-white ${borderColor} border-2 scale-110 shadow-md`
                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-300'
                    }`}
                  >
                    {rating}
                  </button>
                );
              })}
            </div>
          </div>

          {currentRating && (
            <div className="mt-4 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">Selected:</span>
                  <span className={`font-bold ${getRatingColor(currentRating).text}`}>
                    {currentRating} - {getRatingLabel(currentRating)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Remark:</span>
                  <input
                    type="text"
                    value={localRemark}
                    onChange={handleLocalRemarkChange}
                    onBlur={handleBlur}
                    placeholder="Add remark..."
                    className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 w-64"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ========== PUBLIC MODE COMPONENTS ==========
  const LoadingSpinner = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <Loader className="h-12 w-12 animate-spin text-blue-600 mx-auto" />
        <p className="mt-4 text-gray-600">Loading assessment form...</p>
      </div>
    </div>
  );

  const ErrorPage = ({ message }) => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Unable to Access Form</h1>
        <p className="text-gray-800 mb-6">Link is broken. Please use a valid link.</p>
        <p className="text-sm text-gray-600 mb-6">{message}</p>
        <button
          onClick={() => window.close()}
          className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
        >
          Close Window
        </button>
      </div>
    </div>
  );

  const SuccessPage = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Thank You for Your Feedback</h1>
        <p className="text-gray-600 mb-6">Your customer satisfaction assessment has been submitted successfully.</p>
        
        <div className="bg-gray-50 rounded-lg p-5 mb-6 border border-gray-200">
          <p className="text-sm font-medium text-gray-700 mb-3">Submission Details</p>
          {submissionId && (
            <div className="mb-3">
              <p className="text-sm text-gray-600 mb-1">Reference Number</p>
              <p className="font-mono font-bold text-gray-800">{submissionId}</p>
            </div>
          )}
          {tokenInfo?.submittedAt && (
            <div className="mb-3">
              <p className="text-sm text-gray-600 mb-1">Submitted On</p>
              <p className="font-medium text-gray-800">{new Date(tokenInfo.submittedAt).toLocaleDateString()}</p>
            </div>
          )}
        </div>
        
        <p className="text-sm text-gray-500 mb-6">Each assessment link can only be used once.</p>
        
        <button
          onClick={() => window.close()}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Close Window
        </button>
      </div>
    </div>
  );

  // ========== CUSTOMER DROPDOWN COMPONENT ==========
  const CustomerSelectDropdown = () => (
    <div className="relative" ref={customerDropdownRef}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Select Customer(s) <span className="text-red-500">*</span>
      </label>
      
      {selectedCustomers.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
          {selectedCustomers.map(customer => {
            const fullName = customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
            return (
              <span 
                key={customer.id}
                className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
              >
                {fullName}
                <button
                  type="button"
                  onClick={(e) => handleRemoveSelectedCustomer(customer, e)}
                  className="ml-2 hover:text-blue-600 focus:outline-none"
                  aria-label={`Remove ${fullName}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </span>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setSelectedCustomers([]);
              setValue('customerName', '', { shouldValidate: true });
            }}
            className="text-xs text-gray-500 hover:text-gray-700 underline"
          >
            Clear all
          </button>
        </div>
      )}
      
      <div className="relative">
        <input
          type="text"
          value={customerSearch}
          onChange={(e) => {
            setCustomerSearch(e.target.value);
            setShowCustomerDropdown(true);
          }}
          onFocus={() => setShowCustomerDropdown(true)}
          className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Search customers..."
          autoComplete="off"
        />
        <button
          type="button"
          onClick={() => setShowCustomerDropdown(!showCustomerDropdown)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label="Toggle customer dropdown"
        >
          <ChevronDown className={`h-5 w-5 transition-transform ${showCustomerDropdown ? 'rotate-180' : ''}`} />
        </button>
      </div>
      
      {errors.customerName && selectedCustomers.length === 0 && (
        <p className="text-red-500 text-sm mt-2">{errors.customerName.message}</p>
      )}
      
      {selectedCustomers.length > 1 && (
        <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800 flex items-center gap-1">
          <AlertCircle className="h-3 w-3 flex-shrink-0" />
          <span>Multiple customers selected. Contact fields cleared - please enter details manually.</span>
        </div>
      )}
      
      {showCustomerDropdown && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-auto">
          <div className="sticky top-0 px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              {filteredCustomers.length} customer{filteredCustomers.length !== 1 ? 's' : ''} found
            </span>
            {filteredCustomers.length > 0 && (
              <button
                type="button"
                onClick={handleSelectAllCustomers}
                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {selectedCustomers.length === filteredCustomers.length ? (
                  <><Square className="h-4 w-4" /> Deselect All</>
                ) : (
                  <><CheckSquare className="h-4 w-4" /> Select All</>
                )}
              </button>
            )}
          </div>
          
          {isLoadingCustomers && (
            <div className="p-4 text-center text-gray-500 flex items-center justify-center gap-2">
              <Loader className="h-4 w-4 animate-spin" />
              <span>Loading customers...</span>
            </div>
          )}
          
          {!isLoadingCustomers && filteredCustomers.length === 0 && customerSearch && (
            <div className="p-4 text-center text-gray-500">No customers found for "{customerSearch}"</div>
          )}
          
          {!isLoadingCustomers && customers.length === 0 && !customerSearch && (
            <div className="p-4 text-center text-gray-500">
              No customers available. <br/>
              <button
                type="button"
                onClick={() => {
                  setShowCustomerDropdown(false);
                  navigate('/admin/customers/new');
                }}
                className="text-blue-600 hover:underline mt-2"
              >
                Add your first customer
              </button>
            </div>
          )}
          
          {!isLoadingCustomers && filteredCustomers.map((customer) => {
            const fullName = customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
            const isSelected = selectedCustomers.some(c => c.id === customer.id);
            
            return (
              <label
                key={customer.id}
                className={`flex items-start px-4 py-3 cursor-pointer hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors ${
                  isSelected ? 'bg-blue-50' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleCustomerToggle(customer)}
                  className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  aria-label={`Select ${fullName}`}
                />
                <div className="ml-3 flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{fullName}</div>
                  <div className="text-sm text-gray-500">
                    {customer.email}
                    {customer.companyName && <span className="ml-2">• {customer.companyName}</span>}
                  </div>
                  {customer.phone && (
                    <div className="text-xs text-gray-400 mt-1">📞 {customer.phone}</div>
                  )}
                </div>
                {isSelected && (
                  <Check className="h-5 w-5 text-blue-600 ml-2 flex-shrink-0" />
                )}
              </label>
            );
          })}
          
          <div className="border-t border-gray-100 p-3 bg-gray-50">
            <button
              type="button"
              onClick={() => {
                setShowCustomerDropdown(false);
                navigate('/admin/customers/new', { state: { prefillName: customerSearch } });
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              Add New Customer: "{customerSearch || 'New Customer'}"
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // ========== PUBLIC MODE RENDER - DIRECT FORM ACCESS (NO LANDING PAGE) ==========
  if (isPublic) {
    if (isLoadingForm) return <LoadingSpinner />;
    if (tokenError) return <ErrorPage message={tokenError} />;
    if (isSubmitted) return <SuccessPage />;
    
    // ✅ PUBLIC MODE: Show form directly - NO landing page
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <h1 className="text-2xl font-bold text-gray-900 mr-3">Customer Satisfaction Assessment</h1>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                      {formData?.savedAsDraft ? 'Draft - In Progress' : 'Ready to Fill'}
                    </span>
                  </div>
                  <p className="text-gray-600">Reference: <span className="font-mono font-medium">{tokenInfo?.customerName || 'Customer Assessment'}</span></p>
                  {formData?.lastSavedAt && (
                    <p className="text-sm text-gray-500 mt-1">Last saved: {new Date(formData.lastSavedAt).toLocaleString()}</p>
                  )}
                </div>
                <div className="mt-4 md:mt-0">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{averageRating}</div>
                    <div className="text-sm text-gray-500">Average Rating</div>
                  </div>
                </div>
              </div>
            </div>
            
            {isDraftSaved && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg animate-fadeIn">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  <p className="text-green-700 font-medium">Draft saved successfully!</p>
                  <span className="ml-2 text-sm text-green-600">Your progress has been saved. You can return anytime.</span>
                </div>
              </div>
            )}
          </div>

          {/* 📋 COMPLETE FORM - All sections visible (NO LANDING PAGE FOR PUBLIC) */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200 animate-fadeIn">
            <form onSubmit={handleSubmit(handlePublicSubmit)}>
              {/* Customer Information Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 pb-3 border-b border-gray-200">Customer Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Name <span className="text-red-500">*</span></label>
                    <input type="text" {...register("respondentName", { required: "Name is required" })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter your full name" />
                    {errors.respondentName && <p className="text-red-500 text-sm mt-2">{errors.respondentName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Email <span className="text-red-500">*</span></label>
                    <input type="email" {...register("customerEmail", { required: "Email is required", pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" }})} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="your.email@company.com" />
                    {errors.customerEmail && <p className="text-red-500 text-sm mt-2">{errors.customerEmail.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Name <span className="text-red-500">*</span></label>
                    <input type="text" {...register("companyName", { required: "Company name is required" })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Your company name" />
                    {errors.companyName && <p className="text-red-500 text-sm mt-2">{errors.companyName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                    <input type="text" {...register("customerName")} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Customer/Organization name" readOnly />
                    <p className="text-xs text-gray-500 mt-1">Pre-filled from assessment link</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Period Under Review <span className="text-red-500">*</span></label>
                    <input type="text" {...register("reviewPeriod", { required: "Review period is required" })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="e.g., January 2024 - March 2024" />
                    {errors.reviewPeriod && <p className="text-red-500 text-sm mt-2">{errors.reviewPeriod.message}</p>}
                  </div>
                </div>
              </div>
              
              {/* Rating Scale - SMALL, NO BG, COLORED ICONS & BORDERS ONLY */}
              <div className="bg-white rounded-xl shadow-sm p-6 mb-4 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-1 text-center">Rating Scale</h3>
                <p className="text-sm text-gray-500 text-center mb-6">Click any number to rate. Selected ratings show with colored borders.</p>
                
                <div className="grid grid-cols-5 gap-3 max-w-3xl mx-auto">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const ratingStr = num.toString();
                    const colors = getRatingColor(ratingStr);
                    const usageCount = Object.values(ratings).filter(r => r?.rating === ratingStr).length;
                    
                    return (
                      <div 
                        key={num} 
                        className={`relative text-center p-4 rounded-xl bg-white border-2 ${colors.border} ${colors.hover} transition-all duration-300 hover:shadow-md cursor-pointer ${usageCount > 0 ? 'ring-2 ring-offset-1 ring-blue-300' : ''}`}
                      >
                        {/* Icon with colored border circle - SMALL */}
                        <div className={`mb-2 flex justify-center`}>
                          <div className={`inline-flex items-center justify-center h-10 w-10 rounded-full border-2 ${colors.border} bg-white`}>
                            <span className={`${colors.icon}`}>
                              {getRatingIcon(ratingStr, false)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Number */}
                        <div className="text-2xl font-bold text-gray-900 mb-1">{num}</div>
                        
                        {/* Label */}
                        <div className={`text-xs font-medium ${colors.text}`}>
                          {getRatingLabel(ratingStr)}
                        </div>
                        
                        {/* Usage Counter */}
                        {usageCount > 0 && (
                          <div className={`mt-2 px-2 py-0.5 ${colors.lightBg || 'bg-gray-50'} ${colors.text} rounded-full text-xs font-bold inline-block`}>
                            {usageCount}x
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500 text-center">
                    💡 Click any number to rate
                  </p>
                </div>
              </div>

              {/* COMPLETE ASSESSMENT CRITERIA - ALL 4 SECTIONS */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 pb-3 border-b border-gray-200">Assessment Criteria</h3>
                
                {ratingCriteria.map((section, sectionIndex) => (
                  <div key={sectionIndex} className="mb-10 last:mb-0">
                    <div className="flex items-center mb-6">
                      <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center mr-3 border border-gray-300">{section.icon}</div>
                      <h3 className="text-lg font-bold text-gray-900">{section.section}</h3>
                    </div>
                    <div className="space-y-6">
                      {section.items.map((item, itemIndex) => (
                        <div key={itemIndex}>
                          <RatingItemWithRemark item={item} />
                          {item.subItems && (
                            <div className="pl-4 mt-4 space-y-4 border-l-2 border-gray-200">
                              {item.subItems.map((subItem, subIndex) => (
                                <RatingItemWithRemark key={subIndex} item={subItem} isSubItem={true} parentId={item.id} />
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Overall Ranking Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 pb-3 border-b border-gray-200">Overall Ranking</h3>
                <div className="mb-8">
                  <label className="block text-base font-medium text-gray-700 mb-4">6. How do you rank Our Company as compared to other similar Suppliers?</label>
                  <div className="grid grid-cols-5 gap-3">
                    {['A', 'B', 'C', 'D', 'E'].map((rank) => (
                      <div key={rank} className="relative">
                        <input type="radio" id={`rank-${rank}`} {...register("companyRank", { required: "Ranking is required" })} value={rank} className="sr-only peer" />
                        <label htmlFor={`rank-${rank}`} className="block p-3 text-center bg-white rounded-lg border border-gray-300 cursor-pointer hover:border-blue-500 hover:bg-blue-50 peer-checked:border-blue-600 peer-checked:bg-blue-50 transition-colors">
                          <div className="text-xl font-bold text-gray-700">{rank}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{rank === 'A' ? '(Top)' : rank === 'E' ? '(Poor)' : ''}</div>
                        </label>
                      </div>
                    ))}
                  </div>
                  {errors.companyRank && <p className="text-red-500 text-sm mt-3">{errors.companyRank.message}</p>}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">6.1 If our rank is lower, please suggest areas for improvements</label>
                    <textarea {...register("improvementAreas")} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Your suggestions..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">7. Any other suggestions?</label>
                    <textarea {...register("otherSuggestions")} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Additional feedback..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Specific Dissatisfaction Indicators or Improvements required</label>
                    <textarea {...register("dissatisfactionIndicators")} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="List specific concerns..." />
                  </div>
                </div>
              </div>

              {/* Signature Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 pb-3 border-b border-gray-200">Signature & Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Name <span className="text-red-500">*</span></label>
                    <input type="text" {...register("respondentName", { required: "Name is required" })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Enter your name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Designation <span className="text-red-500">*</span></label>
                    <input type="text" {...register("designation", { required: "Designation is required" })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Your position" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Date <span className="text-red-500">*</span></label>
                    <input type="date" {...register("signatureDate", { required: "Date is required" })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Signature</label>
                    <input type="text" {...register("signature")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Type your name" />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-4 border-t border-gray-200">
                <button type="button" onClick={saveDraft} className="px-5 py-2.5 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium text-sm flex items-center justify-center disabled:opacity-50" disabled={isSavingDraft || isSubmitting || isLoading}>
                  {isSavingDraft ? <><div className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-2"></div>Saving...</> : <><SaveIcon className="h-4 w-4 mr-1.5" />Save Draft</>}
                </button>
                <button type="button" onClick={() => { if (window.confirm('Are you sure?')) { reset(); setRatings({}); setRemarks({}); setShowRemarkInput({}); setSelectedCustomers([]); setAverageRating(0); }}} className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm" disabled={isSubmitting || isLoading || isSavingDraft}>Clear</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center transition-colors font-medium text-sm disabled:opacity-50" disabled={isSubmitting || isLoading || isSavingDraft}>
                  {isLoading ? <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>Submitting...</> : <><CheckCircle className="h-4 w-4 mr-1.5" />Submit</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ========== INTERNAL MODE RENDER - WITH LANDING PAGE ==========
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Customer Satisfaction Assessment Form</h1>
              <p className="text-gray-600">Evaluate customer satisfaction across multiple criteria</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center bg-blue-50 rounded-lg p-4 border border-blue-100">
                <div className="text-3xl font-bold text-blue-600">{averageRating}</div>
                <div className="text-sm text-gray-500">Average Rating</div>
              </div>
              
              {/* BLINKING FORM ICON BUTTON - Internal Mode */}
              <button
                type="button"
                onClick={() => setShowFullForm(!showFullForm)}
                className="relative p-3 bg-gradient-to-br from-blue-400 to-purple-500 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group"
                title={showFullForm ? "Hide Form" : "Show Full Form"}
              >
                <div className="absolute inset-0 bg-white rounded-xl animate-ping opacity-20"></div>
                <div className="relative">
                  {showFullForm ? (
                    <EyeOff className="h-6 w-6" />
                  ) : (
                    <FileText className="h-6 w-6 animate-pulse" />
                  )}
                </div>
                
                {/* Tooltip */}
                <span className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {showFullForm ? 'Hide Form' : 'Click to Fill Form'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* CONDITIONAL: Show landing OR full form */}
        {!showFullForm ? (
          // 🎯 LANDING PAGE - Internal Mode with Share Button & Auto-Fetch Emails
          <div className="space-y-6">
            {/* Customer Selection & Period */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Customer Selection</h3>
                
                {/* ✅ SHARE BUTTON - Visible on landing page when customers selected */}
                {selectedCustomers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(true)}
                    className="px-5 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2 transition-colors font-medium shadow-sm"
                  >
                    <Mail className="h-4 w-4" />
                    Share with {selectedCustomers.length} Customer{selectedCustomers.length > 1 ? 's' : ''}
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CustomerSelectDropdown />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Period Under Review <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("reviewPeriod", { required: "Review period is required" })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Q1 2024"
                  />
                  {errors.reviewPeriod && (
                    <p className="text-red-500 text-sm mt-2">{errors.reviewPeriod.message}</p>
                  )}
                </div>
              </div>
              
              {/* ✅ Selected Customers with Auto-Fetch Emails */}
              {selectedCustomers.length > 0 && (
                <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      <strong>{selectedCustomers.length}</strong> customer(s) selected
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsShareModalOpen(true)}
                      className="text-xs px-3 py-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors flex items-center gap-1"
                    >
                      <Send className="h-3 w-3" />
                      Share Now
                    </button>
                  </div>
                  
                  {/* ✅ Auto-Fetched Emails Display */}
                  <div className="space-y-2">
                    <p className="text-xs text-green-600 font-medium">📧 Emails will be auto-filled:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCustomers
                        .filter(c => c.email)
                        .map((customer, idx) => {
                          const fullName = customer.name || `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
                          return (
                            <span 
                              key={customer.id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-green-200 rounded-full text-xs text-green-800"
                            >
                              <Mail className="h-3 w-3" />
                              {customer.email}
                              <span className="text-green-400">•</span>
                              <span className="text-green-500">{fullName}</span>
                            </span>
                          );
                        })}
                      {selectedCustomers.filter(c => !c.email).length > 0 && (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full text-xs text-amber-800">
                          <AlertCircle className="h-3 w-3" />
                          {selectedCustomers.filter(c => !c.email).length} missing email(s)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rating Scale - SMALL, NO BG, COLORED ICONS & BORDERS ONLY */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-1 text-center">Rating Scale</h3>
              <p className="text-sm text-gray-500 text-center mb-6">Click any number to rate</p>
              
              <div className="grid grid-cols-5 gap-3 max-w-3xl mx-auto">
                {[1, 2, 3, 4, 5].map((num) => {
                  const ratingStr = num.toString();
                  const colors = getRatingColor(ratingStr);
                  
                  return (
                    <div 
                      key={num} 
                      className={`text-center p-4 rounded-xl bg-white border-2 ${colors.border} ${colors.hover} transition-all duration-300 hover:shadow-md cursor-pointer`}
                    >
                      {/* Icon with colored border circle - SMALL */}
                      <div className={`mb-2 flex justify-center`}>
                        <div className={`inline-flex items-center justify-center h-10 w-10 rounded-full border-2 ${colors.border} bg-white`}>
                          <span className={`${colors.icon}`}>
                            {getRatingIcon(ratingStr, false)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-2xl font-bold text-gray-900 mb-1">{num}</div>
                      <div className={`text-xs font-medium ${colors.text}`}>
                        {getRatingLabel(ratingStr)}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  💡 Click any number to rate
                </p>
              </div>
            </div>

            {/* Ready to Fill Message */}
            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200 border-dashed">
              <div className="inline-flex items-center justify-center h-12 w-12 bg-blue-100 rounded-full mb-4">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Fill the Assessment?</h3>
              <p className="text-gray-600 mb-6">
                Click the blinking form icon in the top right corner to reveal the full assessment form.
              </p>
              <button
                type="button"
                onClick={() => setShowFullForm(true)}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium inline-flex items-center gap-2"
              >
                <Eye className="h-5 w-5" />
                Show Full Form
              </button>
            </div>
          </div>
        ) : (
          // 📋 COMPLETE FORM - All sections visible
          <form onSubmit={handleSubmit(handleInternalSubmit)}>
            {/* Customer Selection & Rating Scale */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Customer Selection</h3>
                {selectedCustomers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(true)}
                    className="px-5 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2 transition-colors font-medium shadow-sm"
                  >
                    <Share2 className="h-4 w-4" />
                    Share with {selectedCustomers.length} Customer{selectedCustomers.length > 1 ? 's' : ''}
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CustomerSelectDropdown />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Period Under Review <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("reviewPeriod", { required: "Review period is required" })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Q1 2024"
                  />
                  {errors.reviewPeriod && (
                    <p className="text-red-500 text-sm mt-2">{errors.reviewPeriod.message}</p>
                  )}
                </div>
              </div>
              
              {selectedCustomers.length > 0 && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    <strong>{selectedCustomers.length}</strong> customer(s) selected
                    <span className="text-green-600">•</span>
                    <span>Emails auto-filled when sharing</span>
                  </p>
                </div>
              )}
            </div>

            {/* Rating Scale - SMALL, NO BG, COLORED ICONS & BORDERS ONLY */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-1 text-center">Rating Scale</h3>
              <p className="text-sm text-gray-500 text-center mb-6">Click any number to rate</p>
              
              <div className="grid grid-cols-5 gap-3 max-w-3xl mx-auto">
                {[1, 2, 3, 4, 5].map((num) => {
                  const ratingStr = num.toString();
                  const colors = getRatingColor(ratingStr);
                  const borderColor = getRatingBorderColor(ratingStr);
                  const usageCount = Object.values(ratings).filter(r => r?.rating === ratingStr).length;
                  
                  return (
                    <div 
                      key={num} 
                      className={`text-center p-4 rounded-xl bg-white border border-gray-200 transition-all duration-300 hover:shadow-md ${usageCount > 0 ? `ring-2 ring-offset-1 ${colors.border}` : ''}`}
                    >
                      {/* Colored Icon Circle with Light Border - SMALL */}
                      <div className={`inline-flex items-center justify-center h-10 w-10 rounded-full border-2 mb-2 ${borderColor} bg-white`}>
                        <span className={`text-lg ${colors.text}`}>
                          {getRatingIcon(ratingStr, false)}
                        </span>
                      </div>
                      
                      <div className="text-2xl font-bold text-gray-900 mb-1">{num}</div>
                      <div className={`text-xs font-medium ${colors.text}`}>
                        {getRatingLabel(ratingStr)}
                      </div>
                      
                      {usageCount > 0 && (
                        <div className={`mt-2 px-2 py-0.5 bg-gray-50 ${colors.text} rounded-full text-xs font-bold inline-block`}>
                          {usageCount}x
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  💡 Click any number to rate
                </p>
              </div>
            </div>

            {/* Assessment Criteria */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
              <div className="p-6 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xl font-bold text-gray-900">Assessment Criteria</h2>
                <p className="text-gray-600 mt-1">Rate each criterion from 1 to 5</p>
              </div>
              <div className="p-6">
                {ratingCriteria.map((section, sectionIndex) => (
                  <div key={sectionIndex} className="mb-10 last:mb-0">
                    <div className="flex items-center mb-6">
                      <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center mr-3 border border-gray-300">{section.icon}</div>
                      <h3 className="text-lg font-bold text-gray-900">{section.section}</h3>
                    </div>
                    <div className="space-y-6">
                      {section.items.map((item, itemIndex) => (
                        <div key={itemIndex}>
                          <RatingItemWithRemark item={item} />
                          {item.subItems && (
                            <div className="pl-4 mt-4 space-y-4 border-l-2 border-gray-200">
                              {item.subItems.map((subItem, subIndex) => (
                                <RatingItemWithRemark key={subIndex} item={subItem} isSubItem={true} parentId={item.id} />
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ranking Section */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Overall Ranking</h3>
              <div className="mb-8">
                <label className="block text-base font-medium text-gray-700 mb-4">6. How do you rank Our Company?</label>
                <div className="grid grid-cols-5 gap-3">
                  {['A', 'B', 'C', 'D', 'E'].map((rank) => (
                    <div key={rank} className="relative">
                      <input type="radio" id={`rank-${rank}`} {...register("companyRank", { required: "Ranking is required" })} value={rank} className="sr-only peer" />
                      <label htmlFor={`rank-${rank}`} className="block p-3 text-center bg-white rounded-lg border border-gray-300 cursor-pointer hover:border-blue-500 hover:bg-blue-50 peer-checked:border-blue-600 peer-checked:bg-blue-50 transition-colors">
                        <div className="text-xl font-bold text-gray-700">{rank}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{rank === 'A' ? '(Top)' : rank === 'E' ? '(Poor)' : ''}</div>
                      </label>
                    </div>
                  ))}
                </div>
                {errors.companyRank && <p className="text-red-500 text-sm mt-3">{errors.companyRank.message}</p>}
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">6.1 Areas for improvements</label>
                  <textarea {...register("improvementAreas")} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Your suggestions..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">7. Any other suggestions?</label>
                  <textarea {...register("otherSuggestions")} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Additional feedback..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Specific Dissatisfaction Indicators</label>
                  <textarea {...register("dissatisfactionIndicators")} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="List concerns..." />
                </div>
              </div>
            </div>

            {/* Signature Section */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 border border-gray-200">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Signature & Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Name <span className="text-red-500">*</span></label>
                  <input type="text" {...register("respondentName", { required: "Name is required" })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Enter your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Designation <span className="text-red-500">*</span></label>
                  <input type="text" {...register("designation", { required: "Designation is required" })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Your position" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Date <span className="text-red-500">*</span></label>
                  <input type="date" {...register("signatureDate", { required: "Date is required" })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Signature</label>
                  <input type="text" {...register("signature")} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm" placeholder="Type your name" />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
              <button
                type="button"
                onClick={() => { reset(); setRatings({}); setRemarks({}); setShowRemarkInput({}); setSelectedCustomers([]); setAverageRating(0); }}
                className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
                disabled={isSubmitting || isLoading}
              >
                Reset
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center transition-colors font-medium text-sm disabled:opacity-50"
                disabled={isSubmitting || isLoading}
              >
                {isLoading ? <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>Submitting...</> : <><Save className="h-4 w-4 mr-1.5" />Submit</>}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Share Modal - Auto-fetch emails from selected customers */}
      {isShareModalOpen && (
        <ShareFormModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          user={user}
          customerName={customerName}
          selectedCustomers={selectedCustomers}
          preFilledEmails={selectedCustomers
            .map(c => c.email)
            .filter(email => email && email.trim() !== '')
          }
          ratingCriteria={ratingCriteria}
        />
      )}
      
      {/* CSS for animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default CustomerSatisfaction;