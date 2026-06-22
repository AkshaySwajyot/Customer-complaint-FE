import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, FileText, Users, BarChart3, CheckCircle, Clock } from 'lucide-react';
import { getRoleDisplayName } from '../utils/roleUtils';

const MainDashboard = ({ user }) => {
  const navigate = useNavigate();

  const cards = [
    {
      id: 1,
      title: '8D Problem Solving',
      description: '8D methodology for problem solving and corrective actions',
      icon: <AlertTriangle className="h-10 w-10 text-blue-600" />,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      route: '/forms/8d',
      stats: {
        total: '24',
        open: '8',
        resolved: '16'
      }
    },
    {
      id: 2,
      title: 'Customer Complaint Management',
      description: 'Register, track, and resolve customer complaints',
      icon: <FileText className="h-10 w-10 text-green-600" />,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      route: '/customer/dashboard',
      stats: {
        total: '48',
        open: '12',
        resolved: '36'
      }
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 mt-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome, {user?.name || 'User'}
            </h1>
            <p className="text-gray-600">
              Quality Management System Dashboard
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-gray-500">Role</div>
              <div className="font-semibold text-gray-900">
                {getRoleDisplayName(user?.role)}
              </div>
            </div>
            <div className="h-10 w-px bg-gray-300"></div>
            
          </div>
        </div>
      </div>

      

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Issues</p>
              <p className="text-2xl font-bold text-gray-900">72</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Open Issues</p>
              <p className="text-2xl font-bold text-gray-900">20</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resolved Today</p>
              <p className="text-2xl font-bold text-gray-900">8</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg. Resolution Time</p>
              <p className="text-2xl font-bold text-gray-900">4.2 days</p>
            </div>
            <Clock className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Main Cards Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Select Module</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`${card.bgColor} border ${card.borderColor} rounded-2xl p-8 cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative overflow-hidden group`}
              onClick={() => navigate(card.route)}
            >
              {/* Decorative element */}
              <div className="absolute -top-10 -right-10 w-32 h-32 opacity-10 group-hover:opacity-20 transition-opacity">
                <div className="w-full h-full rounded-full bg-gray-900"></div>
              </div>

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    {card.icon}
                  </div>
                  <span className="text-xs font-medium px-3 py-1 bg-white rounded-full border border-gray-200">
                    {user?.role === 'engineer' ? 'Create/Edit' : 'View/Approve'}
                  </span>
                </div>

                <h3 className={`text-2xl font-bold ${card.textColor} mb-3`}>
                  {card.title}
                </h3>
                <p className="text-gray-600 mb-6">
                  {card.description}
                </p>

                {/* Stats */}
                <div className="flex items-center space-x-6 mb-6">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900">{card.stats.total}</div>
                    <div className="text-xs text-gray-500">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-orange-600">{card.stats.open}</div>
                    <div className="text-xs text-gray-500">Open</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-green-600">{card.stats.resolved}</div>
                    <div className="text-xs text-gray-500">Resolved</div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-500">
                    Click to access →
                  </div>
                  <div className={`px-4 py-2 ${card.textColor.replace('text-', 'bg-').replace('-700', '-100')} rounded-lg text-sm font-medium`}>
                    {user?.role === 'engineer' ? 'Create New' : 'View Reports'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Role-specific Features */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Your Permissions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Quality Engineer</div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Create new 8D reports</li>
              <li>• Register customer complaints</li>
              <li>• Update case status</li>
              <li>• Add corrective actions</li>
            </ul>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Quality HOD</div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Review and approve 8D reports</li>
              <li>• Monitor complaint resolution</li>
              <li>• View analytics and reports</li>
              <li>• Escalate critical issues</li>
            </ul>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-900 mb-2">Quality Manager</div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Final approval on all cases</li>
              <li>• Access to all reports</li>
              <li>• Performance analytics</li>
              <li>• Team management</li>
            </ul>
          </div>
        </div>
      </div>

     

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-gray-200 text-center">
        <p className="text-sm text-gray-500">
          Quality Management System • v2.5 • Last updated: {new Date().toLocaleDateString()}
        </p>
        <div className="mt-2 flex justify-center space-x-6 text-xs text-gray-400">
          <span>Logged in as: {user?.username || 'N/A'}</span>
          <span>•</span>
          <span>Session: Active</span>
          <span>•</span>
          <span>Version: 2.5.1</span>
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;