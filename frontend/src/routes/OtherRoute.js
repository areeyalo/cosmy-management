import NotFound from "../pages/error/NotFound";
const OtherRoutes = {
  path: "/",
  errorElement: <NotFound />,
  children: [
    {
      path: "*",
      element: <NotFound />,
    },
  ],
};

export default OtherRoutes;
