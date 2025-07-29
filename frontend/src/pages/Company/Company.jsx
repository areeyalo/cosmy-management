import React, { useEffect, useState } from "react";
import {
  Grid,
  Table,
  TableHead,
  TableRow,
  TableBody,
  Typography,
  Breadcrumbs,
  Link,
  TableContainer,
  Paper,
} from "@mui/material";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import AddCompany from "./AddCompany";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import CompanyData from "./CompanyData";
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    fontWeight: "bold",
    backgroundColor: "#68939F",
    color: theme.palette.common.white,
    fontSize: "16px",
    borderBottom: "none",
  },
}));

const Company = () => {
  const [empId, setEmpId] = useState("");
  const [companyData, setCompanyData] = useState([]);

  const dispatch = useDispatch();

  useEffect(() => {
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {
    getCompanyData();
  }, []);

  const getCompanyData = async () => {
    dispatch(showLoading());
    let result = await CompanyService.getCompanyData().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    if (result) {
      setCompanyData(result);
    } else {
      setCompanyData([]);
    }
    dispatch(unLoading());
  };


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
          <Link underline="hover" color="inherit" href="#">
            Company
          </Link>
          <Typography color="primary.main">Companys</Typography>
        </Breadcrumbs>
        <AddCompany />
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
            Manage Parent Companys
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
            จัดการข้อมูลบริษัทหลัก
          </Typography>
          <br></br> <br></br>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <StyledTableCell></StyledTableCell>
                <StyledTableCell align="center">#</StyledTableCell>
                <StyledTableCell align="center">ชื่อบริษัท</StyledTableCell>
                <StyledTableCell align="center">
                  รายละเอียดบริษัท
                </StyledTableCell>

                <StyledTableCell align="center">รายละเอียดที่อยู่บริษัท</StyledTableCell>
                <StyledTableCell align="center">Customer SAP</StyledTableCell>
                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                <StyledTableCell align="center">ลบ</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {companyData.map((row, index) => {
                return <CompanyData data={row} index={index} />
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default Company;
