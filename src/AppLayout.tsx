import { Outlet } from "react-router-dom";
import SideBar from "./components/layout/SideBar";
import Header from "./components/layout/Header";

function AppLayout() {
  return (
    <main className="grid grid-cols-12">
      <div className="col-span-2 border-e">
        <SideBar />
      </div>
      <div className="col-span-10">
        <Header />
        <div className="p-7">
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default AppLayout;
