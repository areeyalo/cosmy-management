import { lazy } from "react";
import Loadable from "../components/third-party/Loadable";
import NavbarContent from "../layout/Header/HeaderContent/NavbarContent";
import ProfilePage from "../pages/profile";
import UsersSetting from "../pages/setting/users/twcusers/UsersSetting";
import DiscountRate from "../pages/setting/products/discount/DiscountRate";
import Company from "../pages/Company/Company";
import Customer from "../pages/Customer/Customer";
import Contract from "../pages/Contract/Contract";
import Dashboard from "../pages/Dashboard/Dashboard";
import ColorHex from "../pages/setting/products/ColorHex/ColorHex";
import TrackStatus from "../pages/trackStatus";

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
    {
      path: "setting/users",
      element: <UsersSetting />,
    },
    {
      path: "setting/discount",
      element: <DiscountRate />
    },
    {
      path: "setting/colorHex",
      element: <ColorHex />
    },
    {
      path: "company/companys",
      element: <Company />
    },
    {
      path: "company/customer",
      element: <Customer />
    },
    {
      path: "company/contract",
      element: <Contract />
    },
    {
      path: "dashboard",
      element: <Dashboard/>
    },
    {
      path: "trackstatus",
      element: <TrackStatus/>
    },
  ],
};

export default MainRoutes;
