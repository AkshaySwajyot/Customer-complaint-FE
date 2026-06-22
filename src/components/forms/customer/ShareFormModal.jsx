// src/components/forms/customer/ShareFormModal.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Send, Copy, X, Mail, Link as LinkIcon, User, Plus, Trash2, ExternalLink, AlertCircle } from 'lucide-react';
import api from '../../services/api';

const ShareFormModal = ({ 
  isOpen, 
  onClose, 
  user, 
  customerName = '', 
  formId: existingFormId,
  selectedCustomers = [],      // ✅ NEW: Pass selected customer objects
  preFilledEmails = []         // ✅ NEW: Pass pre-filled email array
}) => {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [publicLink, setPublicLink] = useState('');
  const [shareId, setShareId] = useState('');
  const [formId, setFormId] = useState(existingFormId || null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  
  // Email form state
  const [emailData, setEmailData] = useState({
    to: [''],
    cc: [],
    subject: `🌟 Customer Satisfaction Assessment - ${customerName || 'Feedback Request'}`,
    body: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; border-radius: 10px 10px 0 0;">
    <h1 style="margin: 0; font-size: 28px;">🌟 Customer Satisfaction Assessment</h1>
    <p style="opacity: 0.9; margin: 10px 0 0;">Your feedback helps us serve you better</p>
  </div>
  
  <div style="padding: 30px; background: #f8fafc; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 10px 10px;">
    <p style="color: #4a5568; line-height: 1.6; margin-bottom: 20px;">
      Dear Valued Customer,
    </p>
    
    <p style="color: #4a5568; line-height: 1.6; margin-bottom: 20px;">
      We value our partnership with <strong>${customerName || 'your organization'}</strong> and are committed to continuously improving our services. 
      Your feedback is crucial in helping us understand how we can serve you better.
    </p>
    
    <div style="background: white; padding: 25px; border-radius: 8px; border-left: 4px solid #4299e1; margin: 25px 0;">
      <h3 style="color: #2d3748; margin-top: 0;">📋 Please Complete Our Assessment</h3>
      <p style="color: #4a5568; margin-bottom: 20px;">
        We kindly request your participation in our Customer Satisfaction Assessment. 
        This form will take approximately <strong>5-10 minutes</strong> to complete.
      </p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="{link}" style="display: inline-block; background: linear-gradient(135deg, #4299e1, #38b2ac); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 15px rgba(66, 153, 225, 0.3); transition: all 0.3s;">
          🔗 Access Assessment Form
        </a>
        <p style="color: #718096; font-size: 14px; margin-top: 10px;">
          Click the button above or use the link below
        </p>
      </div>
      
      <div style="background: #edf2f7; padding: 15px; border-radius: 6px; margin: 20px 0; word-break: break-all;">
        <p style="color: #4a5568; margin: 0; font-size: 14px;">
          <strong>Direct Link:</strong><br/>
          <a href="{link}" style="color: #4299e1; text-decoration: none;">{link}</a>
        </p>
      </div>
    </div>
    
    <div style="margin: 25px 0;">
      <h4 style="color: #2d3748; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">📊 What to Expect</h4>
      <ul style="color: #4a5568; line-height: 1.8;">
        <li>Rate us across 4 key areas: Quality, Cost, Delivery, and Management</li>
        <li>Star-based rating system (1-5 stars)</li>
        <li>Overall ranking comparison</li>
        <li>Opportunity for detailed feedback</li>
        <li>Confidential and secure submission</li>
      </ul>
    </div>
    
    <div style="background: #f0fff4; padding: 20px; border-radius: 8px; border: 1px solid #c6f6d5; margin: 25px 0;">
      <h4 style="color: #2f855a; margin-top: 0;">⏰ Time Required: 5-10 minutes</h4>
      <p style="color: #276749; margin: 10px 0;">
        Your honest feedback is invaluable in helping us improve and maintain the high standards you expect.
      </p>
    </div>
    
    <p style="color: #4a5568; line-height: 1.6; margin-bottom: 20px;">
      Thank you for your time and partnership. We look forward to your valuable insights.
    </p>
    
    <div style="border-top: 1px solid #e2e8f0; padding-top: 25px; margin-top: 25px;">
      <p style="color: #4a5568; margin: 0;">
        Best regards,<br/>
        <strong style="color: #2d3748;">${user?.name || 'Our Team'}</strong><br/>
        ${user?.department ? `${user.department}<br/>` : ''}
        ${user?.email ? `Email: ${user.email}<br/>` : ''}
        ${user?.phone ? `Phone: ${user.phone}` : ''}
      </p>
    </div>
    
    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center;">
      <p style="color: #a0aec0; font-size: 12px; margin: 5px 0;">
        This is an automated message. Please do not reply to this email.
      </p>
      <p style="color: #a0aec0; font-size: 12px; margin: 5px 0;">
        Each assessment link is unique and can only be used once.
      </p>
    </div>
  </div>
</div>`
  });

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPublicLink('');
      setShareId('');
      setCopied(false);
      setGenerated(false);
      setFormId(existingFormId || null);
    }
  }, [isOpen, existingFormId]);

  // ✅ Auto-fill recipient emails when preFilledEmails prop changes
  useEffect(() => {
    if (isOpen && preFilledEmails?.length > 0) {
      // Filter out empty/invalid emails and set as "To" recipients
      const validEmails = preFilledEmails
        .filter(email => email && email.trim() !== '' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        .map(email => email.trim());
      
      if (validEmails.length > 0) {
        setEmailData(prev => ({
          ...prev,
          to: validEmails
        }));
      }
    }
  }, [isOpen, preFilledEmails]);

  // Handle form field changes
  const handleChange = (field, value) => {
    setEmailData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Add another "To" field
  const handleAddTo = () => {
    setEmailData(prev => ({
      ...prev,
      to: [...prev.to, '']
    }));
  };

  // Remove a "To" field
  const handleRemoveTo = (index) => {
    if (emailData.to.length > 1) {
      const newTo = [...emailData.to];
      newTo.splice(index, 1);
      setEmailData(prev => ({ ...prev, to: newTo }));
    }
  };

  // Add another "CC" field
  const handleAddCc = () => {
    setEmailData(prev => ({
      ...prev,
      cc: [...prev.cc, '']
    }));
  };

  // Remove a "CC" field
  const handleRemoveCc = (index) => {
    const newCc = [...emailData.cc];
    newCc.splice(index, 1);
    setEmailData(prev => ({ ...prev, cc: newCc }));
  };

  // Update specific "To" email
  const handleToChange = (index, value) => {
    const newTo = [...emailData.to];
    newTo[index] = value;
    setEmailData(prev => ({ ...prev, to: newTo }));
  };

  // Update specific "CC" email
  const handleCcChange = (index, value) => {
    const newCc = [...emailData.cc];
    newCc[index] = value;
    setEmailData(prev => ({ ...prev, cc: newCc }));
  };

  // Copy link to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(publicLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Validate email
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // ✅ Warn if selected customers lack email addresses
  const checkMissingEmails = useCallback(() => {
    if (selectedCustomers?.length > 0) {
      const missingEmails = selectedCustomers.filter(c => !c.email || c.email.trim() === '');
      if (missingEmails.length > 0) {
        return `⚠️ ${missingEmails.length} customer(s) have no email on file. Please enter manually.`;
      }
    }
    return null;
  }, [selectedCustomers]);

  // Generate token and send email
  // Handle sending emails to multiple customers (ONE EMAIL PER CUSTOMER)
const handleSendEmail = async () => {
  try {
    // Filter out empty email addresses and validate
    const validTo = emailData.to
      .filter(email => email.trim() !== '')
      .map(email => email.trim());

    const validCc = emailData.cc
      .filter(email => email.trim() !== '')
      .map(email => email.trim());

    // Validate emails
    const invalidEmails = [...validTo, ...validCc].filter(email => !isValidEmail(email));
    if (invalidEmails.length > 0) {
      alert(`❌ Invalid email format: ${invalidEmails.join(', ')}`);
      return;
    }

    if (validTo.length === 0) {
      alert('❌ Please enter at least one recipient email');
      return;
    }

    setLoading(true);
    setIsGenerating(true);
    
    let currentFormId = formId;
    
    // Step 1: Create form if not exists (create ONCE for all customers)
    if (!currentFormId) {
      const formPayload = {
        formType: "satisfaction",
        formData: JSON.stringify({
          customerName: customerName,
          status: "draft",
          createdAt: new Date().toISOString(),
          formType: "Customer Satisfaction Assessment Form",
          tokenStatus: "active",
          companyName: "",
          reviewPeriod: "",
          ratings: {},
          averageRating: 0
        }),
        createdBy: user?.email || user?.username,
        companyName: customerName || "",
        customerName: customerName || "",
        status: "draft",
        department: user?.department || "",
        preparedBy: user?.name || ""
      };

      console.log("Creating satisfaction form for sharing...");
      const formResult = await api.customerForms.createForm(formPayload);
      currentFormId = formResult.id || formResult.data?.id;
      setFormId(currentFormId);
      
      // Create forum for this form
      try {
        const forumData = {
          groupId: `CF-${currentFormId}`,
          groupName: `Satisfaction - ${customerName || 'Form ' + currentFormId}`,
          description: `Customer Satisfaction Assessment - ${customerName || 'Form ID: ' + currentFormId}`,
          createdBy: user.email,
          members: [user.email]
        };
        await api.client.post('/forum/8d/groups', forumData);
        console.log(`✅ Forum created: CF-${currentFormId}`);
      } catch (forumError) {
        console.log("Forum creation skipped:", forumError);
      }
    }

    // Step 2: Generate UNIQUE token for EACH recipient and send individual emails
    const emailPromises = validTo.map(async (recipientEmail) => {
      // Generate unique token for this specific customer
      const tokenRequest = {
        formId: currentFormId,
        customerName: customerName,
        customerEmail: recipientEmail, // ✅ Associate token with specific customer email
        createdBy: user?.email || user?.username
      };

      console.log(`Generating share token for ${recipientEmail}...`);
      const tokenResponse = await api.client.post('/api/customer-forms/generate-share-token', tokenRequest);
      const tokenData = tokenResponse.data;
      
      const baseUrl = window.location.origin;
      const link = `${baseUrl}/satisfaction/${tokenData.token}`;
      
      // Update email body with the specific link for this customer
      let personalizedBody = emailData.body.replace(/{link}/g, link);
      personalizedBody = personalizedBody.replace(/{customer_name}/g, customerName || 'Valued Customer');
      personalizedBody = personalizedBody.replace(/{customer_email}/g, recipientEmail);
      
      // Send individual email to this recipient
      const emailPayload = {
        to: [recipientEmail], // ✅ Single recipient per email
        cc: validCc, // Same CC for all
        subject: emailData.subject,
        body: personalizedBody,
        isHtml: true,
        formId: currentFormId,
        token: tokenData.token,
        customerEmail: recipientEmail
      };

      console.log(`Sending email to ${recipientEmail}...`);
      const response = await api.client.post('/api/email/send', emailPayload);
      return { email: recipientEmail, success: response.data?.success };
    });

    // Step 3: Wait for all emails to send
    const results = await Promise.allSettled(emailPromises);
    
    const successful = results.filter(r => r.status === 'fulfilled' && r.value?.success === true).length;
    const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && r.value?.success !== true)).length;
    
    if (successful > 0) {
      alert(`✅ ${successful} email(s) sent successfully!${failed > 0 ? ` ❌ ${failed} failed. Check console for details.` : ''}`);
      if (successful === validTo.length) {
        onClose(); // Close modal only if all succeeded
      }
    } else {
      alert('❌ Failed to send any emails. Please try again.');
    }
    
    // Update public link for display (show first one)
    if (results[0]?.status === 'fulfilled') {
      // Optional: show first link for reference
      console.log('First email sent successfully');
    }
    
  } catch (error) {
    console.error('Error in handleSendEmail:', error);
    alert('❌ Error: ' + (error.response?.data?.error || error.message || 'Failed to process request'));
  } finally {
    setLoading(false);
    setIsGenerating(false);
  }
};

  // Test the link
  const testLink = () => {
    if (publicLink) {
      window.open(publicLink, '_blank');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 animate-slideUp">
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-gray-200 p-6 flex justify-between items-center rounded-t-2xl">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Share Assessment Form</h2>
              <p className="text-sm text-gray-600 flex items-center">
                <User className="h-3 w-3 mr-1" />
                {customerName || 'Customer'}
                {generated && shareId && (
                  <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                    Link Generated
                  </span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-all duration-200 hover:scale-110"
            disabled={loading}
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Public Link Card - Only show after generation */}
          {generated && publicLink ? (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <LinkIcon className="h-5 w-5 text-blue-600 mr-2" />
                  <label className="block text-sm font-semibold text-blue-800">
                    Unique Assessment Link
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={testLink}
                    className="text-sm font-medium px-3 py-1.5 bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-200 rounded-lg flex items-center transition-all duration-200"
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    Test Link
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className={`text-sm font-medium px-3 py-1.5 rounded-lg flex items-center transition-all duration-200 ${
                      copied 
                        ? 'bg-green-100 text-green-700 border border-green-200' 
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-200'
                    }`}
                  >
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="text-sm text-gray-800 bg-white/80 p-3.5 rounded-lg border border-blue-300/50 break-all font-mono mb-2">
                {publicLink}
              </div>
              <div className="flex items-center text-xs text-blue-700">
                <div className="h-2 w-2 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
                <span>One-time use • No login required • Mobile-friendly</span>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <LinkIcon className="h-5 w-5 text-gray-500 mr-2" />
                  <label className="block text-sm font-semibold text-gray-700">
                    Assessment Link
                  </label>
                </div>
              </div>
              <div className="text-sm text-gray-500 bg-white/80 p-3.5 rounded-lg border border-gray-200 break-all text-center">
                {isGenerating ? (
                  <div className="flex items-center justify-center">
                    <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                    Generating link...
                  </div>
                ) : (
                  'Link will be generated when you send the email'
                )}
              </div>
              <div className="flex items-center text-xs text-gray-500 mt-2">
                <div className="h-2 w-2 bg-gray-400 rounded-full mr-2"></div>
                <span>Unique link generated per submission</span>
              </div>
            </div>
          )}

          {/* ✅ Email Preview Section - Show auto-filled emails */}
          {preFilledEmails?.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
              <div className="flex items-center mb-2">
                <Mail className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-sm font-medium text-blue-800">
                  Recipients Auto-Filled:
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {preFilledEmails.map((email, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center px-2.5 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {email}
                  </span>
                ))}
              </div>
              <p className="text-xs text-blue-600 mt-2">
                💡 You can still add/remove recipients manually above
              </p>
            </div>
          )}

          {/* ✅ Warning for missing emails */}
          {checkMissingEmails() && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {checkMissingEmails()}
            </div>
          )}

          {/* Email Form */}
          <div className="space-y-6">
            {/* To: Recipients */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Recipients <span className="text-red-500">*</span>
              </label>
              <div className="space-y-3">
                {emailData.to.map((email, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => handleToChange(index, e.target.value)}
                      placeholder="customer@company.com"
                      className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                      disabled={loading}
                    />
                    {emailData.to.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTo(index)}
                        className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddTo}
                className="mt-3 text-sm bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg hover:shadow-md transition-all duration-200 flex items-center font-medium"
                disabled={loading}
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Add another recipient
              </button>
            </div>

            {/* CC: Optional */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-gray-800">
                  CC (Optional)
                </label>
                {emailData.cc.length > 0 && (
                  <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                    {emailData.cc.length} email{emailData.cc.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              
              {emailData.cc.length > 0 ? (
                <div className="space-y-3">
                  {emailData.cc.map((email, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => handleCcChange(index, e.target.value)}
                        placeholder="cc@company.com"
                        className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveCc(index)}
                        className="p-3 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50">
                  <Mail className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No CC recipients added</p>
                </div>
              )}
              
              <button
                type="button"
                onClick={handleAddCc}
                className="mt-3 text-sm text-blue-600 hover:text-blue-800 flex items-center font-medium transition-colors"
                disabled={loading}
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                {emailData.cc.length === 0 ? 'Add CC' : 'Add another CC'}
              </button>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={emailData.subject}
                onChange={(e) => handleChange('subject', e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                disabled={loading}
              />
            </div>

            {/* Email Template Info */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-emerald-100 rounded-full flex items-center justify-center mr-3">
                  <span className="text-emerald-600 font-bold">✓</span>
                </div>
                <div>
                  <h4 className="font-semibold text-emerald-800">Professional Email Template</h4>
                  <p className="text-sm text-emerald-700">
                    Customer will receive a beautifully formatted HTML email with all details
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-white/95 backdrop-blur-sm border-t border-gray-200 p-6 flex justify-between items-center rounded-b-2xl">
          <div className="text-sm text-gray-600">
            {formId ? (
              <span className="font-medium">Form ID: {formId}</span>
            ) : (
              <span className="text-gray-400">New form will be created</span>
            )}
          </div>
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              onClick={handleSendEmail}
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  {isGenerating ? 'Generating Link & Sending...' : 'Sending...'}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Assessment Email
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareFormModal;