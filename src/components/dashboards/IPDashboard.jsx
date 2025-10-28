// src/pages/IPDashboard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Box, FileCheck } from 'lucide-react';
import Navbar from '../Navbar';

const IPDashboard = ({ user, onLogout }) => {
  const cards = [
    {
      id: 'poe',
      title: 'POE ENCAPSULATION',
      description: 'Create or review poe encapsulation',
      icon: <ClipboardList className="w-8 h-8 text-blue-600" />,
      link: '/dashboard/renewsys'
    },
    {
      id: 'epe',
      title: 'EPE ENCAPSULATION',
      description: 'Create or review epe encapsulation',
      icon: <Box className="w-8 h-8 text-blue-600" />,
      link: '/dashboard/renewsys'
    },
    {
      id: 'backsheet',
      title: 'BACK SHEET INSPECTION',
      description: 'Create or review back sheet inspection',
      icon: <FileCheck className="w-8 h-8 text-blue-600" />,
      link: '/dashboard/renewsys'
    }
  ];

  return (
    <Navbar user={user} onLogout={onLogout}>
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800">Inspection Dashboardd</h1>
            <p className="text-gray-500 mt-1">Select a form type to begin.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map(card => (
              <Link
                key={card.id}
                to={card.link}
                className="block p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow border border-gray-100"
              >
                <div className="flex flex-col items-center justify-center space-y-4">
                  {card.icon}
                  <h3 className="font-semibold text-gray-800 text-center">{card.title}</h3>
                  <p className="text-sm text-gray-500 text-center">{card.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Navbar>
  );
};

export default IPDashboard;