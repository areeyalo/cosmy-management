import { Breadcrumbs, Grid, Link, Paper, TableContainer, Typography } from "@mui/material";
import React from "react";

const TemplateSetting = () => {
  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ marginTop: "2rem" }}
      alignItems="center"
      justifyContent="center"
    >
      <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
        {/* Add Breadcrumbs */}
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "white", padding: "1rem" }}
        >
          <Link underline="hover" color="inherit" href="#">
            Settings
          </Link>
          <Typography color="white">Manage Discount Rate</Typography>
        </Breadcrumbs>
        <br></br>

        {/* Add Details */}
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem"}}
        >
          <Typography
            color="#2A3547"
            fontWeight={400}
            sx={{
              fontSize: "18px",
              marginLeft: "1rem",
              paddingBottom: "1rem",
              marginTop: "1rem",
            }}
          >
            Manage Discount Rate
          </Typography>
          <Typography
            variant="subtitle"
            sx={{
              marginLeft: "1rem",
              paddingBottom: "1rem",
              marginTop: "1rem",
              color: "#9b9b9b",
            }}
          >
            จัดการอัตราส่วนลดของสินค้า
          </Typography>
          
          <br></br> <br></br>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default TemplateSetting;
