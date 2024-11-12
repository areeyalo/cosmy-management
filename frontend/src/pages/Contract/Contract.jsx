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
    FormHelperText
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
    const [contractId, serContractId] = useState('');
    const [companyCode, setCompanyCode] = useState('');
    const [companyName, setCompanyName] = useState('');

    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const location = useLocation();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getContractData();
    }, [])

    useEffect(() => {
        if (location.state?.refresh) {
            getContractData();
        }
    }, [location.state]);

    const getContractData = async () => {
        dispatch(showLoading());
        let result = await ContractService.getContractData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        serContractData(result);
        console.log(result);
        dispatch(unLoading());
    };

    const handleEditContract = (con) => {
        dispatch(showLoading());
        serContractId(con.contractId);
        setCompanyCode(con.companyCode);
        setStartDate(new Date(con.contractStart)); 
        setEndDate(new Date(con.contractEnd)); 
        setCompanyName(con.company.companyName);
        handleOpen();
        dispatch(unLoading());
    };

    const handleUpdateContract = async () => {
        setIsSubmitted(true);

        if (!startDate || !endDate) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        let check = await ContractService.getCheckDate(companyCode, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'))
        if (check == 'noactive') {
            let datas = {
                contractId: contractId,
                companyCode: companyCode,
                contractStart: moment(startDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
                contractEnd: moment(endDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ')
            };
            dispatch(showLoading());
            let result = await ContractService.saveOrUpdateContract(datas, empId).catch((error) => {
                handleClose();
                AlertService.showMessageError(error.message);
                return;
            });
            if (result) {
                handleClose();
                AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
                getContractData();
            }
        } else {
            handleClose();
            AlertService.showMessageError("ระยะเวลาตรงกับสัญญาที่มีอยู่ของบริษัท : " + companyName);
        }
        dispatch(unLoading());
    }

    const handleCancelContract = async (con, checked) => {
        console.log(con)
        const active = checked ? "1" : "0";
        const data = {
            contractId: con.contractId,
            active: active,
        };
        dispatch(showLoading());
        let result = await ContractService.updateActive(data, empId).catch(
            (error) => {
                AlertService.showMessageError(error.message);
                return;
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
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${con.company.companyName} (${con.company.companyCode}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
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
            sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5"}}
            alignItems="center"
            justifyContent="center"
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="#">
                        Company
                    </Link>
                    <Typography color="primary.main">Contracts</Typography>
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
                            {contractData.map((con) => (
                                <TableRow key={con.companyId}>
                                    <TableCell align="center">{con.contractId}</TableCell>
                                    <TableCell align="center">
                                        {con.company.companyName} ({con.company.customerSap})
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
                        <Typography id="modal-modal-title" variant="h6" component="h2" fontWeight={600}>
                            แก้ไขข้อมูลสัญญา
                        </Typography>
                        <br />
                        <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>
                            บริษัท
                        </Typography>
                        <Typography variant="h6">
                        {companyName} ({companyCode})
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
