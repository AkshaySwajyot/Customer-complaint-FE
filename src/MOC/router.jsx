import { createBrowserRouter } from "react-router-dom";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import MOCInitiate from "./pages/MOCInitiate";
import MOCReview from "./pages/MOCReview";
import MOCApproval from "./pages/MOCApproval";
import MOCExecution from "./pages/MOCExecution";
import MOCVerification from "./pages/MOCVerification";
import MOCTracking from "./pages/MOCTracking";
import AnnexureLanding from "./pages/AnnexureLanding";
import RequireAnnexureAccess from "./auth/RequireAnnexureAccess";
import ProtectedRoute from "./auth/ProtectedRoute";
import NotFound from "./pages/NotFound"; // ✅ import NotFound
// Remove internal Login from MOC usage; main app handles auth
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import AnnexureSubmissions from "./pages/AnnexureSubmissions";

export default createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "profile", element: <Profile /> },
      { path: "superadmin", element: <SuperAdminDashboard /> },
      { path: "admin", element: <AdminDashboard /> },
      { path: "moc/initiate", element: <MOCInitiate /> },
      { path: "moc/review/:id", element: <MOCReview /> },
      { path: "moc/approval/:id", element: <MOCApproval /> },
      { path: "moc/execution/:id", element: <MOCExecution /> },
      { path: "moc/verification/:id", element: <MOCVerification /> },
      { path: "moc/tracking", element: <MOCTracking /> },
      { path: "annexure", element: (
        <RequireAnnexureAccess>
          <AnnexureLanding />
        </RequireAnnexureAccess>
      ) },         
      { path: "annexure/:id", element: (
        <RequireAnnexureAccess>
          <AnnexureLanding />
        </RequireAnnexureAccess>
      ) },
      { path: "annexure-submissions", element: (
        <RequireAnnexureAccess>
          <AnnexureSubmissions />
        </RequireAnnexureAccess>
      ) },     
      { path: "*", element: <NotFound /> }, // ✅ catch-all route
    ],
  },
  // Login route disabled since main app handles authentication
]);
