import {
  Breadcrumbs,
  Grid,
  Link,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import AlertService from "../../../../services/AlertService";
import DiscountService from "../../../../services/DiscountService";
import AddDiscountRate from "./AddDiscountRate";
import DiscountRateData from "./DiscountRateData";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    fontWeight: "bold",
    backgroundColor: "#68939F",
    color: theme.palette.common.white,
    fontSize: "16px",
    borderBottom: "none",
  },
  [`&.${tableCellClasses.body}`]: {
    fontWeight: "bold",
    backgroundColor: "#f7f7f7",
    borderBottom: "2px solid",
  },
}));

const DiscountRate = () => {
  const [discountData, setDiscountData] = useState([]);
  const dispatch = useDispatch();

  const getDiscountData = async () => {
    dispatch(showLoading());
    let result = await DiscountService.getDiscountData().catch((error) => {
      console.log(result);
      AlertService.showMessageError(error.message);
    });
    setDiscountData(result);
    dispatch(unLoading());
  };

  useState(() => {
    getDiscountData();
  }, []);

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
      backgroundColor="#f5f5f5"
    >
      <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Link underline="hover" color="primary.main" href="#">
            Settings
          </Link>
          <Typography color="primary.main">Discount Rate</Typography>
        </Breadcrumbs>
        <AddDiscountRate />
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "1rem" }}
        >
          <Typography
            color="#2A3547"
            fontWeight={600}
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
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <StyledTableCell></StyledTableCell>
                <StyledTableCell align="center">ID</StyledTableCell>
                <StyledTableCell align="center">Company Code</StyledTableCell>
                <StyledTableCell align="center">Company</StyledTableCell>
                <StyledTableCell align="center">Contract Start</StyledTableCell>
                <StyledTableCell align="center">Contract End</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {discountData.map((row, index) => {
                return <DiscountRateData data={row} index={index} />;
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default DiscountRate;
