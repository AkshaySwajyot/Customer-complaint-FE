// src/components/forum/ThreadCard.jsx
import React, { useState } from "react";
import { User, MapPin, Calendar, Play, Download, FileText, Check, Clock, AlertCircle, RefreshCw, Mic } from "lucide-react";
import { motion } from "framer-motion";

const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).toLowerCase();
};

const isCurrentUser = (createdBy, currentUser) => {
  return createdBy === currentUser?.email;
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export default function ThreadCard({ thread, currentUser, isNew = false, onRetry }) {
  const [imageModal, setImageModal] = useState({ open: false, url: '' });
  const isOwnMessage = isCurrentUser(thread.createdBy, currentUser);

  const openImageModal = (url) => {
    setImageModal({ open: true, url });
  };

  const closeImageModal = () => {
    setImageModal({ open: false, url: '' });
  };

  const handleFileDownload = async (attachment) => {
    try {
      const fullFileUrl = attachment.fileUrl.startsWith('http')
        ? attachment.fileUrl
        : `https://qsutrarmsclm.hub.swajyot.co.in:8441${attachment.fileUrl}`;
      const response = await fetch(fullFileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = attachment.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const renderAttachment = (attachment, index) => {
    const { attachmentType, fileUrl, fileName, fileSize } = attachment;
    const fullFileUrl = fileUrl || (attachmentType === "LOCATION" ? thread.content : "");

    switch (attachmentType) {
      case "IMAGE":
        return (
          <div key={index} className="mb-2">
            <div
              className="rounded-lg overflow-hidden cursor-pointer bg-white max-w-md shadow-sm"
              onClick={() => openImageModal(fullFileUrl)}
            >
              <img
                src={fullFileUrl}
                alt={fileName}
                className="w-full h-auto object-contain max-h-96"
                loading="lazy"
              />
            </div>
          </div>
        );
      case "VIDEO":
        return (
          <div key={index} className="mb-2 max-w-md">
            <div className="relative bg-black rounded-lg overflow-hidden shadow-sm">
              <video
                controls
                className="w-full h-auto max-h-96"
                poster="/video-thumbnail.jpg"
                preload="metadata"
              >
                <source src={fullFileUrl} type="video/webm" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        );
      case "AUDIO":
        return (
          <div key={index} className="mb-2 max-w-md">
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Mic size={18} className="text-purple-600" />
                <span className="font-medium text-gray-800">Voice Message</span>
              </div>
              <audio controls className="w-full">
                <source src={fullFileUrl} type="audio/webm" />
                Your browser does not support audio.
              </audio>
            </div>
          </div>
        );
      case "LOCATION":
        return (
          <div key={index} className="mb-2 max-w-md">
            <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={18} className="text-gray-600" />
                  <span className="font-medium text-gray-800">Location</span>
                </div>
                <a
                  href={fullFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-700 text-sm hover:underline inline-block"
                >
                  View on Google Maps →
                  <div className="h-32 bg-gray-100 flex items-center justify-center mt-2">
                  <MapPin size={32} className="text-gray-500" />
                </div>
                </a>
                
              </div>
            </div>
          </div>
        );
      case "EVENT":
        return (
          <div key={index} className="mb-2 max-w-md">
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={18} className="text-gray-600" />
                <span className="font-medium text-gray-800">Event</span>
              </div>
              <p className="text-gray-700 text-sm">{thread.content}</p>
            </div>
          </div>
        );
      default:
        return (
          <div key={index} className="mb-2 max-w-md">
            <div
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors shadow-sm"
              onClick={() => handleFileDownload(attachment)}
            >
              <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText size={24} className="text-gray-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{fileName}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {fileSize ? formatFileSize(fileSize) : 'Unknown size'}
                </p>
              </div>
              <Download size={18} className="text-gray-500 flex-shrink-0" />
            </div>
          </div>
        );
    }
  };

  // Determine message status
  const getMessageStatus = () => {
    if (thread.failed) {
      return { 
        icon: (
          <button 
            onClick={() => onRetry && onRetry(thread)}
            className="text-red-500 hover:text-red-700"
            title="Retry sending"
          >
            <RefreshCw size={12} />
          </button>
        ), 
        text: "Failed - Click to retry" 
      };
    }
    // ✅ Always show single tick for all non-failed messages
    return { 
      icon: <Check size={12} className="text-blue-500" />, 
      text: "Sent" 
    };
  };

  const status = getMessageStatus();

  return (
    <>
      {/* Image Modal */}
      {imageModal.open && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={closeImageModal}
        >
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={closeImageModal}
              className="absolute -top-12 right-0 text-white p-2 hover:bg-white hover:bg-opacity-20 rounded-full"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <img
              src={imageModal.url}
              alt="Enlarged view"
              className="max-w-full max-h-[90vh] object-contain"
            />
          </div>
        </div>
      )}
      {/* Message */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4 px-4`}
      >
        <div className={`max-w-[80%] flex ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
          {/* Avatar */}
         {/* Avatar */}
<div className="flex-shrink-0">
  {isOwnMessage && currentUser?.id ? (
    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200">
      <img
        src={`/api/users/${currentUser.id}/profile-photo`}
        alt="Your avatar"
        className="w-full h-full object-cover"
        onError={(e) => {
          e.target.style.display = 'none';
          // Optional: show fallback icon inside parent via CSS or state
        }}
      />
    </div>
  ) : (
    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
      <User size={14} className="text-gray-600" />
    </div>
  )}
</div>
          {/* Message Content */}
          <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
            {!isOwnMessage && (
              <p className="text-xs font-medium text-gray-600 mb-1 px-3">{thread.createdBy}</p>
            )}
            {/* Message Bubble */}
            <div
              className={`rounded-2xl px-2.5 py-2 max-w-full transition-all duration-200 ${
                isOwnMessage
                  ? 'bg-gradient-to-br from-[#A1FFCE] to-[#FAFFD1] text-gray-900 rounded-br-md shadow-md'
                  : 'bg-[#FFFFFF] text-gray-800 rounded-bl-md shadow-sm'
              }`}
              // ✅ REMOVED: ${isNew ? 'ring-2 ring-[#00A884]' : ''}
            >
              {/* Attachments */}
              {thread.attachments && thread.attachments.map(renderAttachment)}
              {/* Text content */}
              {thread.content && thread.attachments?.length === 0 && thread.messageType !== 'EVENT' && (
                <p className="whitespace-pre-wrap break-words">{thread.content}</p>
              )}
              {/* Timestamp and Status */}
              <div className={`flex items-center gap-1 mt-1 ${
                isOwnMessage ? 'justify-end' : 'justify-start'
              }`}>
                <span className="text-xs text-gray-500 text-opacity-70">
                  {formatTime(thread.createdAt)}
                </span>
                {isOwnMessage && (
                  <div className="flex items-center" title={status.text}>
                    {status.icon}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}