import { lazy } from "react";
import Loadable from "../components/third-party/Loadable";
import NavbarContent from "../layout/Header/HeaderContent/NavbarContent";
import ProfilePage from "../pages/Profile";
import UsersSetting from "../pages/setting/users/twcusers/UsersSetting";
import DiscountRate from "../pages/setting/products/Discount/DiscountRate";
import Company from "../pages/Company/Company";
import Customer from "../pages/Customer/Customer";
import Contract from "../pages/Contract/Contract";
import Dashboard from "../pages/Dashboard/Dashboard";
import ColorHex from "../pages/setting/products/ColorHex/ColorHex";
import ProductDesc from "../pages/setting/products/ProductDesc/ProductDesc";
import ProductImage from "../pages/setting/products/ProductImage/ProductImage";
import ProductAddImage from "../pages/setting/products/ProductImage/ProductAddImage";
import TrackStatus from "../pages/TrackStatus/trackStatus";
import ProductQuantityCheck from "../pages/Orders/CheckStock/ProductQuantityCheck";
import ProductQuantityCheckDetail from "../pages/Orders/CheckStock/ProductQuantityCheckDetail";
import CalculateDiscountRate from "../pages/Orders/CalDiscount/CalculateDiscountRate";
import CalculateDiscountRateDetail from "../pages/Orders/CalDiscount/CalculateDiscountRateDetail";
import CreateSalesOrders from "../pages/Orders/SaleOrders/CreateSalesOrders";
import CreateSalesOrdersDetail from "../pages/Orders/SaleOrders/CreateSalesOrderDetail";
import ApproveOrders from "../pages/Orders/ApproveOrders/ApproveOrders";
import ApproveOrderDetail from "../pages/Orders/ApproveOrders/ApproveOrderDetail"
import Report from "../pages/Orders/Reports/Report";
import TrackStatusDetail from "../pages/TrackStatus/TrackStatusDetail";
import ColorUsage from "../pages/setting/products/ColorUsage/ColorUsage";
import SetColorUsage from "../pages/setting/products/ColorUsage/SetColorUsage";
import DocFlowUpdateOrders from "../pages/Orders/DocFlow/DocFlowUpdateOrders";
import DocFlowUpdateOrdersDetail from "../pages/Orders/DocFlow/DocFlowUpdateOrderDetail";
import PrintPackingList from "../pages/Orders/PrintPackingList/PrintPackingList";
import ExportExcelRebate from "../pages/Orders/ExportExcel/ExportExcelRebate";
import Business from "../pages/setting/Business/BusinessSetting";

const MainPageDefault = Loadable(lazy(() => import("../pages/main")));

const MainRoutes = {
  path: "/",
  element: <NavbarContent />,
  children: [
    {
      path: "main",
      element: <TrackStatus />,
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
      path: "setting/discounts",
      element: <DiscountRate />
    },
    {
      path: "setting/products",
      element: <ProductDesc />
    },
    {
      path: "setting/productImage",
      element: <ProductImage />
    },
    {
      path: "setting/productImage/:productId/:productName",
      element: <ProductAddImage />
    },
    {
      path: "setting/colorHex",
      element: <ColorHex />
    },
    {
      path: "setting/companys",
      element: <Company />
    },
    {
      path: "setting/customers",
      element: <Customer />
    },
    {
      path: "setting/contracts",
      element: <Contract />
    },
    {
      path: "dashboard",
      element: <Dashboard />
    },
    {
      path: "order/trackstatus",
      element: <TrackStatus />
    },
    {
      path: "order/trackstatus/detail/:orderNo/step/:stepId",
      element: <TrackStatusDetail />,
    },
    {
      path: "order/quantity-check",
      element: <ProductQuantityCheck />
    },
    {
      path: "order/quantity-check/detail/:orderNo",
      element: <ProductQuantityCheckDetail />
    },
    {
      path: "order/calculate-discount",
      element: <CalculateDiscountRate />
    },
    {
      path: "order/calculate-discount/detail/:orderNo",
      element: <CalculateDiscountRateDetail />
    },
    {
      path: "order/create-sales-order",
      element: <CreateSalesOrders />
    },
    {
      path: "order/create-sales-order/step/:stepId/detail/:orderNo",
      element: <CreateSalesOrdersDetail />
    },
    {
      path: "order/docflow",
      element: <DocFlowUpdateOrders />
    },
    {
      path: "order/docflow/detail/:orderNo",
      element: <DocFlowUpdateOrdersDetail />
    },
    {
      path: "/order/approve-order",
      element: <ApproveOrders />
    },
    {
      path: "/order/printpackinglist",
      element: <PrintPackingList />
    },
     {
      path: "/order/exportexcel",
      element: <ExportExcelRebate/>
    },

    {
      path: "/order/approve-order/detail/:orderNo",
      element: <ApproveOrderDetail />
    },
    {
      path: "/order/report",
      element: <Report />
    },
    {
      path: "setting/color",
      element: <ColorUsage />
    },
    {
      path: "setting/color/:productId/:productName",
      element: <SetColorUsage />
    },
    {
      path: "setting/business",
      element: <Business />
    },
  ],
};

export default MainRoutes;
