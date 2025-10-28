// src/components/forum/ForumThreadView.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Users,
  MessageSquare,
  User as UserIcon,
  X,
  AlertCircle,
  RefreshCw,
  Plus,
  Hash,
  Mail,
  Activity,
} from "lucide-react";
import { motion } from "framer-motion";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import ForumSidebar from "./ForumSidebar";
import ThreadCard from "./ThreadCard";
import ThreadComposer from "./ThreadComposer";
import { useAuth } from "../../hooks/useAuth";
import { useUserGroups } from "../../hooks/useUserGroups";
import { fetchGroupThreads } from "../../components/services/forumapi";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useWebSocket } from "../../hooks/useWebSocket";

export default function ForumThreadView({ groupId: propGroupId, isInDrawer = false, setForumDrawerOpen }) {
  const { groupId: urlGroupId } = useParams();
  const finalGroupId = propGroupId || urlGroupId;
  const { user } = useAuth();
  const { groups, isLoading: groupsLoading } = useUserGroups(user?.email);
  const [threads, setThreads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(Date.now());
  const [isTyping, setIsTyping] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const typingTimeoutRef = useRef(null);

  // Scroll refs
  const threadsContainerRef = useRef(null);
  const sentinelRef = useRef(null);
  const isUserNearBottomRef = useRef(true);

  const handleTypingStart = () => {
    setIsTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
  };

  const handleTypingEnd = () => {
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1000);
  };

  const loadThreads = useCallback(async () => {
    if (!finalGroupId || !user?.email) return;
    try {
      const data = await fetchGroupThreads(finalGroupId);
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        : [];
      setThreads(sorted);
      setLastFetched(Date.now());
    } catch (err) {
      setError("Failed to load discussions.");
    }
  }, [finalGroupId, user?.email]);

  const handleRealTimeMessage = useCallback((chatMessage) => {
    if (chatMessage.type === 'CHAT') {
      const realThread = {
        id: chatMessage.threadId,
        content: chatMessage.content,
        createdBy: chatMessage.sender,
        createdAt: chatMessage.timestamp,
        messageType: chatMessage.messageType || 'TEXT',
        attachments: chatMessage.attachments || [],
        sent: true,
      };

      setThreads((prev) => {
        // ✅ Remove optimistic version by content + sender
        const filtered = prev.filter(t => {
          if (t.optimistic && t.content === realThread.content && t.createdBy === realThread.createdBy) {
            return false;
          }
          return t.id !== realThread.id;
        });
        return [...filtered, realThread];
      });
      setLastFetched(Date.now());
    } else if (chatMessage.type === 'ERROR') {
      setError(chatMessage.content);
      setTimeout(() => setError(null), 5000);
    }
  }, []);

  const { sendMessage: sendWebSocketMessage, connected: wsConnectedState } = useWebSocket(
    finalGroupId,
    handleRealTimeMessage
  );

  useEffect(() => {
    setWsConnected(wsConnectedState);
  }, [wsConnectedState]);

  useEffect(() => {
    if (!finalGroupId || !user?.email) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    loadThreads().finally(() => setIsLoading(false));
  }, [loadThreads, finalGroupId, user?.email]);

  // 🔄 Auto-scroll logic (invisible)
  useEffect(() => {
    const container = threadsContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isUserNearBottomRef.current = entry.isIntersecting;
      },
      { root: container, threshold: 1.0 }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isUserNearBottomRef.current && threadsContainerRef.current) {
      threadsContainerRef.current.scrollTop = threadsContainerRef.current.scrollHeight;
    }
  }, [threads]);

  const handleNewThread = (newThread) => {
    const optimisticThread = {
      ...newThread,
      id: `optimistic-${Date.now()}`,
      createdAt: new Date().toISOString(),
      optimistic: true,
    };
    setThreads((prev) => [...prev, optimisticThread]);
    setLastFetched(Date.now());

    const messageData = {
      content: newThread.content,
      sender: user?.email || "anonymous@example.com",
      groupId: finalGroupId,
      messageType: newThread.messageType,
      attachments: newThread.attachments,
    };

    const sentViaWS = sendWebSocketMessage(messageData);
    if (!sentViaWS) {
      axios
        .post(`https://qsutrarmsclm.hub.swajyot.co.in:8441/api/forum/groups/${finalGroupId}/threads`, {
          title: newThread.title,
          content: newThread.content,
          createdBy: user?.email || "anonymous@example.com",
          messageType: newThread.messageType,
          attachments: newThread.attachments,
        })
        .then((res) => {
          setThreads((prev) =>
            prev
              .filter(t => !(t.optimistic && t.content === newThread.content && t.createdBy === newThread.createdBy))
              .concat(res.data)
          );
        })
        .catch((err) => {
          setError("Failed to send message");
          setThreads((prev) =>
            prev.map(t =>
              t.optimistic && t.content === newThread.content ? { ...t, failed: true } : t
            )
          );
        });
    }
  };

  const currentGroup = Array.isArray(groups)
    ? groups.find((g) => g.groupId === finalGroupId)
    : null;

  const refreshThreads = () => {
    setIsLoading(true);
    setError(null);
    loadThreads().finally(() => setIsLoading(false));
  };

  const retrySend = (failedThread) => {
    handleNewThread({
      title: failedThread.title,
      content: failedThread.content,
      createdBy: failedThread.createdBy,
      messageType: failedThread.messageType,
      attachments: failedThread.attachments,
    });
    setThreads((prev) => prev.filter(t => !(t.optimistic && t.content === failedThread.content)));
  };

  const renderThreads = () => (
    <>
      {threads.map((thread) => {
        const isNew = new Date(thread.createdAt).getTime() > lastFetched - 2000;
        return (
          <motion.div
            key={thread.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`transition-shadow duration-200 ${isNew ? '' : ''}`}
          >
            <ThreadCard thread={thread} currentUser={user} isNew={isNew} onRetry={retrySend} />
          </motion.div>
        );
      })}
      <div ref={sentinelRef} style={{ height: '1px' }} />
    </>
  );

  if (isInDrawer) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="bg-[#00529B] text-white p-5 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2.5">
                <Hash size={22} />
                {currentGroup?.groupName || `Group ${finalGroupId}`}
              </h2>
              <p className="text-indigo-100 text-sm mt-1 flex items-center gap-2">
                <MessageSquare size={15} className="opacity-80" />
                <span className="font-medium">{currentGroup?.meta?.defectCode || "No defect"}</span> •{" "}
                <span>{currentGroup?.meta?.partName || "Unknown part"}</span>
              </p>
            </div>
            <Tippy content="Close discussion">
              <button
                onClick={() => setForumDrawerOpen && setForumDrawerOpen(false)}
                className="p-2 hover:bg-white/20 rounded-full"
                aria-label="Close"
              >
                <X size={22} className="text-white" />
              </button>
            </Tippy>
          </div>
        </div>

       <div className="bg-white px-5 py-2.5 border-b border-gray-200 flex items-center justify-between">
  <div className="flex items-center gap-2.5">
    {/* Profile image or fallback icon */}
    <div
      className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center overflow-hidden cursor-pointer"
      onClick={() => setProfileOpen(v => !v)}
      title="Profile"
    >
      {user?.id ? (
        <img
          src={`/api/users/${user.id}/profile-photo`}
          alt="User Avatar"
          className="w-7 h-7 object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.style.display = 'none';
          }}
        />
      ) : (
        <UserIcon size={14} className="text-indigo-600" />
      )}
    </div>

    {/* Email or "Guest" */}
    <span className="text-sm font-medium text-gray-700 truncate max-w-[140px]">
      {user?.email || "Guest"}
    </span>

    {/* Typing indicator */}
    {isTyping && (
      <span className="flex items-center gap-1 text-xs text-indigo-600 font-medium">
        <Activity size={12} className="animate-pulse" />
        Typing...
      </span>
    )}
  </div>

          <div className="flex items-center gap-2">
            <Tippy content={wsConnected ? "Real-time connected" : "Connecting..."}>
              <div className="flex items-center gap-1 text-xs font-medium">
                <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                {wsConnected ? 'Live' : 'Connecting...'}
              </div>
            </Tippy>
            <Tippy content="Refresh threads">
              <button
                onClick={refreshThreads}
                disabled={isLoading}
                className="p-1.5 text-gray-500 hover:text-indigo-600 disabled:text-gray-300"
              >
                <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
              </button>
            </Tippy>
          </div>
        </div>

        <div
          ref={threadsContainerRef}
          className="flex-1 overflow-y-auto p-5 space-y-4"
          style={{ overflowAnchor: 'none' }}
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <RefreshCw size={32} className="animate-spin mb-4 text-indigo-600" />
              <p className="text-lg font-medium">Loading discussions...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16 text-red-600">
              <AlertCircle size={32} className="mb-4" />
              <p className="text-center text-lg font-medium mb-4">{error}</p>
              <button onClick={refreshThreads} className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 flex items-center gap-2">
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          ) : threads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mb-6">
                <MessageSquare size={48} className="text-indigo-600 opacity-90" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">No discussions yet 🌱</h3>
              <p className="text-gray-600 max-w-xs mb-6">Be the first to start a conversation!</p>
            </div>
          ) : (
            renderThreads()
          )}
        </div>

        <div className="border-t border-gray-200 bg-white p-5">
          <ThreadComposer
            groupId={finalGroupId}
            onThreadCreated={handleNewThread}
            onInputStart={handleTypingStart}
            onInputEnd={handleTypingEnd}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <ForumSidebar groups={groups} isLoading={groupsLoading} />
      <div className="flex-1 flex flex-col">
        <div className="bg-gradient from-indigo-50 via-indigo-100 to-indigo-100 border-b border-gray-200 p-6 shadow-sm">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                <Hash className="text-indigo-600" size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {currentGroup?.groupName || "Discussion Group"}
                </h1>
                <p className="text-gray-600 mt-1 flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare size={16} className="text-indigo-600" />
                    {currentGroup?.meta?.defectCode || "No defect"}
                  </span>
                  •
                  <span>{currentGroup?.meta?.partName || "Unknown part"}</span>
                  <span className="text-xs bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
                    ID: {finalGroupId}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white px-6 py-3 border-b border-gray-200">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                <Mail size={14} className="text-indigo-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">{user?.email || "Not logged in"}</span>
              {isTyping && (
                <span className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
                  <Activity size={14} className="animate-pulse" />
                  You are typing...
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                {wsConnected ? 'Real-time' : 'Connecting...'}
              </div>
              <button
                onClick={refreshThreads}
                disabled={isLoading}
                className="flex items-center gap-2 px-3.5 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-60 transition-colors"
              >
                <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>
        </div>
        <div
          ref={threadsContainerRef}
          className="flex-1 overflow-y-auto p-6"
          style={{ overflowAnchor: 'none' }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-7">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-indigo-100 flex items-center justify-center">
                  <Users size={16} className="text-indigo-600" />
                </div>
                Threads ({threads.length})
              </h2>
            </div>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-600">
                <div className="relative mb-5">
                  <RefreshCw size={36} className="animate-spin text-indigo-600" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3 h-3 bg-indigo-600 rounded-full animate-ping"></div>
                  </div>
                </div>
                <p className="text-xl font-medium">Fetching live discussions...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center max-w-2xl mx-auto">
                <AlertCircle size={32} className="text-red-500 mx-auto mb-4" />
                <p className="text-red-700 font-medium text-lg mb-5">{error}</p>
                <button
                  onClick={refreshThreads}
                  className="px-5 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 inline-flex items-center gap-2"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              </div>
            ) : threads.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm max-w-2xl mx-auto">
                <div className="w-28 h-28 mx-auto mb-6 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl flex items-center justify-center">
                  <MessageSquare size={40} className="text-indigo-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Start the conversation! 🚀</h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  Be the first to share insights or ask questions.
                </p>
                <div className="max-w-md mx-auto">
                  <ThreadComposer
                    groupId={finalGroupId}
                    onThreadCreated={handleNewThread}
                    onInputStart={handleTypingStart}
                    onInputEnd={handleTypingEnd}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {renderThreads()}
              </div>
            )}
          </div>
        </div>
        {threads.length > 0 && (
          <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm p-5 sticky bottom-0 shadow-[0_-4px_12px_-4px_rgba(0,0,0,0.03)]">
            <div className="max-w-4xl mx-auto">
              <ThreadComposer
                groupId={finalGroupId}
                onThreadCreated={handleNewThread}
                onInputStart={handleTypingStart}
                onInputEnd={handleTypingEnd}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}