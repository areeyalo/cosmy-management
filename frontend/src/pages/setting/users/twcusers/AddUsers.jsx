import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Modal,
  Paper,
  Select,
  TextField,
  Typography,
  ListItemText
} from "@mui/material";
import React, { useState } from "react";
import UserService from "../../../../services/UserService";
import AlertService from "../../../../services/AlertService";
import EmployeeService from "../../../../services/EmployeeService";
import MasterService from "../../../../services/MasterService";

const style = {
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
const AddUsers = ({ GetUserData }) => {
  const [open, setOpen] = useState(false);
  const [empId, setEmpId] = useState("");
  const [employee, setEmployee] = useState("");
  const [roles, setRoles] = useState([]);
  const [selectRole, setSelectRole] = useState("-1");
  const [business, setBusiness] = useState([]);
  const [selectBusiness, setSelectBusiness] = useState([]);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const handleSubmit = () => { };
  const [selectRoleList, setSelectRoleList] = useState([]);

  const handleSearch = async () => {
    //check exist data
    if (empId.length <= 0) {
      AlertService.showMessageError("กรุณาใส่รหัสพนักงาน");
      return;
    }
    let result = await UserService.getUserbyEmpId(empId).catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });

    if (result.length > 0) {
      //already add
      AlertService.showMessageError("พบข้อมูลในระบบแล้ว กรุณาตรวจสอบ");
    } else {
      //not exist then > search api
      let employee = await EmployeeService.getEmployeebyId(empId).catch(
        (error) => {
          if (error?.status === 401) {
            return null;
          } else {
            AlertService.showMessageError(error.message);
            return null;
          }
        }
      );
      if (employee != null) {
        console.log(employee);
        //clear data
        setSelectBusiness([]);
        setRoles([]);

        //set data
        setEmployee(employee);
        getRoleData();
        getMasterBusiness();
        handleOpen();
      }
    }
  };

  const handleRoleChange = (e) => {
    setSelectRole(e.target.value);
  };
  const handleCheckBusiness = (e) => {
    console.log(e.target.value);
    console.log(e.target.checked);
    let isCheck = e.target.checked;
    let checkboxVal = e.target.value;

    if (isCheck === true) {
      setSelectBusiness((selectBusiness) => [...selectBusiness, checkboxVal]);
    } else if (isCheck === false) {
      setSelectBusiness(selectBusiness.filter((item) => item !== checkboxVal));
    }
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
    setRoles(result);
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

  const handleSaveNewUser = async () => {
    //check validate
    if (selectRoleList.length === 0) {
      handleClose();
      AlertService.showMessageError("กรุณาเลือกสถานะในระบบ");
      return;
    }
    //get business list
    let businessList = [];
    selectBusiness.map((row) => {
      let bus_data = {
        empId: employee.empId,
        busName: row,
        createdBy: localStorage.getItem("empId"),
        createdOn: new Date(),
        flagDel: 0,
      };
      businessList.push(bus_data);
    });
    let twcRoleList = [];
    selectRoleList.map((row) => {
      let role_data = {
        empId: employee.empId,
        roleId: row,
        createdBy: localStorage.getItem("empId"),
        createdOn: new Date(),
        flagDel: 0,
      };
      twcRoleList.push(role_data);
    });
    let datas = {
      empId: employee.empId,
      empName: employee.firstNameTh,
      empSurname: employee.surnameTh,
      empNameEn: employee.firstNameEn,
      empSurnameEn: employee.surnameEn,
      roleId: selectRole,
      createdBy: localStorage.getItem("empId"),
      businessList: businessList,
      twcRoleList: twcRoleList
    };
    let result = await EmployeeService.addUserData(datas).catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    if (result) {
      handleClose();
      GetUserData();
      AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
    }
  };

  const handleRoleListChange = (event) => {
    const {
      target: { value },
    } = event;

    const unique = [...new Set(value)];
    setSelectRoleList(unique);
  };

  return (
    <Paper sx={{ padding: "1rem" }}>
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
        Add Users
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
        เพิ่มข้อมูลผู้ใช้งาน
      </Typography>

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        display="column"
        sx={{ marginTop: "1rem", padding: "1rem" }}
      >
        <TextField
          margin="normal"
          id="empId"
          label="รหัสพนักงาน"
          name="empId"
          autoComplete="empId"
          variant="standard"
          fullWidth
          value={empId}
          onChange={(e) => setEmpId(e.target.value)}
        />

        <Button
          type="button"
          variant="contained"
          sx={{ mt: 7, mb: 2 }}
          fullWidth
          onClick={handleSearch}
        >
          ค้นหา
        </Button>
      </Box>

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Typography id="modal-modal-title" variant="h6" component="h2">
            เพิ่มข้อมูลผู้ใช้งาน
          </Typography>
          <br></br>
          <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
            รหัสพนักงาน
          </Typography>
          <Typography variant="subtitle2">{employee.empId}</Typography>

          <br></br>
          <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
            ชื่อผู้ใช้งาน
          </Typography>
          <Typography variant="subtitle2">
            {employee.firstNameTh} {employee.surnameTh}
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
            onClick={handleSaveNewUser}
          >
            Save
          </Button>
        </Box>
      </Modal>
    </Paper>
  );
};

export default AddUsers;
