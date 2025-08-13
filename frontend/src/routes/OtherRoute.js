import NotFound from "../pages/Error/NotFound";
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
