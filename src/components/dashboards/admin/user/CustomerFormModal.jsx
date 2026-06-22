// src/components/CustomerFormModal.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import {
  FaUser, FaEnvelope, FaPhone, FaBirthdayCake, FaSignature,
  FaUserCircle, FaUpload, FaCheck, FaCamera, FaBuilding,
  FaMapMarkerAlt, FaIdCard
} from 'react-icons/fa';

const CUSTOMER_ROLE = 'CUSTOMER';
const namePrefixes = ['Mr.', 'Mrs.', 'Miss', 'Ms.', 'Dr.', 'Prof.'];

const CustomerFormModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  defaultValues = null, 
  isEdit = false,
  apiBaseUrl = 'https://complaint.hub.swajyot.co.in:9091'
}) => {
  const safeDefaultValues = useMemo(() => defaultValues || {}, [defaultValues]);
  
  const { 
    register, handleSubmit, reset, setValue, watch, getValues, 
    formState: { errors } 
  } = useForm({
    defaultValues: {
      namePrefix: safeDefaultValues.namePrefix || '',
      firstName: safeDefaultValues.firstName || '',
      lastName: safeDefaultValues.lastName || '',
      userName: safeDefaultValues.username || safeDefaultValues.userName || '',
      email: safeDefaultValues.email || '',
      phone: safeDefaultValues.phone || '',
      role: CUSTOMER_ROLE,
      status: safeDefaultValues.active !== undefined ? safeDefaultValues.active : 
              (safeDefaultValues.status !== undefined ? safeDefaultValues.status : true),
      dateOfBirth: safeDefaultValues.dateOfBirth ? 
        new Date(safeDefaultValues.dateOfBirth).toISOString().split('T')[0] : '',
      gender: safeDefaultValues.gender ? safeDefaultValues.gender.toLowerCase() : '',
      signature: safeDefaultValues.signature || '',
      profilePhoto: safeDefaultValues.profilePhoto || '',
      
      // 👇 ADD customerName here
      customerName: safeDefaultValues.customerName || '',
      // 👆
      
      customerId: safeDefaultValues.customerId || '',
      address: safeDefaultValues.address || '',
      city: safeDefaultValues.city || '',
      state: safeDefaultValues.state || '',
      zipCode: safeDefaultValues.zipCode || '',
      country: safeDefaultValues.country || ''
    }
  });

  const [signaturePreview, setSignaturePreview] = useState(
    safeDefaultValues.signaturePath 
      ? `${apiBaseUrl}/api/users/${safeDefaultValues.id}/signature`
      : safeDefaultValues.signature || null
  );
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(
    safeDefaultValues.profilePhotoPath 
      ? `${apiBaseUrl}/api/users/${safeDefaultValues.id}/profile-photo`
      : safeDefaultValues.profilePhoto || null
  );
  
  const [dragOverSignature, setDragOverSignature] = useState(false);
  const [dragOverPhoto, setDragOverPhoto] = useState(false);
  const [phoneValue, setPhoneValue] = useState(safeDefaultValues.phone || '');
  const [age, setAge] = useState('');

  const watchedDateOfBirth = watch('dateOfBirth');

  useEffect(() => {
    if (watchedDateOfBirth) {
      const today = new Date();
      const birthDate = new Date(watchedDateOfBirth);
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }
      setAge(calculatedAge > 0 ? calculatedAge : '');
    } else {
      setAge('');
    }
  }, [watchedDateOfBirth]);

  // 👇 Reset form when modal opens
  useEffect(() => {
    if (!isOpen) return;
    
    if (isEdit && defaultValues) {
      reset({
        namePrefix: defaultValues.namePrefix || '',
        firstName: defaultValues.firstName || '',
        lastName: defaultValues.lastName || '',
        userName: defaultValues.username || defaultValues.userName || '',
        email: defaultValues.email || '',
        phone: defaultValues.phone || '',
        role: CUSTOMER_ROLE,
        status: defaultValues.active !== undefined ? defaultValues.active : 
                (defaultValues.status !== undefined ? defaultValues.status : true),
        dateOfBirth: defaultValues.dateOfBirth ? 
          new Date(defaultValues.dateOfBirth).toISOString().split('T')[0] : '',
        gender: defaultValues.gender ? defaultValues.gender.toLowerCase() : '',
        signature: defaultValues.signature || '',
        profilePhoto: defaultValues.profilePhoto || '',
        
        // 👇 ADD customerName for edit mode
        customerName: defaultValues.customerName || '',
        // 👆
        
        customerId: defaultValues.customerId || '',
        address: defaultValues.address || '',
        city: defaultValues.city || '',
        state: defaultValues.state || '',
        zipCode: defaultValues.zipCode || '',
        country: defaultValues.country || ''
      });
      
      if (defaultValues.signaturePath) {
        setSignaturePreview(`${apiBaseUrl}/api/users/${defaultValues.id}/signature`);
      } else if (defaultValues.signature) {
        setSignaturePreview(defaultValues.signature);
      }
      if (defaultValues.profilePhotoPath) {
        setProfilePhotoPreview(`${apiBaseUrl}/api/users/${defaultValues.id}/profile-photo`);
      } else if (defaultValues.profilePhoto) {
        setProfilePhotoPreview(defaultValues.profilePhoto);
      }
      setPhoneValue(defaultValues.phone || '');
    } else {
      reset({
        namePrefix: '', firstName: '', lastName: '', userName: '',
        email: '', phone: '', role: CUSTOMER_ROLE, status: true,
        dateOfBirth: '', gender: '',
        signature: '', profilePhoto: '',
        
        // 👇 ADD customerName for create mode
        customerName: '',
        // 👆
        
        customerId: '', address: '', city: '', state: '', zipCode: '', country: ''
      });
      setSignaturePreview(null);
      setProfilePhotoPreview(null);
      setPhoneValue('');
      setAge('');
    }
  }, [isOpen, isEdit, defaultValues, reset, apiBaseUrl]);

  useEffect(() => { setValue('signature', signaturePreview || ''); }, [signaturePreview, setValue]);
  useEffect(() => { setValue('profilePhoto', profilePhotoPreview || ''); }, [profilePhotoPreview, setValue]);
  useEffect(() => { setValue('phone', phoneValue); }, [phoneValue, setValue]);

  useEffect(() => {
    const handleEscape = (e) => { if (e.key === 'Escape' && isOpen) onClose(); };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const handleSignatureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { alert('File size must be less than 5MB'); return; }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target.result;
        setSignaturePreview(result);
        setValue('signature', result, { shouldValidate: true, shouldDirty: true });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { alert('File size must be less than 5MB'); return; }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target.result;
        setProfilePhotoPreview(result);
        setValue('profilePhoto', result, { shouldValidate: true, shouldDirty: true });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e, type) => { e.preventDefault(); type === 'signature' ? setDragOverSignature(true) : setDragOverPhoto(true); };
  const handleDragLeave = (e, type) => { e.preventDefault(); type === 'signature' ? setDragOverSignature(false) : setDragOverPhoto(false); };
  const handleDrop = (e, type) => {
    e.preventDefault();
    type === 'signature' ? setDragOverSignature(false) : setDragOverPhoto(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) { alert('File size must be less than 5MB'); return; }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target.result;
        if (type === 'signature') {
          setSignaturePreview(result);
          setValue('signature', result, { shouldValidate: true, shouldDirty: true });
        } else {
          setProfilePhotoPreview(result);
          setValue('profilePhoto', result, { shouldValidate: true, shouldDirty: true });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCancel = () => {
    reset(); setSignaturePreview(null); setProfilePhotoPreview(null); setPhoneValue(''); setAge(''); onClose();
  };

  const onFormSubmit = (data) => {
    const currentFormData = getValues();
    const formattedData = {
      namePrefix: currentFormData.namePrefix || data.namePrefix || null,
      firstName: currentFormData.firstName || data.firstName || null,
      lastName: currentFormData.lastName || data.lastName || null,
      
      // 👇 INCLUDE customerName in payload
      customerName: currentFormData.customerName || data.customerName || null,
      // 👆
      
      userName: currentFormData.userName || data.userName || null,
      email: currentFormData.email || data.email || null,
      phone: currentFormData.phone || data.phone || phoneValue || null,
      dateOfBirth: currentFormData.dateOfBirth || data.dateOfBirth || null,
      gender: currentFormData.gender ? currentFormData.gender.toUpperCase() : 
               (data.gender ? data.gender.toUpperCase() : null),
      role: CUSTOMER_ROLE,
      status: currentFormData.status === true || currentFormData.status === 'true' ||
              data.status === true || data.status === 'true',
      signature: signaturePreview || currentFormData.signature || data.signature || null,
      profilePhoto: profilePhotoPreview || currentFormData.profilePhoto || data.profilePhoto || null,
      customerId: currentFormData.customerId || data.customerId || null,
      address: currentFormData.address || data.address || null,
      city: currentFormData.city || data.city || null,
      state: currentFormData.state || data.state || null,
      zipCode: currentFormData.zipCode || data.zipCode || null,
      country: currentFormData.country || data.country || null
    };
    onSubmit(formattedData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <FaBuilding className="mr-3 text-blue-900" />
              {isEdit ? 'Edit Customer' : 'Create Customer'}
            </h2>
            <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">&times;</button>
          </div>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="p-6 space-y-6">
          
          {/* Personal Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <FaUser className="mr-2 text-blue-900" /> Personal Information
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Prefix</label>
                  <select {...register("namePrefix")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all">
                    <option value="">Select</option>
                    {namePrefixes.map(prefix => <option key={prefix} value={prefix}>{prefix}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">First Name *</label>
                  <input {...register("firstName", { required: "First Name is required" })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="Enter first name" />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1 text-left">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Last Name *</label>
                  <input {...register("lastName", { required: "Last Name is required" })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="Enter last name" />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1 text-left">{errors.lastName.message}</p>}
                </div>
              </div>

              {/* 👇 NEW: Customer Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-left flex items-center">
                  <FaBuilding className="mr-2 text-blue-900" /> Customer/Organization Name *
                </label>
                <input
                  {...register("customerName", { required: "Customer name is required" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all"
                  placeholder="e.g., Acme Corporation"
                />
                {errors.customerName && <p className="text-red-500 text-xs mt-1 text-left">{errors.customerName.message}</p>}
              </div>
              {/* 👆 */}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Customer ID *</label>
                  <div className="relative">
                    <FaIdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
                    <input {...register("customerId", { required: "Customer ID is required" })} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="e.g., CUST-001" disabled={isEdit} />
                  </div>
                  {errors.customerId && <p className="text-red-500 text-xs mt-1 text-left">{errors.customerId.message}</p>}
                  {isEdit && <p className="text-xs text-gray-500 mt-1">Customer ID cannot be changed</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">User Name *</label>
                  <input {...register("userName", { required: "User Name is required" })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="Enter user name" />
                  {errors.userName && <p className="text-red-500 text-xs mt-1 text-left">{errors.userName.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left flex items-center"><FaBirthdayCake className="mr-1 text-pink-500" /> Date of Birth</label>
                  <input {...register("dateOfBirth")} type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Age</label>
                  <input type="text" value={age ? `${age} years` : ''} readOnly className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600" placeholder="Age will be calculated" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-left flex items-center"><FaPhone className="mr-1 text-green-500" /> Phone Number *</label>
                <PhoneInput country={'in'} value={phoneValue} onChange={(phone) => { setPhoneValue(phone); setValue('phone', phone, { shouldValidate: true, shouldDirty: true }); }} inputClass="!w-full !px-3 !py-2 !border !border-gray-300 !rounded-lg !focus:ring-2 !focus:ring-blue-800 !focus:border-transparent !transition-all" containerClass="!w-full" buttonClass="!border !border-gray-300 !rounded-l-lg" />
                {errors.phone && <p className="text-red-500 text-xs mt-1 text-left">{errors.phone.message}</p>}
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center"><FaEnvelope className="mr-2 text-blue-600" /> Account Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Email Address *</label>
                <input {...register("email", { required: "Email is required", pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Please enter a valid email address" } })} type="email" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="Enter email address" />
                {errors.email && <p className="text-red-500 text-xs mt-1 text-left">{errors.email.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Gender</label>
                  <select {...register("gender")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all">
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Status</label>
                  <select {...register("status")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all">
                    <option value={true}>Active</option>
                    <option value={false}>Inactive</option>
                  </select>
                </div>
              </div>
              <input type="hidden" {...register("role")} value={CUSTOMER_ROLE} />
            </div>
          </div>

          {/* Address Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center"><FaMapMarkerAlt className="mr-2 text-blue-900" /> Address Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-left">Street Address</label>
                <input {...register("address")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="123 Main Street" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div><label className="block text-sm font-medium text-gray-700 mb-1 text-left">City</label><input {...register("city")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="City" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1 text-left">State</label><input {...register("state")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="State" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1 text-left">ZIP Code</label><input {...register("zipCode")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="ZIP" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1 text-left">Country</label><input {...register("country")} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-800 focus:border-transparent transition-all" placeholder="Country" /></div>
              </div>
            </div>
          </div>

          {/* Uploads Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profile Photo */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center"><FaCamera className="mr-2 text-blue-900" /> Profile Photo</h3>
              <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragOverPhoto ? 'border-blue-800 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`} onDragOver={(e) => handleDragOver(e, 'photo')} onDragLeave={(e) => handleDragLeave(e, 'photo')} onDrop={(e) => handleDrop(e, 'photo')}>
                {profilePhotoPreview ? (
                  <div className="space-y-3">
                    <img src={profilePhotoPreview} alt="Profile preview" className="mx-auto w-24 h-24 object-cover rounded-full border-2 border-gray-300" onError={() => setProfilePhotoPreview(null)} />
                    <p className="text-sm text-gray-600">Profile photo uploaded</p>
                    <button type="button" onClick={() => { setProfilePhotoPreview(null); setValue('profilePhoto', '', { shouldValidate: true, shouldDirty: true }); }} className="text-red-500 hover:text-red-700 text-sm">Remove photo</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FaCamera className="mx-auto text-3xl text-gray-400" />
                    <div><p className="text-gray-600">Drag & drop or</p><label className="inline-block mt-2 px-4 py-2 bg-blue-900 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">Choose Photo<input type="file" accept="image/*" onChange={handleProfilePhotoChange} className="hidden" /></label></div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Digital Signature */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center"><FaSignature className="mr-2 text-purple-600" /> Digital Signature</h3>
              <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${dragOverSignature ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`} onDragOver={(e) => handleDragOver(e, 'signature')} onDragLeave={(e) => handleDragLeave(e, 'signature')} onDrop={(e) => handleDrop(e, 'signature')}>
                {signaturePreview ? (
                  <div className="space-y-3">
                    <img src={signaturePreview} alt="Signature preview" className="mx-auto max-h-24 border rounded" onError={() => setSignaturePreview(null)} />
                    <p className="text-sm text-gray-600">Signature uploaded</p>
                    <button type="button" onClick={() => { setSignaturePreview(null); setValue('signature', '', { shouldValidate: true, shouldDirty: true }); }} className="text-red-500 hover:text-red-700 text-sm">Remove signature</button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FaUpload className="mx-auto text-3xl text-gray-400" />
                    <div><p className="text-gray-600">Drag & drop or</p><label className="inline-block mt-2 px-4 py-2 bg-purple-500 text-white rounded-lg cursor-pointer hover:bg-purple-600 transition-colors">Choose Signature<input type="file" accept="image/*" onChange={handleSignatureChange} className="hidden" /></label></div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={handleCancel} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-900 transition-colors font-medium flex items-center"><FaCheck className="mr-2" /> {isEdit ? 'Update Customer' : 'Create Customer'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerFormModal;