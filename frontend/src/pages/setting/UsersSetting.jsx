import {
  Box,
  Breadcrumbs,
  Card,
  Chip,
  Container,
  Grid,
  IconButton,
  Link,
  Paper,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import UserService from "../../services/UserService";
import { useDispatch } from "react-redux";
import AlertService from "../../services/AlertService";
import EditIcon from "@mui/icons-material/Edit";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import AddUsers from "./AddUsers";

function createData(name, calories, fat, carbs, protein) {
  return { name, calories, fat, carbs, protein };
}

const rows = [
  createData("Frozen yoghurt", 159, 6.0, 24, 4.0),
  createData("Ice cream sandwich", 237, 9.0, 37, 4.3),
  createData("Eclair", 262, 16.0, 24, 6.0),
  createData("Cupcake", 305, 3.7, 67, 4.3),
  createData("Gingerbread", 356, 16.0, 49, 3.9),
  createData("Eclair", 262, 16.0, 24, 6.0),
  createData("Cupcake", 305, 3.7, 67, 4.3),
  createData("Gingerbread", 356, 16.0, 49, 3.9),
  createData("Eclair", 262, 16.0, 24, 6.0),
  createData("Cupcake", 305, 3.7, 67, 4.3),
  createData("Gingerbread", 356, 16.0, 49, 3.9),
];

const UsersSetting = () => {
  const [users, setUsers] = useState([]);
  const dispatch = useDispatch();
  const GetUserData = async () => {
    let result = await UserService.getUserAll().catch((error) => {
      AlertService.showMessageError(error.response.data.message);
    });
    console.log(result);
    setUsers(result);
  };
  useEffect(() => {
    GetUserData();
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
      {/* <SideBarLayout productGroupId={productGroup} onItemClicked={handleItemClick} /> */}
      <Grid item lg={8} md={8} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "white", padding: "1rem" }}
        >
          <Link underline="hover" color="inherit" href="#">
            Settings
          </Link>
          <Typography color="white">Manage Users</Typography>
        </Breadcrumbs>
        <br></br>

        {/* Add New User */}
        <AddUsers />
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "4rem" }}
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
            Manage Users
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
            จัดการข้อมูลผู้ใช้งาน
          </Typography>
          <br></br> <br></br>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell align="center">รหัสพนักงาน</TableCell>
                <TableCell align="center">ชื่อ-นามสกุล</TableCell>
                <TableCell align="center">สถานะในระบบ</TableCell>
                <TableCell align="center">ธุรกิจ</TableCell>
                <TableCell align="center">แก้ไข</TableCell>
                <TableCell align="center">ยกเลิก</TableCell>
                <TableCell align="center">ลบ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((row) => (
                <TableRow
                  key={row.empId}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="center">{row.empId}</TableCell>
                  <TableCell align="center">
                    {row.empName} {row.empSurname}
                  </TableCell>
                  <TableCell align="center">{row.role}</TableCell>
                  <TableCell align="center">
                    {row.businessList.map((bus) => (
                      <Chip
                        label={bus.busName}
                        color="secondary"
                        sx={{ margin: "2px", height: "28px" }}
                      ></Chip>
                    ))}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton aria-label="edit" color="secondary">
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton aria-label="cancel" color="error">
                      <CancelIcon />
                    </IconButton>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton aria-label="delete" color="primary">
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default UsersSetting;
