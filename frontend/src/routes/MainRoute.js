import { lazy } from "react";
import Loadable from "../components/third-party/Loadable";
import NavbarContent from "../layout/Header/HeaderContent/NavbarContent";
import ProfilePage from "../pages/Profile";
import UsersSetting from "../pages/setting/users/twcusers/UsersSetting";
import DiscountRate from "../pages/setting/products/discount/DiscountRate";
import Company from "../pages/Company/Company";
import Customer from "../pages/Customer/Customer";
import Contract from "../pages/Contract/Contract";
import Dashboard from "../pages/Dashboard/Dashboard";
import ColorHex from "../pages/setting/products/ColorHex/ColorHex";
import ProductQuantityCheck from "../pages/product-quantity-check/ProductQuantityCheck";
import ProductQuantityCheckDetail from "../pages/product-quantity-check/ProductQuantityCheckDetail";
import CalculateDiscountRate from "../pages/calculate-discount-rate/CalculateDiscountRate";
import CalculateDiscountRateDetail from "../pages/calculate-discount-rate/CalculateDiscountRateDetail";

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
      path: "product-quantity-check",
      element: <ProductQuantityCheck/>
    },
    {
      path: "product-quantity-check/detail/:orderNo",
      element: <ProductQuantityCheckDetail/>
    },
    {
      path: "calculate-discount-rate",
      element: <CalculateDiscountRate/>
    },
    {
      path: "calculate-discount-rate/detail/:orderNo",
      element: <CalculateDiscountRateDetail/>
    },
  ],
};

export default MainRoutes;
