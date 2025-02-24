import { lazy } from "react";
import MinimalLayout from "../layout/MinimalLayout";
import Loadable from "../components/third-party/Loadable";

//render - login
const AuthLogin = Loadable(lazy(() => import("../pages/authentication/login")));

const LoginRoutes = {
  path: "/",
  element: <MinimalLayout />,
  children: [
    {
      path: "/",
      element: <AuthLogin />,
    },
    {
      path: "/login",
      element: <AuthLogin />,
    },
  ],
};

export default LoginRoutes;
