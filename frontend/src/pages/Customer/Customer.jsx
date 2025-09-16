import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    TextField,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    TablePagination,
    IconButton,
    Switch,
    Modal,
    FormGroup,
    InputLabel,
    FormHelperText,
    MenuItem,
    Select,
    Button
} from "@mui/material";
import AlertService from "../../services/AlertService";
import CustomerService from "../../services/CustomerService";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AddCustomer from "./AddCustomer";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import { useLocation } from 'react-router-dom';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Swal from "sweetalert2";
import CompanyService from "../../services/CompanyService";
import moment from 'moment';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "12px",
        borderBottom: 'none',
    }
}));

const modalStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "90%",
    maxWidth: 600,
    bgcolor: "background.paper",
    borderRadius: "15px",
    boxShadow: 24,
    p: 4,
    '@media (min-width: 600px)': {
        width: '80%',
    },
    '@media (min-width: 960px)': {
        width: '60%',
    },
    '@media (min-width: 1280px)': {
        width: '50%',
    },
};

const Customer = () => {
    const [customerData, setCustomerData] = useState([]);
    const [empId, setEmpId] = useState("");

    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");

    const [companyData, setCompanyData] = useState([]);
    const [rolesData, setRolesData] = useState([]);
    const [selectedCompany, setSelectedCompany] = React.useState("0");
    const [selectedRole, setSelectedRole] = React.useState("-1");

    const [customerId, setCustomerId] = useState('');
    const [username, setUsername] = useState('');
    const [usernameError, setUsernameError] = useState("");
    const [usernameSuccess, setUsernameSuccess] = useState(false);
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [custName, setCustName] = useState('');
    const [custSurname, setCustSurname] = useState('');

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [open, setOpen] = useState(false);
    const dispatch = useDispatch();
    const location = useLocation();
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
        getRoleCustsData();
    }, []);

    useEffect(() => {
        if (location.state?.refresh) {
            getCustomerData(pageNo, rowsPerPage, searchQuery, empId);
        }
    }, [location.state]);

    useEffect(() => {
        getCustomerData(pageNo, rowsPerPage, searchQuery);
    }, [pageNo, rowsPerPage, searchQuery]);

    const getRoleCustsData = async () => {
        dispatch(showLoading());
        let result = await CustomerService.getRoleCustsData().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        if (result) {
            setRolesData(result);
        } else {
            setRolesData([]);
        }
        dispatch(unLoading());
    };

    const getCompanyData = async () => {
        dispatch(showLoading());
        let result = await CompanyService.getCompanyAllData().catch((error) => {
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

    const getCustomerData = async (pageNo, rowsPerPage, searchQuery) => {
        dispatch(showLoading());
        let result = await CustomerService.getCustomerData(pageNo, rowsPerPage, searchQuery).catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });

        if (result) {
            setCustomerData(result.customerList || []);
            setTotalCount(result.total || 0);
        }

        dispatch(unLoading());
    };

    const handleChangePage = (event, newPage) => {
        setPageNo(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value));
        setPageNo(0);
    };

    const handleSearch = (event) => {
        setSearchQuery(event.target.value);
        setPageNo(0);
    };

    const handleEditCustomer = (row) => {
        dispatch(showLoading());
        setCustomerId(row.customerId);
        setUsername(row.username);
        setPassword(row.password);
        setEmail(row.email);
        setSelectedCompany(row.companyId);
        setSelectedRole(row.role);
        setCustName(row.custName);
        setCustSurname(row.custSurname);
        setFlagDel(row.flagDel);
        handleOpen();
        dispatch(unLoading());
    };

    const handleUpdateCustomer = async () => {

        setIsSubmitted(true);

        if (!username || !password || !custName || !custSurname || selectedCompany === '-1' || selectedRole === '-1') {
            return;
        }
        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            customerId: customerId,
            username: username,
            password: password,
            role: selectedRole,
            companyId: selectedCompany,
            custName: custName,
            custSurname: custSurname,
            flagDel: flagDel,
            createdOn: createdOn,
            createdBy: empId,
            email: email
        };
        console.log(datas)
        let result = await CustomerService.saveOrUpdateCustomer(datas, empId).catch((error) => {
            handleClose();
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            getCustomerData();
            setPageNo(0);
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
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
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
                        if (error?.status === 401) {
                            return null;
                        } else {
                            AlertService.showMessageError(error.message);
                            return null;
                        }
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

    const handleCheckUsername = async (username) => {
        const isValidUsername = /^[A-Za-z0-9]+$/.test(username);

        if (!username) {
            setUsernameError("กรุณากรอก username");
            setUsernameSuccess(false);
            return;
        }

        if (!isValidUsername) {
            setUsernameError("กรุณากรอกเฉพาะตัวอักษรภาษาอังกฤษและตัวเลข");
            setUsernameSuccess(false);
            return;
        }

        try {
            const response = await CustomerService.getCheckUsername(username);
            if (response.status === true) {
                setUsernameError("");
                setUsernameSuccess(true);
            } else {
                setUsernameError(response.message);
                setUsernameSuccess(false);
            }
        } catch (error) {
            if (error?.status === 401) {
                return null;
            } else {
                setUsernameError("Error checking username.");
                setUsernameSuccess(false);
                return null;
            }
        }
    };

    return (
        <Grid
            container
            lg={12}
            md={12}
            sm={12}
            xs={12}
            sx={{ marginTop: "2rem", backgroundColor: "#f5f5f5" }}
            alignItems="center"
            justifyContent="center"
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="#">
                        Settings
                    </Link>
                    <Typography color="primary.main">จัดการข้อมูลลูกค้าไทยวาโก้</Typography>
                </Breadcrumbs>
                <AddCustomer />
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
                        จัดการข้อมูลลูกค้าไทยวาโก้
                    </Typography>
                    <Box display="flex" justifyContent="flex-end" mb={2}>
                        <TextField
                            label="ค้นหา"
                            variant="outlined"
                            margin="normal"
                            value={searchQuery}
                            onChange={handleSearch}
                            sx={{ width: '300px' }}
                        />
                    </Box>
                    <Table aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="center">รหัสลูกค้า</StyledTableCell>
                                <StyledTableCell align="center">ชื่อ-สกุล</StyledTableCell>
                                <StyledTableCell align="center">Username</StyledTableCell>
                                <StyledTableCell align="center">Email</StyledTableCell>
                                <StyledTableCell align="center">บริษัท</StyledTableCell>
                                <StyledTableCell align="center">สถานะในระบบ</StyledTableCell>
                                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                <StyledTableCell align="center">ลบ</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {customerData.map((row, index) => (
                                <TableRow key={index}>
                                    <StyledTableCell align="center">{row.customerId}</StyledTableCell>
                                    <StyledTableCell align="center">{row.custName} {row.custSurname}</StyledTableCell>
                                    <StyledTableCell align="center">{row.username}</StyledTableCell>
                                    <StyledTableCell align="center">{row.email}</StyledTableCell>
                                    <StyledTableCell align="center">
                                        <div>{row.companyName} </div>
                                        <div>({row.customerSap})</div>
                                    </StyledTableCell>
                                    <StyledTableCell align="center">{row.role}</StyledTableCell>
                                    <StyledTableCell align="center">
                                        <IconButton
                                            aria-label="edit"
                                            color="secondary"
                                            onClick={() => handleEditCustomer(row)}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    </StyledTableCell>
                                    <StyledTableCell align="center">
                                        <Switch
                                            defaultChecked={row.flagDel == 0 ? true : false}
                                            inputProps={{ "aria-label": "controlled" }}
                                            color="primary"
                                            onChange={(e) => handleCancelCustomer(row, e.target.checked)}
                                        /></StyledTableCell>
                                    <StyledTableCell align="center">
                                        <IconButton
                                            aria-label="delete"
                                            color="error"
                                            onClick={() => handleDeleteCustomer(row)}
                                        >
                                            <DeleteIcon />
                                        </IconButton></StyledTableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={totalCount}
                        rowsPerPage={rowsPerPage}
                        page={pageNo}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </TableContainer>
            </Grid>
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Typography id="modal-modal-title" variant="h6" component="h2" fontWeight={600}>
                        แก้ไขข้อมูลลูกค้า
                    </Typography>
                    <br />
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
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
                                    error={!!usernameError && !usernameSuccess}
                                    helperText={
                                        usernameSuccess
                                            ? <span style={{ color: "green" }}>Username is available</span>
                                            : (usernameError || (isSubmitted && !username ? "กรุณากรอก username" : ""))
                                    }
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    onBlur={() => handleCheckUsername(username)}
                                />
                            </FormGroup>
                        </Grid>
                        <Grid item xs={12} sm={6}>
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
                        </Grid>
                    </Grid>

                    <br />
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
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
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormGroup>
                                <InputLabel
                                    id="label-select-company"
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
                                    error={isSubmitted && selectedCompany === '0'}
                                >
                                    <MenuItem value="0">กรุณาเลือก</MenuItem>
                                    {companyData.map((com) => (
                                        <MenuItem value={com.companyId}>{com.companyName} ({com.customerSAP})</MenuItem>
                                    ))}
                                </Select>
                                {isSubmitted && selectedCompany === '0' && (
                                    <FormHelperText error>กรุณาเลือกบริษัท</FormHelperText>
                                )}
                            </FormGroup>
                        </Grid>
                    </Grid>

                    <br />
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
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
                        </Grid>
                    </Grid>

                    <br />
                    <Typography id="modal-modal-title" variant="h6" component="h2" fontWeight={600}>
                        แก้ไขรายละเอียดลูกค้า
                    </Typography>
                    <br />
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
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
                        </Grid>
                        <Grid item xs={12} sm={6}>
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
                        </Grid>
                    </Grid>

                    <br></br>
                    <Button
                        variant="contained"
                        sx={{ float: "right" }}
                        onClick={handleUpdateCustomer}
                    >
                        บันทึก
                    </Button>
                </Box>
            </Modal>

        </Grid>
    );
};

export default Customer;