import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function MainLayout() {
  return (
    <div className="h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex h-screen flex-col overflow-hidden pl-0 md:pl-52">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
