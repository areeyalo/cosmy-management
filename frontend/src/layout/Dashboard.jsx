import { useEffect } from "react";
import { Box, Drawer, Toolbar } from "@mui/material";
import { Outlet } from "react-router-dom";
import Breadcrumps from "../components/@extends/Breadcrumps";
import useMediaQuery from '@mui/material/useMediaQuery';
import { handlerDrawerOpen, useGetMenuMaster } from "../api/menu";
import Loader from "../components/Loader";
import Header from "./Header";
import navigation from '../menu-items/index'
const DashboardLayout = () => {
  const { menuMasterLoading } = useGetMenuMaster();

  const downXL = useMediaQuery((theme) => theme.breakpoints.down("xl"));

  useEffect(() => {
    handlerDrawerOpen(!downXL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [downXL]);

  if (menuMasterLoading) return <Loader />;
  return (
    <Box sx={{ display: "flex", width: "100%" }}>
      <Header/>
      <Drawer />
      <Box
        component="main"
        sx={{ width: "calc(100% - 260px)", flexGrow: 1, p: { xs: 2, sm: 3 } }}
      >
        <Toolbar />
        <Breadcrumps navigation={navigation} title />
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;
