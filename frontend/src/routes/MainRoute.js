import { lazy } from "react";
import Loadable from "../components/third-party/Loadable";
import MainPage from "../pages/main";
import NavbarContent from "../layout/Header/HeaderContent/NavbarContent";
import ProfilePage from "../pages/profile";
import LoginPage from "../pages/authentication/login";
import MinimalLayout from "../layout/MinimalLayout";
import DashboardLayout from "../layout/Dashboard";

const MainPageDefault = Loadable(lazy(() => import("../pages/main")));

const MainRoutes = {
  path: "/",
  element: <NavbarContent />,
  children: [
    {
      path: "main",
      element: <MainPageDefault />,
    },
    {
      path: "profile",
      element: <ProfilePage />,
    },
  ],
};

export default MainRoutes;
