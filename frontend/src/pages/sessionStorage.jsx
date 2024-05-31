
import React from "react";
import { Button, Typography } from "@mui/material";

const SessionPage = () => {
  const handleClick = () => {
    sessionStorage.setItem("username", "lorem");
  };

  return <Button onClick={handleClick}>Set Value</Button>;
};

export default SessionPage;
