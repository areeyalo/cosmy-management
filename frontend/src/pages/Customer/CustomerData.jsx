import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    TableRow,
    Typography,
    TextField,
    IconButton,
    Switch,
    Modal,
    FormGroup,
    InputLabel,
    Collapse,
    MenuItem,
    Select,
    FormHelperText
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../services/AlertService";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import moment from 'moment';
import CustomerService from "../../services/CustomerService";
import CompanyService from "../../services/CompanyService";

const StyledTableCell2 = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: '#f7f7f7',
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));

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

const CustomerData = (props) => {
    const { getCustomerData } = props;
    const [empId, setEmpId] = useState("");
    const row = props.data;

    const [companyData, setCompanyData] = useState([]);
    const [rolesData, setRolesData] = useState([]);
    const [selectedCompany, setSelectedCompany] = React.useState("-1");
    const [selectedRole, setSelectedRole] = React.useState("-1");

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [custName, setCustName] = useState('');
    const [custSurname, setCustSurname] = useState('');
    const [phoneNo, setPhoneNo] = useState('');
    const [location, setLocation] = useState('');
    const [district, setDistrict] = useState('');
    const [province, setProvince] = useState('');
    const [postcode, setPostcode] = useState('');
    const [open, setOpen] = useState(false);
    const [open2, setOpen2] = useState(false);
    const handleOpen = () => setOpen2(true);
    const handleClose = () => setOpen2(false);
    const dispatch = useDispatch();
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
        getRoleCustsData();
    }, []);

    const getRoleCustsData = async () => {
        dispatch(showLoading());
        let result = await CustomerService.getRoleCustsData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setRolesData(result);
        dispatch(unLoading());
    };

    const getCompanyData = async () => {
        dispatch(showLoading());
        let result = await CompanyService.getCompanyAllData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setCompanyData(result);
        dispatch(unLoading());
    };

    const handleEditCustomer = (row) => {
        dispatch(showLoading());
        setUsername(row.username);
        setPassword(row.password);
        setEmail(row.email);
        setSelectedCompany(row.companyCodeMember !== null ? row.companyCodeMember : row.companyCode);
        setSelectedRole(row.role);
        setCustName(row.custName);
        setCustSurname(row.custSurname);
        setFlagDel(row.flagDel);
        handleOpen();
        dispatch(unLoading());
    };

    const handleEditLocation = (row) => {
        dispatch(showLoading());
        setLocation(row.location);
        setDistrict(row.district);
        setProvince(row.province);
        setPostcode(row.postcode);
        setPhoneNo(row.phoneNo);
        setOpen(!open)
        dispatch(unLoading());
    }

    const handleUpdateCustomer = async () => {

        setIsSubmitted(true);

        if (!username || !password || !custName || !custSurname || selectedCompany === '-1' || selectedRole === '-1') {
            return;
        }
        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            username: username,
            password: password,
            role: selectedRole,
            companyCode: selectedCompany,
            custName: custName,
            custSurname: custSurname,
            flagDel: flagDel,
            createdOn: createdOn,
            createdBy: empId,
            phoneNo: phoneNo,
            location: row.location,
            district: row.district,
            province: row.province,
            postcode: row.postcode
        };
        console.log(datas)
        let result = await CustomerService.saveOrUpdateCustomer(datas, empId).catch((error) => {
            handleClose();
            AlertService.showMessageError(error.message);
            return;
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
        }
        dispatch(unLoading());
    }

    const handleUpdateLocationCustomer = async () => {

        setIsSubmitted(true);

        if (!phoneNo || !location || !district|| !province || !postcode ) {
            return;
        }
        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            username: row.username,
            password: row.password,
            role: row.role,
            companyCode: row.companyCodeMember !== null ? row.companyCodeMember : row.companyCode,
            custName: row.custName,
            custSurname: row.custSurname,
            flagDel: row.flagDel,
            createdOn: createdOn,
            createdBy: empId,
            phoneNo: phoneNo,
            location: location,
            district: district,
            province: province,
            postcode: postcode
        };
        console.log(datas)
        let result = await CustomerService.saveOrUpdateCustomer(datas, empId).catch((error) => {
            handleClose();
            AlertService.showMessageError(error.message);
            return;
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
        }
        dispatch(unLoading());
    }


    const handleCancelCustomer = async (customer, checked) => {
        const flagDel = checked ? "0" : "1";
        const data = {
            username: customer.username,
            flagDel: flagDel,
        };
        dispatch(showLoading());
        let result = await CustomerService.updateFlagDel(data, empId).catch(
            (error) => {
                AlertService.showMessageError(error.message);
                return;
            }
        );
        if (result === "success") {
            if (flagDel === "1") {
                AlertService.showMessageSuccess("ปิดการใช้งานเรียบร้อยแล้ว");
            } else {
                AlertService.showMessageSuccess("เปิดการใช้งานเรียบร้อยแล้ว");
            }
        }
        dispatch(unLoading());
    };

    const handleDeleteCustomer = async (row) => {
        Swal.fire({
            icon: "question",
            title: "คุณแน่ใจใช่หรือไม่?",
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${row.username} (${row.role}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log(empId)
                dispatch(showLoading());
                let result = await CustomerService.deleteCustomer(row.username, empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                if (result === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                    getCustomerData();
                }
            }
            dispatch(unLoading());
        });
    };

    return (
        <React.Fragment>
            <TableRow key={props.index} sx={{ "& > *": { borderBottom: "unset" } }}>
                <StyledTableCell2>
                    <IconButton
                        aria-label="expand row"
                        size="small"
                        onClick={() => handleEditLocation(row)}
                    >
                        {open ? (
                            <KeyboardArrowDownIcon color="secondary" />
                        ) : (
                            <ChevronRightIcon color="secondary" />
                        )}
                    </IconButton>
                </StyledTableCell2>
                <StyledTableCell2 align="center">{row.customerId}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.custName} {row.custSurname}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.email}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.companyCodeMemberName !== null ? row.companyCodeMemberName : row.companyName}
                    ({row.companyCodeMember !== null ? row.companyCodeMember : row.companyCode})
                </StyledTableCell2>
                <StyledTableCell2 align="center">{row.role}</StyledTableCell2>
                <StyledTableCell2 align="center">
                    <IconButton
                        aria-label="edit"
                        color="secondary"
                        onClick={() => handleEditCustomer(row)}
                    >
                        <EditIcon />
                    </IconButton>
                </StyledTableCell2>
                <StyledTableCell2 align="center">
                    <Switch
                        defaultChecked={row.flagDel == 0 ? true : false}
                        inputProps={{ "aria-label": "controlled" }}
                        color="primary"
                        onChange={(e) => handleCancelCustomer(row, e.target.checked)}
                    /></StyledTableCell2>
                <StyledTableCell2 align="center">
                    <IconButton
                        aria-label="delete"
                        color="error"
                        onClick={() => handleDeleteCustomer(row)}
                    >
                        <DeleteIcon />
                    </IconButton></StyledTableCell2>
            </TableRow>
            <TableRow>
                <TableCell
                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                    colSpan={10}
                >
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1, mt: 2 }}>
                            <Typography variant="h6" fontWeight={600} color="#2A3547">Manage Location</Typography>
                            <Typography variant="h7" color="#9b9b9b">จัดการข้อมูลที่อยู่</Typography>
                        </Box>
                        <Box sx={{ margin: 1, mt: 2 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                    <FormGroup>
                                        <InputLabel
                                            id="label-select-role"
                                            variant="subtitle1"
                                            sx={{ color: "#5757ce" }}
                                        >
                                            สถานที่อยู่
                                        </InputLabel>
                                        <TextField
                                            id="location"
                                            label="(Ex. 132 ซอย เจริญราษฎร์ 7 แขวงบางโคล่)"
                                            name="location"
                                            autoComplete="location"
                                            variant="standard"
                                            fullWidth
                                            required
                                            error={isSubmitted && !location}
                                            helperText={isSubmitted && !location ? "กรุณากรอก สถานที่อยู่" : ""}
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <FormGroup>
                                        <InputLabel
                                            id="label-select-role"
                                            variant="subtitle1"
                                            sx={{ color: "#5757ce" }}
                                        >
                                            เขต
                                        </InputLabel>
                                        <TextField
                                            id="district"
                                            label="(Ex. เขตบางคอแหลม)"
                                            name="district"
                                            autoComplete="district"
                                            variant="standard"
                                            fullWidth
                                            required
                                            error={isSubmitted && !district}
                                            helperText={isSubmitted && !district ? "กรุณากรอก เขต" : ""}
                                            value={district}
                                            onChange={(e) => setDistrict(e.target.value)}
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <FormGroup>
                                        <InputLabel
                                            id="label-select-role"
                                            variant="subtitle1"
                                            sx={{ color: "#5757ce" }}
                                        >
                                            จังหวัด
                                        </InputLabel>
                                        <TextField
                                            id="province"
                                            label="(Ex. กรุงเทพมหานคร)"
                                            name="province"
                                            autoComplete="province"
                                            variant="standard"
                                            fullWidth
                                            required
                                            error={isSubmitted && !province}
                                            helperText={isSubmitted && !province ? "กรุณากรอก จังหวัด" : ""}
                                            value={province}
                                            onChange={(e) => setProvince(e.target.value)}
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={4} mb={2}>
                                    <FormGroup>
                                        <InputLabel
                                            id="label-select-role"
                                            variant="subtitle1"
                                            sx={{ color: "#5757ce" }}
                                        >
                                            รหัสไปรษณีย์
                                        </InputLabel>
                                        <TextField
                                            id="postcode"
                                            label="(Ex. 10120)"
                                            name="postcode"
                                            autoComplete="postcode"
                                            variant="standard"
                                            fullWidth
                                            required
                                            error={isSubmitted && !postcode}
                                            helperText={isSubmitted && !postcode ? "กรุณากรอก รหัสไปรษณีย์" : ""}
                                            value={postcode}
                                            onChange={(e) => setPostcode(e.target.value)}
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={4} mb={2}>
                                    <FormGroup>
                                        <InputLabel
                                            id="label-select-role"
                                            variant="subtitle1"
                                            sx={{ color: "#5757ce" }}
                                        >
                                            เบอร์ติดต่อ
                                        </InputLabel>
                                        <TextField
                                            id="phoneNo"
                                            label="(Ex. 0123456789)"
                                            name="phoneNo"
                                            autoComplete="phoneNo"
                                            variant="standard"
                                            fullWidth
                                            required
                                            error={isSubmitted && !phoneNo}
                                            helperText={isSubmitted && !phoneNo ? "กรุณากรอก เบอร์ติดต่อ" : ""}
                                            value={phoneNo}
                                            onChange={(e) => {
                                                const onlyNums = e.target.value.replace(/\D/g, ''); 
                                                setPhoneNo(onlyNums);
                                              }}
                                        />
                                    </FormGroup>
                                </Grid>
                                <Grid item xs={12} sm={4} mt={4}>
                                    <Button
                                        variant="contained"
                                        sx={{ float: "right" }}
                                        onClick={handleUpdateLocationCustomer}
                                    >
                                        Save
                                    </Button>
                                </Grid>
                            </Grid>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
            <Modal
                open={open2}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Typography id="modal-modal-title" variant="h6" component="h2" fontWeight={600}>
                        แก้ไขข้อมูลลูกค้า
                    </Typography>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            Username *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="username"
                            name="username"
                            autoComplete="username"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !username}
                            helperText={isSubmitted && !username ? "กรุณากรอก username" : ""}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            Password *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="password"
                            name="password"
                            autoComplete="password"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !password}
                            helperText={isSubmitted && !password ? "กรุณากรอก password" : ""}
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            Email
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="email"
                            name="email"
                            autoComplete="email"
                            variant="standard"
                            fullWidth
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            บริษัท *
                        </InputLabel>
                        <Select
                            labelId="label-select-company"
                            id="select-company"
                            value={selectedCompany}
                            label="Company"
                            onChange={(e) => setSelectedCompany(e.target.value)}
                            fullWidth
                            required
                            error={isSubmitted && selectedCompany === '-1'}
                        >
                            <MenuItem value="-1">กรุณาเลือก</MenuItem>
                            {companyData.map((com) => (
                                <MenuItem value={com.companyCode}>{com.companyName} ({com.companyCode})</MenuItem>
                            ))}
                        </Select>
                        {isSubmitted && selectedCompany === '-1' && (
                                <FormHelperText error>กรุณาเลือกบริษัท</FormHelperText>
                            )}
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            สถานะในระบบ *
                        </InputLabel>
                        <Select
                            labelId="label-select-role"
                            id="select-role"
                            required
                            error={isSubmitted && selectedRole === '-1'}
                            value={selectedRole}
                            label="Role"
                            onChange={(e) => setSelectedRole(e.target.value)}
                            fullWidth
                        >
                            <MenuItem value="-1">กรุณาเลือก</MenuItem>
                            {rolesData.map((role) => (
                                <MenuItem value={role.roleName}>{role.roleName}</MenuItem>
                            ))}
                        </Select>
                        {isSubmitted && selectedRole === '-1' && (
                                <FormHelperText error>กรุณาเลือกสถานะในระบบ</FormHelperText>
                            )}
                    </FormGroup>
                    <br /><br />
                    <Typography id="modal-modal-title" variant="h6" component="h2" fontWeight={600}>
                        แก้ไขรายละเอียดลูกค้า
                    </Typography>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            ชื่อลูกค้า *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="custName"
                            name="custName"
                            autoComplete="custName"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !custName}
                            helperText={isSubmitted && !custName ? "กรุณากรอก ชื่อลูกค้า" : ""}
                            value={custName}
                            onChange={(e) => setCustName(e.target.value)}
                        />
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            นามสกุลลูกค้า *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="custSurname"
                            name="custSurname"
                            autoComplete="custSurname"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !custSurname}
                            helperText={isSubmitted && !custSurname ? "กรุณากรอก นามสกุลลูกค้า" : ""}
                            value={custSurname}
                            onChange={(e) => setCustSurname(e.target.value)}
                        />
                    </FormGroup>
                    <br></br>
                    <Button
                        variant="contained"
                        sx={{ float: "right" }}
                        onClick={handleUpdateCustomer}
                    >
                        Save
                    </Button>
                </Box>
            </Modal>
        </React.Fragment>
    )
}

export default CustomerData;