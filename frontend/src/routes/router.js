import React from "react";
import { createBrowserRouter, useRouteError } from "react-router-dom";
import MainRoutes from "./MainRoute";
import LoginRoutes from "./LoginRoutes";

function ErrorPage() {
  const error = useRouteError();
  return (
    <h1 className="title">
      Error Page : ({error.status} / {error.statusText})
    </h1>
  );
}
const router = createBrowserRouter([LoginRoutes, MainRoutes], {
  basename: "/",
});
// process.env.REACT_APP_BASE_NAME
export default router;
