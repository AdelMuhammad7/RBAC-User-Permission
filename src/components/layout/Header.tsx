import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { getMe } from "@/slices/authSlice";

import { useEffect } from "react";
import { IoNotifications } from "react-icons/io5";

function Header() {
  const dispatch = useAppDispatch();
  const { userMe } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getMe());
  }, [dispatch]);

  return (
    <header className="px-7 py-3 border-b flex items-center justify-between bg-secondary">
      <p className="text-[24px]">System Permissions</p>

      <div className="flex justify-center items-center gap-5">
        <IoNotifications className="text-[18px]" />
        <p> {userMe?.username} </p>
      </div>
    </header>
  );
}

export default Header;
