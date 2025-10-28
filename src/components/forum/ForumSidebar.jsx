// src/components/forum/ForumSidebar.jsx
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Users, Hash, Plus, Search } from "lucide-react";
import { motion } from "framer-motion";

export default function ForumSidebar({ groups = [], isLoading = false }) {
  const location = useLocation();
  const [search, setSearch] = useState("");

  const filteredGroups = groups.filter((group) =>
    group.groupName.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="w-64 bg-gray-50 p-5 h-screen border-r border-gray-200 flex flex-col">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-300 rounded w-32"></div>
          <div className="h-10 bg-gray-200 rounded-lg"></div>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 bg-gray-50 p-5 h-screen border-r border-gray-200 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
          <Users className="w-5 h-5 text-indigo-600" />
        </div>
        <h3 className="font-bold text-gray-800 text-lg">Your Groups</h3>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="w-4 h-4 text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Search groups..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
        />
      </div>

      {/* Groups List */}
      <ul className="space-y-2 flex-1">
        {filteredGroups.length === 0 ? (
          <motion.li
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-gray-500 italic py-8 text-center"
          >
            No groups found
          </motion.li>
        ) : (
          filteredGroups.map((group) => {
            const isActive = location.pathname.includes(group.groupId);
            return (
              <motion.li
                key={group.groupId}
                whileHover={{ x: 4 }}
                className="transition-transform duration-200"
              >
                <Link
                  to={`/forum/${group.groupId}`}
                  className={`block p-3.5 rounded-xl border transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-300 shadow-sm text-indigo-800 ring-1 ring-indigo-200"
                      : "bg-white border-gray-200 hover:border-indigo-300 hover:shadow-md text-gray-700"
                  }`}
                >
                  <div className="font-semibold text-sm truncate flex items-center gap-2">
                    <Hash className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{group.groupName}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between items-center text-xs">
                    <span className="text-gray-500 truncate max-w-[120px]">
                      {group.meta?.partName || "No part"}
                    </span>
                    {group.memberCount !== undefined && (
                      <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                        {group.memberCount}
                      </span>
                    )}
                  </div>
                  
                </Link>
              </motion.li>
            );
          })
        )}
      </ul>

      {/* Optional: Add Group Button (commented for now) */}
      
      <button className="mt-4 w-full py-2.5 bg-indigo-600 text-white rounded-xl flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm hover:shadow-md">
        <Plus size={16} />
        <span className="text-sm font-medium">New Group</span>
      </button>
     
    </div>
  );
}