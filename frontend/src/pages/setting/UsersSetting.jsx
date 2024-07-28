import {
  Box,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputLabel,
  Link,
  MenuItem,
  Modal,
  Paper,
  Select,
  Switch,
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
import EmployeeService from "../../services/EmployeeService";
import ReplayIcon from "@mui/icons-material/Replay";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import Swal from "sweetalert2";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import MasterService from "../../services/MasterService";

const label = { inputProps: { "aria-label": "Switch demo" } };
const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  borderRadius: "15px",
  boxShadow: 24,
  p: 4,
};

const UsersSetting = () => {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState({});
  const [currentBusiness, setCurrentBusiness] = useState([]);
  const [open, setOpen] = useState(false);
  const [roles, setRoles] = useState([]);
  const [selectRole, setSelectRole] = useState("-1");
  const [selectBusiness, setSelectBusiness] = useState([]);
  const [business, setBusiness] = useState([]);

  const dispatch = useDispatch();
  const handleOpen = (row) => setOpen(true);
  const handleClose = () => setOpen(false);

  const GetUserData = async () => {
    let result = await UserService.getUserAll().catch((error) => {
      AlertService.showMessageError(error.response.data.message);
    });
    console.log(result);
    setUsers(result);
  };

  const handleCancelUser = async (e) => {
    // console.log(e.target.checked);
    // console.log(e.target.value);
    let switchVal = e.target.checked;
    let flagDel = switchVal === false ? 1 : 0;
    let data = {
      userId: e.target.value,
      flagDel: flagDel,
    };
    let result = await EmployeeService.updateFlagDelEmployee(data).catch(
      (error) => {
        AlertService.showMessageError(error.message);
        return;
      }
    );
    if (result == "success") {
      if (flagDel === 1) {
        AlertService.showMessageSuccess("ปิดการใช้งานเรียบร้อยแล้ว");
      } else {
        AlertService.showMessageSuccess("เปิดการใช้งานเรียบร้อยแล้ว");
      }
    }
    // console.log(result);
  };
  const getRoleData = async () => {
    let result = await UserService.getRole().catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    console.log(result);
    setRoles(result);
  };

  const handleRoleChange = (e) => {
    setSelectRole(e.target.value);
  };

  const handleEditUser = (row) => {
    console.log(row);
    dispatch(showLoading());
    setCurrentUser(row);
    setSelectRole(row.role);
    //assign business
    let busList = row.businessList;
    let busArr = [];
    busList.map((row) => {
      busArr.push(row.busName);
    });
    console.log(busArr);
    setCurrentBusiness(busArr);
    getRoleData();
    handleOpen();
    getMasterBusiness();
    dispatch(unLoading());
  };
  const handleCheckBusiness = (e) => {
    console.log(e.target.value);
    console.log(e.target.checked);
    let isCheck = e.target.checked;
    let checkboxVal = e.target.value;

    if (isCheck == true) {
      setCurrentBusiness((currentBusiness) => [...currentBusiness, checkboxVal]);
    } else if (isCheck == false) {
      // const index = selectBusiness.indexOf(checkboxVal);
      // if (index > -1) {
      //   // only splice array when item is found
      //  let item =  selectBusiness.splice(index, 1); // 2nd parameter means remove one item only
      //  setCurrentBusiness(item);
      // }
      setCurrentBusiness(currentBusiness.filter((item) => item !== checkboxVal));
    }
  };

  const handleDeleteUser = async (row) => {
    Swal.fire({
      icon: "question",
      title: "คุณแน่ใจใช่หรือไม่?",
      text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${row.empName} ${row.empSurname} โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      confirmButtonColor: "#003F51",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        //start delete user
        let result = await EmployeeService.deleteEmployee(row.userId).catch(
          (error) => {
            AlertService.showMessageErrorAPI(error);
            return;
          }
        );
        if (result === "success") {
          AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
          GetUserData();
        }
      }
    });
  };
  const getMasterBusiness = async () => {
    let result = await MasterService.getMasterBusiness().catch((error) => {
      AlertService.showMessageError(error.message);
      return;
    });
    setBusiness(result);
  };

  const handleSaveEditUser = async () => {
    //check validate
    if (selectRole === "-1") {
      handleClose();
      AlertService.showMessageError("กรุณาเลือกสถานะในระบบ");
      return;
    }
    //get business list
    let businessList = [];
    console.log(selectBusiness);
    currentBusiness.map((row) => {
      let bus_data = {
        empId: currentUser.empId,
        busName: row,
        createdBy: localStorage.getItem("empId"),
        createdOn: new Date(),
        flagDel: 0,
      };
      businessList.push(bus_data);
    });
    let datas = {
      userId: currentUser.userId,
      empId: currentUser.empId,
      // empName: currentUser.empName,
      // empSurname: currentUser.empSru,
      // empNameEn: employee.firstNameEn,
      // empSurnameEn: employee.surnameEn,
      role: selectRole,
      updatedBy: localStorage.getItem("empId"),
      updatedOn: new Date(),
      businessList: businessList,
    };
    let result = await EmployeeService.updateUserData(datas).catch((error) => {
      AlertService.showMessageError(error.message);
      return;
    });
    if (result) {
      handleClose();
      setCurrentBusiness([]); //clear data
      setSelectRole("");
      GetUserData();
      AlertService.showMessageSuccess("แก้ไขข้อมูลสำเร็จแล้ว");
    }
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
      <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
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
        <AddUsers GetUserData={GetUserData} />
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
                <TableCell align="center">เปิดการใช้งาน</TableCell>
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
                    <IconButton
                      aria-label="edit"
                      color="secondary"
                      onClick={() => handleEditUser(row)}
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                  <TableCell align="center">
                    <Switch
                      defaultChecked={row.flagDel == 0 ? true : false}
                      inputProps={{ "aria-label": "controlled" }}
                      color="primary"
                      value={row.userId}
                      onClick={handleCancelUser}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      aria-label="delete"
                      color="error"
                      onClick={() => handleDeleteUser(row)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Modal
          open={open}
          onClose={handleClose}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={modalStyle}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
              แก้ไขข้อมูลผู้ใช้งาน
            </Typography>
            <br></br>
            <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
              รหัสพนักงาน
            </Typography>
            <Typography variant="subtitle2">{currentUser.empId}</Typography>

            <br></br>
            <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
              ชื่อผู้ใช้งาน
            </Typography>
            <Typography variant="subtitle2">
              {currentUser.empName} {currentUser.empSurname}
            </Typography>

            <br></br>

            <FormGroup>
              <InputLabel
                id="label-select-role"
                variant="subtitle1"
                sx={{ color: "#5757ce" }}
              >
                สถานะในระบบ
              </InputLabel>
              <Select
                labelId="label-select-role"
                id="select-role"
                value={selectRole}
                label="Role"
                onChange={handleRoleChange}
                fullWidth
              >
                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                {roles.map((row) => (
                  <MenuItem value={row.roleName}>{row.roleName}</MenuItem>
                ))}
              </Select>
            </FormGroup>
            <br></br>
            <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
              หน่วยงานธุรกิจที่รับผิดชอบ
            </Typography>
            <FormGroup>
              {business.map((row) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={handleCheckBusiness}
                      value={row.busName}
                      defaultChecked={
                        currentBusiness.indexOf(row.busName) >= 0 ? true : false
                      }
                    ></Checkbox>
                  }
                  label={row.busName}
                ></FormControlLabel>
              ))}
            </FormGroup>

            <br></br>
            <Button
              variant="contained"
              sx={{ float: "right" }}
              onClick={handleSaveEditUser}
            >
              Save
            </Button>
          </Box>
        </Modal>
      </Grid>
    </Grid>
  );
};

export default UsersSetting;
