import { lazy } from "react";
import MinimalLayout from "../layout/MinimalLayout";
import LoginPage from "../pages/authentication/login";
import RegisterPage from "../pages/authentication/register";
import Loadable from "../components/third-party/Loadable";

//render - login
const AuthLogin = Loadable(lazy(() => import("../pages/authentication/login")));
const AuthRegister = Loadable(
  lazy(() => import("../pages/authentication/register"))
);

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
    {
      path: "/register",
      element: <AuthRegister />,
    },
  ],
};

export default LoginRoutes;
