import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    Typography,
    TableContainer,
    Paper,
    TextField,
    FormGroup,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText
} from "@mui/material";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";

const AddCompany = () => {
    const [empId, setEmpId] = useState("");
    const [companyName, setCompanyName] = useState('');
    const [companyDesc, setCompanyDesc] = useState('');
    const [companyCode, setCompanyCode] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [parentCompany, setParentCompany] = useState([]);
    const [selectCompanyCode, setSelectCompanyCode] = useState("-1");
    const [selectCompany, setSelectCompany] = useState("-1");
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getParentCompanyData();
    }, []);

    const getParentCompanyData = async () => {
        dispatch(showLoading());
        let result = await CompanyService.getParentCompanyData().catch((error) => {
            if (error) {
                dispatch(unLoading());
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setParentCompany(result);
        dispatch(unLoading());
    };

    const handleSaveNewCompany = async () => {
        setIsSubmitted(true);

        if (!companyName || !companyDesc || !companyCode || selectCompany === '-1' || (selectCompany !== "noParent" && selectCompanyCode === '-1')) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }
        dispatch(showLoading());
        let datas = {
            companyName: companyName,
            companyDesc: companyDesc,
            companyCode: companyCode,
            flagDel: flagDel,
            parentCompany: selectCompanyCode !== "-1" &&  selectCompanyCode !== "ไม่มีบริษัทหลัก" ? selectCompanyCode : null
        };
        let result = await CompanyService.saveOrUpdateCompany(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
            return;
        });
    
        if (result) {
            dispatch(unLoading());
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            window.location.reload();
        }
    };
    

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
            Add Company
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
            เพิ่มข้อมูลบริษัท
        </Typography>
        <Grid container spacing={2} mt={3}>
            <Grid item xs={4} md={4}>
                <Box p={2} component="form">
                    <TextField
                        margin="normal"
                        id="companyName"
                        label="ชื่อบริษัท"
                        name="companyName"
                        autoComplete="companyName"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !companyName}
                        helperText={isSubmitted && !companyName ? "กรุณากรอกชื่อบริษัท" : ""}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        inputProps={{ maxLength: 200 }} 
                    />
                </Box>
            </Grid>
            <Grid item xs={4} md={4}>
                <Box p={2} component="form">
                    <TextField
                        margin="normal"
                        id="companyDesc"
                        label="รายละเอียดบริษัท"
                        name="companyDesc"
                        autoComplete="companyDesc"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !companyDesc}
                        helperText={isSubmitted && !companyDesc ? "กรุณากรอกรายละเอียดบริษัท" : ""}
                        value={companyDesc}
                        onChange={(e) => setCompanyDesc(e.target.value)}
                        inputProps={{ maxLength: 200 }} 
                    />
                </Box>
            </Grid>

            <Grid item xs={4}>
                <Box p={2} component="form">
                    <TextField
                        margin="normal"
                        id="companyCode"
                        label="รหัสบริษัท"
                        name="companyCode"
                        autoComplete="companyCode"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !companyCode}
                        helperText={isSubmitted && !companyCode ? "กรุณากรอกรหัสบริษัท" : ""}
                        value={companyCode}
                        onChange={(e) => setCompanyCode(e.target.value)}
                        inputProps={{ maxLength: 50 }} 
                    />
                </Box>
            </Grid>
            <Grid item xs={4} md={4}>
                <Box p={2} component="form">
                    <FormGroup>
                        <InputLabel id="label-select-company" variant="subtitle1">
                            เลือกลักษณะบริษัท
                        </InputLabel>
                        <Select
                            labelId="label-select-company"
                            id="select-company"
                            value={selectCompany}
                            label="Company"
                            required
                            error={isSubmitted && selectCompany === '-1'}
                            onChange={(e) => setSelectCompany(e.target.value)}
                            fullWidth
                        >
                            <MenuItem value="-1">กรุณาเลือก</MenuItem>
                            <MenuItem value="noParent">ไม่มีบริษัทหลัก</MenuItem>
                            <MenuItem value="haveParent">มีบริษัทหลัก</MenuItem>
                        </Select>
                        {isSubmitted && selectCompany === '-1' && (
                            <FormHelperText error>กรุณาเลือกลักษณะบริษัท</FormHelperText>
                        )}
                    </FormGroup>
                </Box>
            </Grid>
            {selectCompany !== "noParent" && selectCompany !== "-1" && (
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company-parent" variant="subtitle1">
                                บริษัทหลัก
                            </InputLabel>
                            <Select
                                labelId="label-select-company-parent"
                                id="select-company-parent"
                                value={selectCompanyCode}
                                label="Company"
                                required
                                error={isSubmitted && selectCompanyCode === '-1'}
                                onChange={(e) => setSelectCompanyCode(e.target.value)}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {parentCompany.map((con) => (
                                    <MenuItem key={con.companyId} value={con.companyCode}>
                                        {con.companyName} ({con.companyCode})
                                    </MenuItem>
                                ))}
                            </Select>
                            {isSubmitted && selectCompanyCode === '-1' && (
                                <FormHelperText error>กรุณาเลือกบริษัทหลัก</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
            )}
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
            <Button 
                variant="contained" 
                sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }}
                onClick={handleSaveNewCompany}
            >
                Save
            </Button>
        </Box>
    </TableContainer>
    )
}

export default AddCompany;