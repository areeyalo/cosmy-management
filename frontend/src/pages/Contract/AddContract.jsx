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
    Select
} from "@mui/material";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import ContractService from "../../services/ContractService";
import moment from 'moment';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';

const AddContract = () => {
    const [companyData, setCompanyData] = useState([]);
    const [selectedCompany, setSelectedCompany] = React.useState("-1");
    const [selectedCompanyName, setSelectedCompanyName] = useState("");
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [empId, setEmpId] = useState("");

    const handleCompanyChange = (event) => {
        const selectedCompanyCode = event.target.value;
        setSelectedCompany(selectedCompanyCode);

        const selectedCompany = companyData.find(com => com.companyCode === selectedCompanyCode);
        setSelectedCompanyName(selectedCompany ? selectedCompany.companyName : "");
    };
    console.log(moment(startDate).format('YYYY-MM-DD'))

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
    }, []);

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

    const handleSaveNewContract = async () => {
        let check = await ContractService.getCheckDate(selectedCompany, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'))
        if (check == 'noactive') {
            let datas = {
                companyCode: selectedCompany,
                contractStart: moment(startDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ'),
                contractEnd: moment(endDate).format('YYYY-MM-DDTHH:mm:ss.SSSZ')
            };

            let result = await ContractService.saveOrUpdateContract(datas, empId).catch((error) => {
                AlertService.showMessageError(error.message);
                return;
            });
            if (result) {
                AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            }
        } else {
            AlertService.showMessageError("ระยะเวลาตรงกับสัญญาที่มีอยู่ของบริษัท : " + selectedCompanyName);
        }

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
                Add Contract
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
                                onChange={handleCompanyChange}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {companyData.map((com) => (
                                    <MenuItem key={com.companyCode} value={com.companyCode}>
                                        {com.companyName} ({com.companyCode})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormGroup>
                    </Box>
                </Grid>

                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company" variant="subtitle1">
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
                        </FormGroup>
                    </Box>
                </Grid>

                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company" variant="subtitle1">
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