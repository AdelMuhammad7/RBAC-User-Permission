import { RiSecurePaymentFill } from "react-icons/ri";
import { MdOutlineDashboard } from "react-icons/md";
import { IoSettings } from "react-icons/io5";
import { MdOutlineProductionQuantityLimits } from "react-icons/md";
import { FaUsers } from "react-icons/fa";
import { MdOutlineCategory } from "react-icons/md";
import { SiAdguard } from "react-icons/si";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../ui/button";
import { useAppDispatch } from "@/hooks/hooks";
import { mainLogout } from "@/slices/authSlice";

function SideBar() {
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();

  const lists = [
    {
      path: "",
      title: "Dashboard",
      icon: <MdOutlineDashboard />,
    },
    {
      path: "categories",
      title: "Categories",
      icon: <MdOutlineCategory />,
    },
    {
      path: "products",
      title: "Products",
      icon: <MdOutlineProductionQuantityLimits />,
    },
    {
      path: "users",
      title: "Users",
      icon: <FaUsers />,
    },
    {
      path: "roles",
      title: "Roles",
      icon: <SiAdguard />,
    },
    {
      path: "settings",
      title: "Settings",
      icon: <IoSettings />,
    },
  ];

  return (
    <div className="bg-secondary min-h-screen">
      {/* Logo */}
      <div className="px-5 py-2 flex justify-center items-center gap-5 border-b">
        <RiSecurePaymentFill className="text-[25px] text-blue-500" />

        <div>
          <p className="text-[18px]">SecureAuth</p>
          <p className="text-[12px] text-muted-foreground">Enterprise RBAC</p>
        </div>
      </div>

      {/* Lists */}
      <nav className="px-5 my-5">
        <ul className="flex flex-col gap-2">
          {lists.map((el) => {
            const isActive =
              el.path === ""
                ? pathname === "/"
                : pathname.startsWith(`/${el.path}`);

            return (
              <li key={el.path || "dashboard"}>
                <Link
                  to={el.path}
                  className={`flex justify-start items-center gap-3 transition-all duration-200 ${
                    isActive &&
                    `bg-muted text-muted-foreground px-3 py-2 rounded-xl`
                  } hover:bg-muted px-3 py-2 rounded-xl`}>
                  <span>{el.icon}</span>
                  <span>{el.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-5 py-2 flex justify-center items-center ">
        <Button
          className="w-full text-white cursor-pointer"
          onClick={() => dispatch(mainLogout())}>
          Logout
        </Button>
      </div>
    </div>
  );
}

export default SideBar;
