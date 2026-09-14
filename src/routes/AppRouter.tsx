import AppLayout from "@/AppLayout";
import Category from "@/pages/Category/Category";
import Dashboard from "@/pages/Dashboard/Dashboard";
import Login from "@/pages/Login/Login";
import Product from "@/pages/Product/Product";
import Role from "@/pages/Roles/Role";
import Setting from "@/pages/Settings/Setting";
import User from "@/pages/User/User";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Error from "./Error";
import UserDetails from "@/pages/User/UserDetails";

const router = createBrowserRouter([
  { path: "login", element: <Login /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    errorElement: <Error />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "categories", element: <Category /> },
      { path: "products", element: <Product /> },
      { path: "users", element: <User /> },
      { path: "users/:id", element: <UserDetails /> },
      { path: "roles", element: <Role /> },
      { path: "settings", element: <Setting /> },
    ],
  },
]);

function AppRouter() {
  return <RouterProvider router={router} />;
}

export default AppRouter;
