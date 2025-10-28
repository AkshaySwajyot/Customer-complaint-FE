// src/pages/PADashboard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import Navbar from '../Navbar';

const PADashboard = ({ user, onLogout }) => {
  const card = {
    title: 'Process Audit',
    category: 'AUDIT',
    department: 'Quality Assurance',
    status: 'Unknown',
    priority: 'Normal',
    icon: <FileText className="w-10 h-10 text-gray-600" />,
    link: '/forms/internal-audit',
    buttonText: 'Check-In'
  };

  return (
    <Navbar user={user} onLogout={onLogout}>
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                {card.icon}
              </div>
              <div className="flex flex-col gap-1">
                <span className="px-2 py-1 text-xs bg-gray-100 rounded-full">Unknown</span>
                <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-full">Normal</span>
              </div>
            </div>

            <div className="mb-4">
              <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full mr-2">
                {card.category}
              </span>
              <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                {card.department}
              </span>
            </div>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">{card.title}</h2>

            <hr className="my-4 border-gray-200" />

            <Link
              to={card.link}
              className="w-full block py-3 px-4 bg-gradient-to-r from-blue-100 to-purple-100 text-center rounded-lg font-medium text-gray-800 hover:from-blue-200 hover:to-purple-200 transition-colors"
            >
              {card.buttonText} <span className="ml-1">→</span>
            </Link>
          </div>
        </div>
      </div>
    </Navbar>
  );
};

export default PADashboard;