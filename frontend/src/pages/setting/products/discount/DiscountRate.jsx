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
     if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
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
          <Typography color="primary.main">จัดการข้อมูลส่วนลด</Typography>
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
            จัดการข้อมูลส่วนลด
          </Typography>
          <br></br> <br></br>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <StyledTableCell></StyledTableCell>
                <StyledTableCell align="center">ID</StyledTableCell>
                <StyledTableCell align="center">บริษัท</StyledTableCell>
                <StyledTableCell align="center">วันที่เริ่มต้นสัญญา</StyledTableCell>
                <StyledTableCell align="center">วันที่สิ้นสุดสัญญา</StyledTableCell>
                <StyledTableCell align="center">จำนวนปัจจุบัน</StyledTableCell>
                <StyledTableCell align="center">ส่วนลดปัจจุบัน</StyledTableCell>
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
