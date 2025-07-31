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
    FormHelperText,
    TablePagination,
    Select,
    MenuItem,
    Alert
} from "@mui/material";
import AddContract from "./AddContract";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import ContractService from "../../services/ContractService";
import AlertService from "../../services/AlertService";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import moment from 'moment';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Swal from "sweetalert2";
import { enGB } from 'date-fns/locale';
import { useLocation } from 'react-router-dom';
import CompanyService from "../../services/CompanyService";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "16px",
        borderBottom: 'none',
    }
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

const Contract = () => {
    const [contractData, serContractData] = useState([]);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [empId, setEmpId] = useState("");
    const [contractId, setContractId] = useState('');
    const [customerSap, setCustomerSap] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [companyId, setCompanyId] = useState('');

    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [selectCompanyId, setSelectCompanyId] = useState("-1");
    const [companyData, setCompanyData] = useState([]);

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const location = useLocation();
    const [checkEndDate, setCheckEndDate] = useState("");

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getContractData(pageNo, rowsPerPage, selectCompanyId);
    }, [pageNo, rowsPerPage, selectCompanyId])

    useEffect(() => {
        if (location.state?.refresh) {
            getContractData(pageNo, rowsPerPage, selectCompanyId);
        }
    }, [location.state]);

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
        console.log(result);
        setCompanyData(result);
        dispatch(unLoading());
    };

    const getContractData = async (pageNo, rowsPerPage, selectCompanyId) => {
        console.log(pageNo, rowsPerPage, selectCompanyId)
        dispatch(showLoading());
        if (selectCompanyId != "-1") {
            let result = await ContractService.getContractData(pageNo, rowsPerPage, selectCompanyId).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            serContractData(result.contractList || []);
            setTotalCount(result.total || 0);
        } else {
            let result = await ContractService.getContractData(pageNo, rowsPerPage, "").catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            serContractData(result.contractList || []);
            setTotalCount(result.total || 0);
        }
        dispatch(unLoading());
    };

    const handleChangePage = (event, newPage) => {
        setPageNo(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 5));
        setPageNo(0);
    };

    const handleEditContract = (con) => {
        dispatch(showLoading());
        setCompanyId(con.companyId);
        setContractId(con.contractId);
        setCustomerSap(con.company.customerSAP);
        setStartDate(new Date(con.contractStart));
        setEndDate(new Date(con.contractEnd));
        setCompanyName(con.company.companyName);
        setCheckEndDate(new Date(con.contractEnd))
        handleOpen();
        dispatch(unLoading());
    };

    const handleUpdateContract = async () => {
        setIsSubmitted(true);

        if (!startDate || !endDate) {
            handleClose();
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        if (moment(checkEndDate).isSame(endDate, 'day')) {
            handleClose();
            AlertService.showMessageError("กรุณาเลือกวันที่ ที่จะแก้ไขก่อนกดปุ่มยืนยัน");
            return;
        }

        try {
            dispatch(showLoading());

            let check = await ContractService.getCheckDate(companyId, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'));
            if (check === 'noactive') {
                let datas = {
                    contractId: contractId,
                    companyId: companyId,
                    contractStart: moment(startDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
                    contractEnd: moment(endDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ')
                };

                let result = await ContractService.saveOrUpdateContract(datas, empId);
                if (result) {
                    AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
                    getContractData();
                }
            } else {
                AlertService.showMessageError("ระยะเวลาตรงกับสัญญาที่มีอยู่ของบริษัท : " + companyName);
            }
        } catch (error) {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        } finally {
            handleClose();
            dispatch(unLoading());
        }
    };


    const handleCancelContract = async (con, checked) => {
        const active = checked ? "1" : "0";
        const data = {
            contractId: con.contractId,
            active: active,
        };
        dispatch(showLoading());
        let result = await ContractService.updateActive(data, empId).catch(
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
            if (active === "0") {
                AlertService.showMessageSuccess("ปิดการใช้งานเรียบร้อยแล้ว");
            } else {
                AlertService.showMessageSuccess("เปิดการใช้งานเรียบร้อยแล้ว");
            }
        }
        dispatch(unLoading());
    };

    const handleDeleteContract = async (con) => {
        Swal.fire({
            icon: "question",
            title: "คุณแน่ใจใช่หรือไม่?",
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${con.company.companyName} (${con.company.customerSAP}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log(empId)
                dispatch(showLoading());
                let result = await ContractService.deleteContract(con.contractId, empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                if (result === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                    getContractData();
                }
                dispatch(unLoading());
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
            sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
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
                    <Typography color="primary.main">จัดการข้อมูลสัญญา</Typography>
                </Breadcrumbs>
                <AddContract />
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
                        จัดการข้อมูลสัญญา
                    </Typography>
                    <br></br>
                    <Grid item xs={4} md={4}>
                        <Box p={2} component="form">
                            <FormGroup>
                                <InputLabel id="label-select-company" variant="subtitle1">
                                    ค้นหาตามรายชื่อบริษัท
                                </InputLabel>
                                <Select
                                    labelId="label-select-company"
                                    id="select-company"
                                    value={selectCompanyId}
                                    label="Company"
                                    onChange={(e) => setSelectCompanyId(e.target.value)}
                                    fullWidth
                                >
                                    <MenuItem value="-1">
                                        กรุณาเลือก
                                    </MenuItem>
                                    {companyData.map((com) => (
                                        <MenuItem key={com.companyId} value={com.companyId}>
                                            {com.companyName} ({com.customerSAP})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormGroup>
                        </Box>
                    </Grid>
                    <Table aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="center">เลขที่สัญญา</StyledTableCell>
                                <StyledTableCell align="center">บริษัท</StyledTableCell>
                                <StyledTableCell align="center">วันที่เริ่มต้น</StyledTableCell>
                                <StyledTableCell align="center">วันที่สิ้นสุด</StyledTableCell>
                                <StyledTableCell align="center">รอบเลื่อนสัญญา</StyledTableCell>
                                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                <StyledTableCell align="center">ลบ</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Array.isArray(contractData) && contractData.length > 0 ? (

                                contractData.map((con, index) => (
                                    <TableRow key={index}>
                                        <TableCell align="center">{con.contractId}</TableCell>
                                        <TableCell align="center">
                                            {con.company.companyName} ({con.company.customerSAP})
                                        </TableCell>
                                        <TableCell align="center">{con.contractStart}</TableCell>
                                        <TableCell align="center">{con.contractEnd}</TableCell>
                                        <TableCell align="center">{con.postponeFlag}</TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                aria-label="edit"
                                                color="secondary"
                                                onClick={() => handleEditContract(con)}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Switch
                                                defaultChecked={con.active == 1 ? true : false}
                                                inputProps={{ "aria-label": "controlled" }}
                                                color="primary"
                                                onChange={(e) => handleCancelContract(con, e.target.checked)}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <IconButton
                                                aria-label="delete"
                                                color="error"
                                                onClick={() => handleDeleteContract(con)}
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <StyledTableCell colSpan={9} align="center">
                                        <Alert severity="warning">
                                            ไม่มีข้อมูลของสัญญาในบริษัทนี้
                                        </Alert>
                                    </StyledTableCell>
                                </TableRow>
                            )}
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
                            แก้ไขข้อมูลสัญญา
                        </Typography>
                        <br />
                        <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
                            บริษัท
                        </Typography>
                        <Typography variant="h6">
                            {companyName} ({customerSap})
                        </Typography>
                        <br />
                        <FormGroup>
                            <InputLabel
                                id="label-select-role"
                                variant="subtitle1"
                                sx={{ color: "#5757ce" }}
                            >
                                วันที่เริ่มต้น
                            </InputLabel>
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                <DatePicker
                                    value={startDate}
                                    onChange={(newValue) => setStartDate(newValue)}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    maxDate={endDate}
                                />
                            </LocalizationProvider>
                            {isSubmitted && !startDate && (
                                <FormHelperText error>กรุณาเลือกวันที่เริ่มต้น</FormHelperText>
                            )}
                        </FormGroup>
                        <br />
                        <FormGroup>
                            <InputLabel
                                id="label-select-role"
                                variant="subtitle1"
                                sx={{ color: "#5757ce" }}
                            >
                                วันที่สิ้นสุด
                            </InputLabel>
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                <DatePicker
                                    value={endDate}
                                    onChange={(newValue) => setEndDate(newValue)}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    minDate={startDate}
                                />
                            </LocalizationProvider>
                            {isSubmitted && !endDate && (
                                <FormHelperText error>กรุณาเลือกวันที่สิ้นสุด</FormHelperText>
                            )}
                        </FormGroup>
                        <br /> <br />
                        <Button
                            variant="contained"
                            sx={{ float: "right" }}
                            onClick={handleUpdateContract}
                        >
                            Save
                        </Button>
                    </Box>
                </Modal>
            </Grid>
        </Grid>
    );
};

export default Contract;
