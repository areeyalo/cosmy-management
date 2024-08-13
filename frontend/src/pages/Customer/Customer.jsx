import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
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
    IconButton,
    Switch,
    Modal,
    FormGroup,
    InputLabel,
    MenuItem,
    Select,
    TablePagination,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import CustomerService from "../../services/CustomerService";
import Swal from "sweetalert2";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AddCustomer from "./AddCustomer";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import moment from 'moment';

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

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "16px",
        borderBottom: 'none',
    }
}));

const Customer = () => {
    const [companyData, setCompanyData] = useState([]);
    const [customerData, setCustomerData] = useState([]);
    const [rolesData, setRolesData] = useState([]);
    const [selectedCompany, setSelectedCompany] = React.useState("-1");
    const [selectedRole, setSelectedRole] = React.useState("-1");
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [custName, setCustName] = useState('');
    const [custSurname, setCustSurname] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [empId, setEmpId] = useState("");

    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
        getRoleCustsData();
    }, []);

    useEffect(() => {
        getCustomerData(pageNo, rowsPerPage, searchQuery,empId);
    }, [pageNo, rowsPerPage, searchQuery,empId]);

    const getCompanyData = async () => {
        let result = await CompanyService.getCompanyData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setCompanyData(result);
    };

    const getCustomerData = async (pageNo, rowsPerPage, searchQuery) => {
        let result = await CustomerService.getCustomerData(pageNo, rowsPerPage, searchQuery).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setCustomerData(result.customerList);
        setTotalCount(result.total);
        console.log(result);
    };

    const handleChangePage = (event, newPage) => {
        setPageNo(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPageNo(0);
    };

    const handleSearch = (event) => {
        setSearchQuery(event.target.value);
    };

    console.log(totalCount)
    const getRoleCustsData = async () => {
        let result = await CustomerService.getRoleCustsData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setRolesData(result);
    };

    const handleEditCustomer = (customer) => {
        setUsername(customer.username);
        setPassword(customer.password);
        setEmail(customer.email);
        setSelectedCompany(customer.companyCode);
        setSelectedRole(customer.role);
        setCustName(customer.custName);
        setCustSurname(customer.custSurname);
        setFlagDel(customer.flagDel);
        dispatch(showLoading());
        handleOpen();
        dispatch(unLoading());
    };

    const handleUpdateCustomer = async () => {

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
            createdBy: empId
        };
        let result = await CustomerService.saveOrUpdateCustomer(datas, empId).catch((error) => {
            handleClose();
            AlertService.showMessageError(error.message);
            return;
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
        }
    }

    const handleCancelCustomer = async (customer, checked) => {
        const flagDel = checked ? "0" : "1";
        const data = {
            username: customer.username,
            flagDel: flagDel,
        };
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
    };

    const handleDeleteCustomer = async (customer) => {
        Swal.fire({
            icon: "question",
            title: "คุณแน่ใจใช่หรือไม่?",
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${customer.username} (${customer.role}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log(empId)
                let result = await CustomerService.deleteCustomer(customer.username, empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                if (result === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                }
            }
        });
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
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "white", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="#">
                        Company
                    </Link>
                    <Typography color="white">Customers</Typography>
                </Breadcrumbs>
                <AddCustomer />
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ padding: "1rem", marginTop: "4rem" }}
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
                        Manage Customers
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
                        จัดการข้อมูลลูกค้า
                    </Typography>
                    <br></br> <br></br>
                    <Box display="flex" justifyContent="flex-end" mb={2}>
                        <TextField
                            label="Search"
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
                                <StyledTableCell align="center">Email</StyledTableCell>
                                <StyledTableCell align="center">บริษัท</StyledTableCell>
                                <StyledTableCell align="center">สถานะในระบบ</StyledTableCell>
                                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                <StyledTableCell align="center">ลบ</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {customerData.map((customer) => (
                                <TableRow key={customer.customerId}>
                                    <TableCell align="center">{customer.customerId}</TableCell>
                                    <TableCell align="center">
                                        {customer.custName} {customer.custSurname}
                                    </TableCell>
                                    <TableCell align="center">{customer.email}</TableCell>
                                    <TableCell align="center">{customer.companyName} ({customer.companyCode})</TableCell>
                                    <TableCell align="center">{customer.role}</TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            aria-label="edit"
                                            color="secondary"
                                            onClick={() => handleEditCustomer(customer)}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Switch
                                            defaultChecked={customer.flagDel == 0 ? true : false}
                                            inputProps={{ "aria-label": "controlled" }}
                                            color="primary"
                                            onChange={(e) => handleCancelCustomer(customer, e.target.checked)}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            aria-label="delete"
                                            color="error"
                                            onClick={() => handleDeleteCustomer(customer)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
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
                        <FormGroup>
                            <InputLabel
                                id="label-select-role"
                                variant="subtitle1"
                                sx={{ color: "#5757ce" }}
                            >
                                Username
                            </InputLabel>
                            <TextField
                                margin="normal"
                                id="username"
                                name="username"
                                autoComplete="username"
                                variant="standard"
                                fullWidth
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
                                Password
                            </InputLabel>
                            <TextField
                                margin="normal"
                                id="password"
                                name="password"
                                autoComplete="password"
                                variant="standard"
                                fullWidth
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
                                บริษัท
                            </InputLabel>
                            <Select
                                labelId="label-select-company"
                                id="select-company"
                                value={selectedCompany}
                                label="Company"
                                onChange={(e) => setSelectedCompany(e.target.value)}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {companyData.map((com) => (
                                    <MenuItem value={com.companyCode}>{com.companyName} ({com.companyCode})</MenuItem>
                                ))}
                            </Select>
                        </FormGroup>
                        <br />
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
                                ชื่อลูกค้า
                            </InputLabel>
                            <TextField
                                margin="normal"
                                id="custName"
                                name="custName"
                                autoComplete="custName"
                                variant="standard"
                                fullWidth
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
                                นามสกุลลูกค้า
                            </InputLabel>
                            <TextField
                                margin="normal"
                                id="custSurname"
                                name="custSurname"
                                autoComplete="custSurname"
                                variant="standard"
                                fullWidth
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
            </Grid>
        </Grid>
    );
};

export default Customer;