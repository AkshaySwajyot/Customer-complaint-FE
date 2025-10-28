import { Outlet } from "react-router-dom";
import Navbar from "../../components/Navbar";

export default function Layout({ user, onLogout }) {
  return (
    <Navbar user={user} onLogout={onLogout}>
      <div className="flex flex-col h-screen">
        {/* Main Content Area — Takes Full Width */}
        <main className="flex-1 overflow-y-auto bg-gray-50 shadow-inner px-6 pb-12">
          <Outlet />
        </main>
      </div>
    </Navbar>
  );
}