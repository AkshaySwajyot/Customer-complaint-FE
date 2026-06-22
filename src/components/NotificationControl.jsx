// src/components/NotificationControl.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, XCircle, Clock, X, AlertCircle, 
  FileText, Shield, AlertTriangle, BellDot, Trash2, CheckCheck
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../components/context/AuthContext';
import { useNavigate } from 'react-router-dom';

const NotificationControl = ({ user, isOpen, onClose, onCountUpdate }) => {
  const navigate = useNavigate();
  const { isHOD, isInitiator } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const prevIsOpenRef = useRef(isOpen);
  const notificationsContainerRef = useRef(null);

  // ===============================
  // 🧠 LocalStorage Management
  // ===============================
  
  const getStoredNotifications = () => {
    if (!user?.id) return [];
    const key = `user_notifications_${user.id}`;
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  };

  const saveNotifications = (notifs) => {
    if (!user?.id) return;
    const key = `user_notifications_${user.id}`;
    localStorage.setItem(key, JSON.stringify(notifs));
  };

  // Mark info notification as VIEWED (navbar count decreases)
  const markInfoAsViewed = (notificationId) => {
    const stored = getStoredNotifications();
    const updated = stored.map(n => 
      n.id === notificationId && !n.requiresAction 
        ? { ...n, viewed: true, viewedAt: new Date().toISOString() } 
        : n
    );
    saveNotifications(updated);
    return updated;
  };

  // Convert action-required to info notification (when action taken)
  const convertActionToInfo = (notificationId) => {
    const stored = getStoredNotifications();
    const updated = stored.map(n => 
      n.id === notificationId && n.requiresAction
        ? { 
            ...n, 
            requiresAction: false,
            viewed: false, // New info notification (unviewed)
            actionTakenAt: new Date().toISOString(),
            status: 'info',
            message: `Completed: ${n.message.replace('requires ', 'completed ')}`,
            description: `You have taken action on this NCR`
          }
        : n
    );
    saveNotifications(updated);
    return updated;
  };

  // Clear specific info notification (manual clear)
  const clearInfoNotification = (notificationId) => {
    const stored = getStoredNotifications();
    const updated = stored.filter(n => 
      !(n.id === notificationId && !n.requiresAction)
    );
    saveNotifications(updated);
    return updated;
  };

  // Clear ALL info notifications
  const clearAllInfoNotifications = () => {
    const stored = getStoredNotifications();
    // Keep only action-required notifications
    const actionRequired = stored.filter(n => n.requiresAction);
    saveNotifications(actionRequired);
    return actionRequired;
  };

  // Calculate navbar count
  const calculateNavbarCount = (notifs) => {
    // Count = Action-required + Unviewed info notifications
    return notifs.filter(n => 
      n.requiresAction || (!n.requiresAction && !n.viewed)
    ).length;
  };

  // ===============================
  // 🧠 Utility Helpers
  // ===============================
  const normalizeStatus = (status) => {
    const map = {
      IN_PROGRESS: 'In Progress',
      'in progress': 'In Progress',
      'approval pending': 'Approval Pending',
      REJECTED: 'Rejected',
      rejected: 'Rejected',
      Reject: 'Rejected',
      REJECT: 'Rejected',
      STATUS_REJECTED: 'Rejected',
      APPROVED: 'Approved',
      approved: 'Approved',
    };
    return map[status] || status || 'Open';
  };

  const isInitiatorOf = (submission) => {
    if (!user) return false;
    const submittedBy = submission.submittedBy || submission.initiatorEmail || '';
    const userEmail = user.email?.toLowerCase() || '';
    const userName = (user.name || '').toLowerCase().replace(/^(mr\.|mrs\.|ms\.|dr\.|miss|shri|smt)\s+/i, '');
    return (
      submittedBy.toLowerCase() === userEmail ||
      submittedBy.toLowerCase() === userName ||
      (submission.initiatorEmail && submission.initiatorEmail.toLowerCase() === userEmail)
    );
  };

  // ===============================
  // 🧩 LocalStorage helpers for Initiator
  // ===============================
  const getViewedIds = () => {
    if (!user?.email) return [];
    const key = `viewedNotifications_${user.email}`;
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  };

  const markAsViewed = (ids) => {
    if (!user?.email || !Array.isArray(ids)) return;
    const key = `viewedNotifications_${user.email}`;
    const prev = getViewedIds();
    const unique = Array.from(new Set([...prev, ...ids]));
    localStorage.setItem(key, JSON.stringify(unique));
  };

  // ===============================
  // 🔄 Fetch Notifications
  // ===============================
  useEffect(() => {
    if (!user) {
      onCountUpdate?.(0);
      setNotifications([]);
      setLoading(false);
      return;
    }

    const fetchNotifications = async () => {
      setLoading(true);
      let notifs = [];

      try {
        // -------- Fetch D0 Events --------
        const eightDRes = await axios.get(`https://complaint.hub.swajyot.co.in:9091/api/eightd/data?t=${Date.now()}`);
        const eightDEvents = eightDRes.data?.success && Array.isArray(eightDRes.data.data)
          ? eightDRes.data.data
          : [];

        // -------- HOD Notifications --------
        if (isHOD) {
          // 8D
          eightDEvents.forEach((ev) => {
            if (normalizeStatus(ev.status) === 'Approval Pending') {
              notifs.push({
                id: `d0-${ev.eventNo}`,
                type: 'd0',
                eventNo: ev.eventNo,
                status: 'pending',
                createdAt: ev.createdAt,
                navigateTo: '/forms/8d',
                requiresAction: true,
                viewed: false,
                message: 'Pending approval for D0',
                description: `Event: ${ev.eventNo}`,
              });
            }
          });
        }

        // -------- Initiator Notifications --------
        if (isInitiator) {
          const viewedIds = getViewedIds();

          // 8D
          eightDEvents.forEach((ev) => {
            const status = normalizeStatus(ev.status);
            const id = `d0-${ev.eventNo}`;
            if (
              (status === 'In Progress' || status === 'Rejected') &&
              ev.initiatorEmail?.toLowerCase() === user.email?.toLowerCase() &&
              !viewedIds.includes(id)
            ) {
              notifs.push({
                id,
                type: 'd0',
                eventNo: ev.eventNo,
                status: status.toLowerCase(),
                createdAt: ev.updatedAt || ev.createdAt,
                navigateTo: status === 'In Progress' ? `/eightdflow` : null,
                requiresAction: false,
                viewed: false,
                message: status === 'In Progress' 
                  ? 'HOD approved your D0 form, you may proceed to next steps' 
                  : 'HOD rejected your D0 form - please revise and resubmit',
                description: `Event: ${ev.eventNo}`,
              });
            }
          });

          
        }

        // Get stored NCR notifications
        const storedNCRNotifications = getStoredNotifications();
        
        // Merge with fetched notifications
        const allNotifications = [...notifs, ...storedNCRNotifications];
        
        // Sort by newest first
        allNotifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        setNotifications(allNotifications);
        
        // Update navbar count
        const navbarCount = calculateNavbarCount(allNotifications);
        onCountUpdate?.(navbarCount);
        
      } catch (err) {
        console.error('Error fetching notifications:', err);
        // Only set count to 0 if there's a real error, not just missing data
        if (err.response?.status !== 404) {
          onCountUpdate?.(0);
        } else {
          // If 8D API returns 404, just show empty notifications
          setNotifications([]);
          onCountUpdate?.(0);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user, isHOD, isInitiator, isOpen, onCountUpdate]);

  // ===============================
  // 👁️ Mark viewed for Initiator WHEN PANEL CLOSES
  // ===============================
  useEffect(() => {
    if (prevIsOpenRef.current && !isOpen) {
      if (isInitiator && notifications.length > 0) {
        const ids = notifications.map((n) => n.id);
        markAsViewed(ids);
        onCountUpdate?.(0);
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, isInitiator, notifications, onCountUpdate]);

  // ===============================
  // 🧭 Handle Notification Click
  // ===============================
  const handleNotificationClick = (notification) => {
    let updatedNotifications = [];
    
    if (notification.requiresAction) {
      // Action-required: navigate but DON'T mark as viewed
      // Count stays the same
    } else {
      // Info notification: mark as viewed (navbar count decreases)
      updatedNotifications = markInfoAsViewed(notification.id);
      setNotifications(updatedNotifications);
      
      // Update navbar count
      const newCount = calculateNavbarCount(updatedNotifications);
      onCountUpdate?.(newCount);
    }
    
    onClose();
    
    // Navigate
    
  };

  // Handle manual clear of info notification
  const handleClearInfo = (notificationId, e) => {
    e.stopPropagation();
    const updated = clearInfoNotification(notificationId);
    setNotifications(updated);
    
    // Update navbar count
    const newCount = calculateNavbarCount(updated);
    onCountUpdate?.(newCount);
  };

  // Handle clear all info notifications
  const handleClearAllInfo = () => {
    const updated = clearAllInfoNotifications();
    setNotifications(updated);
    
    // Update navbar count (only action-required remain)
    const newCount = calculateNavbarCount(updated);
    onCountUpdate?.(newCount);
  };

  // Mark all info as viewed
  const handleMarkAllInfoAsViewed = () => {
    const stored = getStoredNotifications();
    const updated = stored.map(n => 
      !n.requiresAction ? { ...n, viewed: true, viewedAt: new Date().toISOString() } : n
    );
    saveNotifications(updated);
    setNotifications(updated);
    
    // Update navbar count (only action-required remain)
    const newCount = calculateNavbarCount(updated);
    onCountUpdate?.(newCount);
  };

  // ===============================
  // 🎨 UI Components
  // ===============================
  
  const getNotificationIcon = (notification) => {
    if (notification.requiresAction) {
      return <AlertTriangle className="h-5 w-5 text-red-500 animate-pulse" />;
    }
    
    if (notification.type === 'd0') {
      if (notification.status === 'pending') {
        return <Clock className="h-5 w-5 text-yellow-500" />;
      } else if (notification.status === 'in progress') {
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      } else if (notification.status === 'rejected') {
        return <XCircle className="h-5 w-5 text-red-500" />;
      }
    }
    
    
    if (!notification.viewed && !notification.requiresAction) {
      return <BellDot className="h-5 w-5 text-blue-500" />;
    }
    
    return <FileText className="h-5 w-5 text-gray-400" />;
  };

  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return 'Recently';
    }
  };

  // Group notifications
  const actionRequiredNotifications = notifications.filter(n => n.requiresAction);
  const unviewedInfoNotifications = notifications.filter(n => !n.requiresAction && !n.viewed);
  const viewedInfoNotifications = notifications.filter(n => !n.requiresAction && n.viewed);

  // Calculate counts
  const actionRequiredCount = actionRequiredNotifications.length;
  const unviewedInfoCount = unviewedInfoNotifications.length;
  const totalNavbarCount = actionRequiredCount + unviewedInfoCount;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black bg-opacity-40"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* FIXED HEADER */}
            <div className="sticky top-0 z-10 bg-white border-b shrink-0">
              <div className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-bold text-gray-800">Notifications</h2>
                  <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
                    <X size={20} />
                  </button>
                </div>
                
                {/* COUNT SUMMARY */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm font-medium text-red-700">
                      {actionRequiredCount} Action
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-medium text-blue-700">
                      {unviewedInfoCount} New
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 ml-auto">
                    Total: {totalNavbarCount}
                  </div>
                </div>
                
                {/* QUICK ACTION BUTTONS */}
                <div className="flex gap-2 mt-3">
                  {unviewedInfoCount > 0 && (
                    <button
                      onClick={handleMarkAllInfoAsViewed}
                      className="flex-1 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-800 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-1"
                    >
                      <CheckCheck size={14} />
                      Mark All Info as Viewed
                    </button>
                  )}
                  {notifications.filter(n => !n.requiresAction).length > 0 && (
                    <button
                      onClick={handleClearAllInfo}
                      className="flex-1 px-3 py-1.5 text-sm text-red-600 hover:text-red-800 border border-red-300 rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center gap-1"
                    >
                      <Trash2 size={14} />
                      Clear All Info
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            {/* SCROLLABLE NOTIFICATIONS LIST */}
            <div 
              ref={notificationsContainerRef}
              className="flex-1 overflow-y-auto p-4"
            >
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading notifications...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-8">
                  <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">No notifications</p>
                  <p className="text-sm text-gray-400 mt-1">You're all caught up!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* ACTION REQUIRED SECTION */}
                  {actionRequiredCount > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <h3 className="text-sm font-semibold text-red-700">
                          Action Required ({actionRequiredCount})
                        </h3>
                        <span className="text-xs text-red-500 ml-auto">
                          Will stay until action taken
                        </span>
                      </div>
                      <div className="space-y-2">
                        {actionRequiredNotifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className="p-3 border-2 border-red-300 rounded-lg bg-red-50 cursor-pointer hover:bg-red-100 transition-all"
                          >
                            <div className="flex items-start gap-3">
                              {getNotificationIcon(notification)}
                              <div className="flex-1">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="text-sm font-bold text-gray-900">
                                      {notification.message}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">
                                      {notification.description}
                                    </p>
                                    {/* {notification.eventNo && (
                                      <p className="text-xs text-gray-700 mt-1">Event: {notification.eventNo}</p>
                                    )} */}
                                    <p className="text-xs text-gray-500 mt-2">
                                      {formatTime(notification.createdAt)}
                                    </p>
                                  </div>
                                  <span className="text-xs px-2 py-1 bg-red-500 text-white rounded-full">
                                    Required
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* NEW INFO NOTIFICATIONS */}
                  {unviewedInfoCount > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-blue-700 mb-2">
                        New Info ({unviewedInfoCount})
                      </h3>
                      <div className="space-y-2">
                        {unviewedInfoNotifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className="p-3 border-2 border-blue-200 rounded-lg bg-blue-50 cursor-pointer hover:bg-blue-100 transition-all"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3 flex-1">
                                {getNotificationIcon(notification)}
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-600 mt-1">
                                    {notification.description}
                                  </p>
                                  {/* {notification.eventNo && (
                                    <p className="text-xs text-gray-700 mt-1">Event: {notification.eventNo}</p>
                                  )} */}
                                  {notification.changeTitle && (
                                    <p className="text-xs text-gray-700 mt-1">Change title: {notification.changeTitle}</p>
                                  )}
                                  <p className="text-xs text-gray-500 mt-2">
                                    {formatTime(notification.createdAt)}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={(e) => handleClearInfo(notification.id, e)}
                                className="ml-2 text-gray-400 hover:text-gray-600 shrink-0"
                                title="Clear notification"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* VIEWED INFO NOTIFICATIONS */}
                  {viewedInfoNotifications.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-600 mb-2">
                        Viewed Info ({viewedInfoNotifications.length})
                      </h3>
                      <div className="space-y-2">
                        {viewedInfoNotifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            className="p-3 border border-gray-200 rounded-lg bg-gray-50 cursor-pointer hover:bg-gray-100 transition-all"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3 flex-1">
                                {getNotificationIcon(notification)}
                                <div className="flex-1">
                                  <p className="text-sm text-gray-800">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {notification.description}
                                  </p>
                                  {/* {notification.eventNo && (
                                    <p className="text-xs text-gray-700 mt-1">Event: {notification.eventNo}</p>
                                  )} */}
                                  <p className="text-xs text-gray-400 mt-2">
                                    {formatTime(notification.createdAt)}
                                    {notification.viewedAt && ` • Viewed ${formatTime(notification.viewedAt)}`}
                                  </p>
                                </div>
                              </div>
                              <button
                                onClick={(e) => handleClearInfo(notification.id, e)}
                                className="ml-2 text-gray-400 hover:text-gray-600 shrink-0"
                                title="Clear notification"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* FIXED FOOTER (only shows if scrolled to bottom) */}
            {notifications.length > 5 && (
              <div className="sticky bottom-0 border-t bg-white/95 backdrop-blur-sm p-3 shrink-0">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    {notifications.length} total notifications
                  </span>
                  <div className="flex gap-2">
                    {unviewedInfoCount > 0 && (
                      <button
                        onClick={handleMarkAllInfoAsViewed}
                        className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        Mark All Viewed
                      </button>
                    )}
                    {notifications.filter(n => !n.requiresAction).length > 0 && (
                      <button
                        onClick={handleClearAllInfo}
                        className="px-3 py-1 text-sm text-red-600 hover:text-red-800 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Clear All Info
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationControl;