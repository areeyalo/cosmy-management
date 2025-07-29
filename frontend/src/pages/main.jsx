import { Box, Breadcrumbs, Container, Grid, Typography } from "@mui/material";
import React, { useEffect } from "react";
import { Card } from "reactstrap";
import { useDispatch } from "react-redux";
import TokenService from "../services/TokenService";
import authendService from "../services/AuthenService";

const MainPage = () => {
  const dispatch = useDispatch();
  const accessToken = TokenService.getAccessToken();

  useEffect(()=>{
    // console.log(accessToken)
    //check session
    // authendService.checkSession(accessToken);
  },[])
  return (
    <Typography>This is Main Page</Typography>
  );
};

export default MainPage;
