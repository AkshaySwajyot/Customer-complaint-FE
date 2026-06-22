import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../ProtectedRoute';
import Navbar from '../Navbar';
import LoginForm from '../LoginForm';
import MainDashboard from '../dashboards/MainDashboard';
import LandingPage1 from '../../pages/LandingPage1';
import EightDLanding from '../EightDLanding';
import CustomerDashboard from '../dashboards/CustomerDashboard';
import CustomerAssessment from '../forms/customer/CustomerAssessment';
import CustomerSatisfaction from '../forms/customer/CustomerSatisfaction';
import CustomerReturn from '../forms/customer/CustomerReturn';
import CustomerComplaint from '../forms/customer/CustomerComplaint';
import MasterDashboard from '../dashboards/MasterDashboard';
import { getDashboardPath } from '../utils/roleUtils';


import AssessmentDashboard from '../forms/customer/AssessmentDashboard';
import ComplaintDashboard from '../forms/customer/ComplaintDashboard';
import ReturnDashboard from '../forms/customer/ReturnDashboard';
import SatisfactionDashboard from '../forms/customer/SatisfactionDashboard';
import CFTDashboard from '../dashboards/CFTDashboard';

import AssessmentPreview from '../forms/customer/previews/AssessmentPreview';
import ComplaintPreview from '../forms/customer/previews/ComplaintPreview';
import ReturnPreview from '../forms/customer/previews/ReturnPreview';
import SatisfactionPreview from '../forms/customer/previews/SatisfactionPreview';


const AppRouter = () => {
  const { user, isAuthenticated, logout, loading, login } = useAuth();

  // Debug logging
  console.log('🔍 [AppRouter] Auth state:', {
    user,
    isAuthenticated,
    loading,
    localStorageUser: localStorage.getItem('user'),
    hasLoginFunction: !!login
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes - Login Page */}
       <Route 
        path="/" 
        element={
          !isAuthenticated ? (
            <LoginForm onLogin={(userData) => {
              console.log('🚀 [AppRouter] LoginForm callback received user:', userData);
              
              // Validate userData
              if (!userData || !userData.role) {
                console.error('❌ [AppRouter] Invalid user data received:', userData);
                return;
              }
              
              // Normalize role to handle backend typos
              const normalizedUserData = {
                ...userData,
                role: userData.role.toUpperCase().replace('QUAlITY', 'QUALITY')
              };
              
              console.log('✅ [AppRouter] Calling authContext.login with:', normalizedUserData);
              
              // Call the login function from AuthContext
              login(normalizedUserData);
            }} />
          ) : (
            // ✅ FIXED: Use the existing getDashboardPath function
            <Navigate to={getDashboardPath(user)} replace />
          )
        } 
      />

<Route 
      path="/cft/dashboard" 
      element={
        <ProtectedRoute>
           <Navbar user={user} onLogout={logout}>

          <CFTDashboard user={user} />
          </Navbar>
        </ProtectedRoute>
      } 
    />
      

      {/* Main Dashboard - For all 3 roles */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <MainDashboard user={user} />
            </Navbar>
          </ProtectedRoute>
        }
      />

     

      {/* 8D Problem Solving Routes */}
      <Route
        path="/forms/8d"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <div className="flex flex-col h-screen">
                <main className="flex-1 overflow-y-auto bg-gray-50 px-6 pb-12">
                  <LandingPage1 />
                </main>
              </div>
            </Navbar>
          </ProtectedRoute>
        }
      />



{/* Customer Forms Routes */}
<Route
  path="/customer/satisfaction"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerSatisfaction user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>

{/* Public Customer Satisfaction Form (No authentication) */}
<Route
  path="/satisfaction/:token"
  element={<CustomerSatisfaction isPublic={true} />}
/>

{/* Catch-all route */}
<Route 
  path="*" 
  element={
    isAuthenticated ? (
      <Navigate to="/dashboard" replace />
    ) : (
      <Navigate to="/" replace />
    )
  } 
/>


      <Route
        path="/eightdflow"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <EightDLanding />
            </Navbar>
          </ProtectedRoute>
        }
      />

      {/* Customer Forms Routes */}
      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <CustomerDashboard user={user} />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/assessment"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <CustomerAssessment user={user} />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/satisfaction"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <CustomerSatisfaction user={user} />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/return"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <CustomerReturn user={user} />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/complaint"
        element={
          <ProtectedRoute>
            <Navbar user={user} onLogout={logout}>
              <CustomerComplaint user={user} />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
  path="/customer/dashboard"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerDashboard user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>

{/* Assessment Routes */}
<Route
  path="/customer/assessment/dashboard"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <AssessmentDashboard user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/assessment/preview/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <AssessmentPreview user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/assessment/new"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerAssessment user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/assessment/edit/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerAssessment user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>

{/* Complaint Routes */}
<Route
  path="/customer/complaint/dashboard"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <ComplaintDashboard user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/complaint/preview/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <ComplaintPreview user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/complaint/new"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerComplaint user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/complaint/edit/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerComplaint user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>

{/* Return Routes */}
<Route
  path="/customer/return/dashboard"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <ReturnDashboard user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/return/preview/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <ReturnPreview user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/return/new"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerReturn user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/return/edit/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerReturn user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>

{/* Satisfaction Routes */}
<Route
  path="/customer/satisfaction/dashboard"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <SatisfactionDashboard user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/satisfaction/preview/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <SatisfactionPreview user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/satisfaction/new"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerSatisfaction user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>
<Route
  path="/customer/satisfaction/edit/:id"
  element={
    <ProtectedRoute>
      <Navbar user={user} onLogout={logout}>
        <CustomerSatisfaction user={user} />
      </Navbar>
    </ProtectedRoute>
  }
/>

      {/* Legacy Routes (for compatibility) */}
      <Route
        path="/master"
        element={
          <ProtectedRoute>
            <MasterDashboard user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      {/* Catch-all route */}
      <Route 
        path="*" 
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/" replace />
          )
        } 
      />
    </Routes>
  );
};

export default AppRouter;