import { lazy } from "react";
import Loadable from "../components/third-party/Loadable";
import NavbarContent from "../layout/Header/HeaderContent/NavbarContent";
import ProfilePage from "../pages/Profile";
import UsersSetting from "../pages/setting/users/twcusers/UsersSetting";
import DiscountRate from "../pages/setting/products/discount/DiscountRate";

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
    {
      path: "setting/users",
      element: <UsersSetting/>,
    },
    {
      path: "setting/discount",
      element: <DiscountRate/>
    },
  ],
};

export default MainRoutes;
