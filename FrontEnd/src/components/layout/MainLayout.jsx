import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { useAuth } from "../../context/AuthContext";

function MainLayout() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'superAdmin';

  return (
    <div className="h-screen overflow-hidden bg-background">
      {!isSuperAdmin && <Sidebar />}
      <div className={`flex h-screen flex-col overflow-hidden ${!isSuperAdmin ? 'pl-0 md:pl-52' : 'pl-0'}`}>
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
