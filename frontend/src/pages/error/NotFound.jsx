import { Grid, Typography } from "@mui/material";
import React from "react";
import Button from "@mui/material/Button";
import Aos from "aos";
import HomeIcon from '@mui/icons-material/Home';
import NotfoundImg from '../../assets/images/error/404.png'
const NotFound = () => {
  const handleClick = () => {
    window.location.href = "/";
  };
  Aos.init();
  return (
    <Grid container>
      <Grid
        item
        lg={12}
        mt={12}
        mb={12}
        sx={{ justifyContent: "center", textAlign: "center" }}
      >
        <Typography variant="h3" sx={{ textAlign: "center", color: "#748185" }}>
          Sorry, page not found!
        </Typography>
        <br />
        <Typography variant="subtitle" sx={{ color: "#748185" }}>
          Sorry, we couldn’t find the page you’re looking for. Perhaps you’ve
          mistyped the URL? Be sure to check your spelling.
        </Typography>
        <br />
        <br />
        <br />
        <img src={NotfoundImg}></img>
        <br /> <br />
        <Button
          variant="contained"
          size="large"
          color="primary"
          onClick={handleClick}
          startIcon={<HomeIcon/>}
        >
          Go Back Home
        </Button>
      </Grid>
    </Grid>
  );
};

export default NotFound;
