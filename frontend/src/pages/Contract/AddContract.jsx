import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    Typography,
    TextField,
    TableContainer,
    Paper,
    FormGroup,
    InputLabel,
    MenuItem,
    Select,
    FormHelperText
} from "@mui/material";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import ContractService from "../../services/ContractService";
import moment from 'moment';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';

const AddContract = () => {
    const [companyData, setCompanyData] = useState([]);
    const [selectedCompany, setSelectedCompany] = useState("-1");
    const [selectedCompanyName, setSelectedCompanyName] = useState("");
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [empId, setEmpId] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleCompanyChange = (event) => {
        const selectedCompanyId = event.target.value;
        setSelectedCompany(selectedCompanyId);

        const selectedCompany = companyData.find(com => com.companyId === selectedCompanyId);
        setSelectedCompanyName(selectedCompany ? selectedCompany.companyName : "");
    };

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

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
        if (result) {
            setCompanyData(result);
        } else {
            setCompanyData([]);
        }
        dispatch(unLoading());
    };

    const handleSaveNewContract = async () => {
        setIsSubmitted(true);

        if (selectedCompany === '-1' || !startDate || !endDate) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        let check = await ContractService.getCheckDate(selectedCompany, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'))
        if (check == 'noactive') {
            let datas = {
                companyId: selectedCompany,
                contractStart: moment(startDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
                contractEnd: moment(endDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ')
            };
            dispatch(showLoading());
            let result = await ContractService.saveOrUpdateContract(datas, empId).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            if (result) {
                AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
                setSelectedCompany("-1");
                setStartDate(null);
                setEndDate(null);
                setIsSubmitted(false);
                navigate('/setting/contracts', { state: { refresh: true } });
            }
        } else {
            AlertService.showMessageError("ระยะเวลาตรงกับสัญญาที่มีอยู่ของบริษัท : " + selectedCompanyName);
        }
        dispatch(unLoading());
    }

    return (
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
            <Typography
                variant="subtitle"
                sx={{
                    marginLeft: "1rem",
                    paddingBottom: "1rem",
                    marginTop: "1rem",
                    color: "#9b9b9b",
                }}
            >
                เพิ่มข้อมูลสัญญา
            </Typography>
            <Grid container spacing={2} mt={3}>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company" variant="subtitle1">
                                รายชื่อบริษัท
                            </InputLabel>
                            <Select
                                labelId="label-select-company"
                                id="select-company"
                                value={selectedCompany}
                                label="Company"
                                required
                                error={isSubmitted && selectedCompany === '-1'}
                                onChange={handleCompanyChange}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {companyData.map((com) => (
                                    <MenuItem key={com.companyId} value={com.companyId}>
                                        {com.companyName} ({com.customerSAP})
                                    </MenuItem>
                                ))}
                            </Select>
                            {isSubmitted && selectedCompany === '-1' && (
                                <FormHelperText error>กรุณาเลือกลักษณะบริษัท</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>

                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company" variant="subtitle1" required>
                                วันที่เริ่มต้น
                            </InputLabel>
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                <DatePicker
                                    value={startDate}
                                    required
                                    error={isSubmitted && !startDate}
                                    onChange={(newValue) => setStartDate(newValue)}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    maxDate={endDate}
                                />
                            </LocalizationProvider>
                            {isSubmitted && !startDate && (
                                <FormHelperText error>กรุณาเลือกวันที่เริ่มต้น</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>

                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company" variant="subtitle1" required>
                                วันที่สิ้นสุด
                            </InputLabel>
                            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                <DatePicker
                                    value={endDate}
                                    required
                                    error={isSubmitted && !endDate}
                                    onChange={(newValue) => setEndDate(newValue)}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    minDate={startDate}
                                />
                            </LocalizationProvider>
                            {isSubmitted && !endDate && (
                                <FormHelperText error>กรุณาเลือกวันที่สิ้นสุด</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
                <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewContract}>
                    Save
                </Button>
            </Box>
        </TableContainer>
    );
};

export default AddContract;