import NotFound from "../pages/Error/NotFound.jsx";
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
