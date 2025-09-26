import {
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Chip,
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
  TablePagination,
  TextField,
  Typography,
  ListItemText
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import UserService from "../../../../services/UserService";
import { useDispatch } from "react-redux";
import AlertService from "../../../../services/AlertService";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddUsers from "./AddUsers";
import EmployeeService from "../../../../services/EmployeeService";
import Swal from "sweetalert2";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import MasterService from "../../../../services/MasterService";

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
  const [selectRoleList, setSelectRoleList] = useState([]);
  const [business, setBusiness] = useState([]);

  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const dispatch = useDispatch();
  const handleOpen = (row) => setOpen(true);
  const handleClose = () => setOpen(false);

  const GetUserData = async (pageNo, rowsPerPage, searchQuery) => {
    if (searchQuery.length == 0 || searchQuery.length >= 2) {
      let result = await UserService.getUserAllSearch(
        pageNo,
        rowsPerPage,
        searchQuery
      ).catch((error) => {
        if (error?.status === 401) {
          return null;
        } else {
          AlertService.showMessageError(error.message);
          return null;
        }
      });
      // console.log(result);
      console.log(result.twcUserDTOs);
      setUsers(result.twcUserDTOs);
      setTotalCount(result.total);
    }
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
        if (error?.status === 401) {
          return null;
        } else {
          AlertService.showMessageError(error.message);
          return null;
        }
      }
    );
    if (result === "success") {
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
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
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
    setSelectRole(1);
    //assign business
    let busList = row.businessList;
    let busArr = [];
    busList.map((row) => {
      busArr.push(row.busName);
    });
    //assign role
    let roleList = row.twcRoleList.map((r) => r.roleId); // ใช้แค่ roleId
    setSelectRoleList(roleList);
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

    if (isCheck === true) {
      setCurrentBusiness((currentBusiness) => [
        ...currentBusiness,
        checkboxVal,
      ]);
    } else if (isCheck === false) {
      // const index = selectBusiness.indexOf(checkboxVal);
      // if (index > -1) {
      //   // only splice array when item is found
      //  let item =  selectBusiness.splice(index, 1); // 2nd parameter means remove one item only
      //  setCurrentBusiness(item);
      // }
      setCurrentBusiness(
        currentBusiness.filter((item) => item !== checkboxVal)
      );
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
            if (error?.status === 401) {
              return null;
            } else {
              AlertService.showMessageErrorAPI(error);
              return null;
            }
          }

        );
        if (result === "success") {
          AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
          GetUserData(pageNo, rowsPerPage, searchQuery);
        }
      }
    });
  };
  const getMasterBusiness = async () => {
    let result = await MasterService.getMasterBusiness().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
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

    console.log(selectRoleList)
    let twcRoleList = [];
    selectRoleList.map((row) => {
      let role_data = {
        empId: currentUser.empId,
        roleId: row,
        createdBy: localStorage.getItem("empId"),
        createdOn: new Date(),
        flagDel: 0,
      };
      twcRoleList.push(role_data);
    });
    let datas = {
      userId: currentUser.userId,
      empId: currentUser.empId,
      // empName: currentUser.empName,
      // empSurname: currentUser.empSru,
      // empNameEn: employee.firstNameEn,
      // empSurnameEn: employee.surnameEn,
      roleId: selectRole,
      updatedBy: localStorage.getItem("empId"),
      updatedOn: new Date(),
      businessList: businessList,
      twcRoleList: twcRoleList
    };
    let result = await EmployeeService.updateUserData(datas).catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    if (result) {
      handleClose();
      setCurrentBusiness([]); //clear data
      setSelectRole("");
      GetUserData(pageNo, rowsPerPage, searchQuery);
      AlertService.showMessageSuccess("แก้ไขข้อมูลสำเร็จแล้ว");
    }
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
    setPageNo(0);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPageNo(0);
  };
  const handleChangePage = (event, newPage) => {
    setPageNo(newPage);
  };
  useEffect(() => {
    GetUserData(pageNo, rowsPerPage, searchQuery);
  }, [pageNo, rowsPerPage, searchQuery]);

  const handleRoleListChange = (event) => {
    const {
      target: { value },
    } = event;

    const unique = [...new Set(value)];
    setSelectRoleList(unique);
  };

  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5", width: "inherit" }}
      alignItems="center"
      justifyContent="center"
    >
      {/* <SideBarLayout productGroupId={productGroup} onItemClicked={handleItemClick} /> */}
      <Grid item lg={9} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Link underline="hover" color="primary.main" href="#">
            Settings
          </Link>
          <Typography color="primary.main">Manage Users</Typography>
        </Breadcrumbs>
        <br></br>

        {/* Add New User */}
        <AddUsers GetUserData={GetUserData} />
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "4rem" }}
        >
          <Grid container spacing={2} mt={1}>
            <Grid item xs={12} md={8}>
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
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" justifyContent="flex-end" mb={2}>
                <TextField
                  label="ค้นหา 2 ตัวอักษรขึ้นไป"
                  variant="outlined"
                  margin="normal"
                  value={searchQuery}
                  onChange={handleSearch}
                  sx={{ width: "300px" }}
                />
              </Box>
            </Grid>
          </Grid>
          <br></br> <br></br>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>รหัสพนักงาน</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'center' }}>ชื่อ-นามสกุล</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'center' }}>สถานะในระบบ</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '30%', textAlign: 'center' }}>ธุรกิจ</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>แก้ไข</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>เปิดการใช้งาน</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>ลบ</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users !== null && users.length > 0 ? (
                users.map((row, index) => (
                  <TableRow
                    key={row.empId}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell align="center">{row.empId}</TableCell>
                    <TableCell align="center">
                      {row.empName} {row.empSurname}
                    </TableCell>
                    {/* <TableCell align="center">{row.role.roleName}</TableCell> */}
                    <TableCell align="center">
                      {row.twcRoleList.map((role) => (
                        <Chip
                          label={role.role?.roleName}
                          color="secondary"
                          sx={{ margin: "2px", height: "28px" }}
                        ></Chip>
                      ))}
                    </TableCell>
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
                        defaultChecked={row.flagDel === 0 ? true : false}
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
                ))
              ) : (
                <Typography>Not Found</Typography>
              )}
            </TableBody>
          </Table>

          <TablePagination
            rowsPerPageOptions={[10, 15, 20]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={pageNo}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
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
                labelId="label-multiple-role"
                id="multiple-role"
                multiple
                value={selectRoleList}
                onChange={handleRoleListChange}
                fullWidth
                displayEmpty
                renderValue={(selected) => {
                  if (!selected || selected.length === 0) {
                    return 'กรุณาเลือก';
                  }
                  return selected
                    .map((roleId) => {
                      const role = roles.find((r) => r.roleId === roleId);
                      return role?.roleName || "";
                    })
                    .join(", ");
                }}
              >
                {roles.map((row) => {
                  const isSelected = selectRoleList.includes(row.roleId);
                  return (
                    <MenuItem key={row.roleId} value={row.roleId}>
                      <Checkbox checked={isSelected} />
                      <ListItemText primary={row.roleName} />
                    </MenuItem>
                  );
                })}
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
