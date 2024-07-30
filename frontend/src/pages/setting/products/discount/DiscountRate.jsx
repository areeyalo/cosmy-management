import {
  Breadcrumbs,
  Grid,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import AlertService from "../../../../services/AlertService";
import DiscountService from "../../../../services/DiscountService";

const DiscountRate = () => {
  const [discountData, setDiscountData] = useState([]);

  const getDiscountData = async () => {
    let result = await DiscountService.getDiscountData().catch((error) => {
      AlertService.showMessageError(error.message);
    });
    setDiscountData(result);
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
    >
      <Grid item lg={10} md={12} sm={12} xs={12} p={1}>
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
          sx={{ padding: "1rem" }}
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
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell align="center">ID</TableCell>
                <TableCell align="center">Company</TableCell>
                <TableCell align="center">Contract Start</TableCell>
                <TableCell align="center">Contract End</TableCell>
                <TableCell align="center">Lot No.</TableCell>
                <TableCell align="center">Seq ID</TableCell>
                <TableCell align="center">Seq Cycle</TableCell>
                <TableCell align="center">Min Item</TableCell>
                <TableCell align="center">Max Item</TableCell>
                <TableCell align="center">Disc. Rate(%)</TableCell>
                <TableCell align="center">สถานะ</TableCell>
                <TableCell align="center">แก้ไข</TableCell>
                <TableCell align="center">ลบ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {discountData.map((row) => (
                <TableRow
                  key={row.empId}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="center">{row.discId}</TableCell>
                  <TableCell align="center">{row.contracts.company.companyName}</TableCell>
                  <TableCell align="center">{row.contracts.contractStart}</TableCell>
                  <TableCell align="center">{row.contracts.contractEnd}</TableCell>
                  <TableCell align="center">{row.lotNo}</TableCell>
                  <TableCell align="center">{row.discSeqId}</TableCell>         
                  <TableCell align="center">{row.discSeqCycle}</TableCell>    
                  <TableCell align="center">{row.discMinItem}</TableCell>    
                  <TableCell align="center">{row.discMaxItem}</TableCell>  
                  <TableCell align="center">{row.discPerRate}</TableCell>
                  <TableCell align="center">{row.active}</TableCell>
                  <TableCell align="center">{row.active}</TableCell>
                  <TableCell align="center">{row.active}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default DiscountRate;
