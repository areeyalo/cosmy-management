import { lazy } from "react";
import Loadable from "../components/third-party/Loadable";
import MainPage from "../pages/Main";
import NavbarContent from "../layout/Header/HeaderContent/NavbarContent";
import ProfilePage from "../pages/Profile";
import LoginPage from "../pages/authentication/Login";
import MinimalLayout from "../layout/MinimalLayout";
import DashboardLayout from "../layout/Dashboard";

const MainPageDefault = Loadable(lazy(() => import("../pages/Main")));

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
