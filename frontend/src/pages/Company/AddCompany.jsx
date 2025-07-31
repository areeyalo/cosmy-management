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
import ShippingAddressService from "../../services/ShippingAddressService";

const AddCompany = () => {
    const [empId, setEmpId] = useState("");
    const [companyName, setCompanyName] = useState('');
    const [companyDesc, setCompanyDesc] = useState('');
    const [companyId, setCompanyId] = useState('');
    const [customerSAP, setcustomerSAP] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [parentCompany, setParentCompany] = useState([]);
    const [selectCompanyId, setselectCompanyId] = useState("-1");
    const [selectCompany, setSelectCompany] = useState("-1");

    const [shipPhone, setShipPhone] = useState('');
    const [shipAddress, setShipAddress] = useState('');
    const [shipDistrict, setShipDistrict] = useState('');
    const [shipProvince, setShipProvince] = useState('');
    const [shipPostcode, setShipPostcode] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const [shipNo, setShipNo] = useState('');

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
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        if (result) {
            setParentCompany(result);
        } else {
            setParentCompany([]);
        }

        dispatch(unLoading());
    };

    const fetchParentCompanyShippingAddress = async (parentCompany) => {
        dispatch(showLoading());
        try {
            const parentShippingData = await ShippingAddressService.getShippingData(parentCompany);
            if (parentShippingData) {
                setShipAddress(parentShippingData.shipAddress);
                setShipDistrict(parentShippingData.shipDistrict);
                setShipProvince(parentShippingData.shipProvince);
                setShipPostcode(parentShippingData.shipPostcode);
                setShipPhone(parentShippingData.shipPhone);
            }
        } catch (error) {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        }
        dispatch(unLoading());
    };

    const handleSaveNewCompany = async () => {
        setIsSubmitted(true);

        if (!companyName || !companyDesc || !customerSAP || selectCompany === '-1' || (selectCompany !== "noParent" && selectCompanyId === '-1')) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        if (selectCompany === "noParent" && (!shipPhone || !shipAddress || !shipDistrict || !shipProvince || !shipPostcode)) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());

        let datas1 = {
            companyName: companyName,
            companyDesc: companyDesc,
            companyId: companyId,
            customerSAP: customerSAP,
            flagDel: flagDel,
            parentCompany: selectCompanyId !== "-1" && selectCompanyId !== "ไม่มีบริษัทหลัก" ? selectCompanyId : null,

        };

        let result1 = await CompanyService.saveOrUpdateCompany(datas1, empId)
            .catch((error) => {
                dispatch(unLoading());
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });

        if (result1 && result1.companyId) {

            if (selectCompanyId !== "-1" && selectCompanyId !== "noParent") {

                let shipChild = await fetchParentCompanyShippingAddress(selectCompanyId);
            }

            let datas2 = {
                shipPhone: shipPhone,
                shipAddress: shipAddress,
                shipDistrict: shipDistrict,
                shipProvince: shipProvince,
                shipPostcode: shipPostcode,
                shipNo: shipNo,
                companyId: companyId
            };

            datas2.companyId = result1.companyId;


            if (selectCompanyId !== "-1" && selectCompanyId !== "noParent") {

            } else {

                let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId)
                    .catch((error) => {
                        dispatch(unLoading());
                        if (error?.status === 401) {
                            return null;
                        } else {
                            AlertService.showMessageError(error.message);
                            return null;
                        }
                    });
            }
        };

        dispatch(unLoading());
        AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
        window.location.reload();
    }

    const removeSpecialCharacters = (value) => {
        return value.replace(/[^a-zA-Z0-9ก-๙\s]/g, "");
    };

    const formatPhoneNumber = (value) => {
        return value.replace(/[^0-9-]/g, "");
    };

    const formatPostCode = (value) => {
        return value.replace(/[^0-9]/g, "");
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
                            onChange={(e) => setCompanyName(removeSpecialCharacters(e.target.value))}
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
                            onChange={(e) => setCompanyDesc(removeSpecialCharacters(e.target.value))}
                            inputProps={{ maxLength: 200 }}
                        />
                    </Box>
                </Grid>

                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="customerSAP"
                            label="Customer SAP"
                            name="customerSAP"
                            autoComplete="customerSAP"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !customerSAP}
                            helperText={isSubmitted && !customerSAP ? "กรุณากรอก Customer SAP" : ""}
                            value={customerSAP}
                            onChange={(e) => setcustomerSAP(removeSpecialCharacters(e.target.value))}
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
                                    value={selectCompanyId}
                                    label="Company"
                                    required
                                    error={isSubmitted && selectCompanyId === '-1'}
                                    onChange={(e) => setselectCompanyId(e.target.value)}
                                    fullWidth
                                >
                                    <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                    {parentCompany.map((con) => (
                                        <MenuItem key={con.companyId} value={con.companyId}>
                                            {con.companyName} ({con.customerSAP})
                                        </MenuItem>
                                    ))}
                                </Select>
                                {isSubmitted && selectCompanyId === '-1' && (
                                    <FormHelperText error>กรุณาเลือกบริษัทหลัก</FormHelperText>
                                )}
                            </FormGroup>
                        </Box>
                    </Grid>
                )}
            </Grid>

            {selectCompany === "noParent" && (
                <>
                    <br></br>

                    <br></br>
                    <Typography
                        variant="subtitle"
                        sx={{
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                            color: "#9b9b9b",
                        }}
                    >
                        ที่อยู่ของบริษัท
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="shipAddress"
                                    label="สถานที่อยู่ (Ex. 132 ซอย เจริญราษฎร์ 7 แขวงบางโคล่)"
                                    name="shipAddress"
                                    autoComplete="shipAddress"
                                    variant="standard"
                                    fullWidth
                                    required
                                    error={isSubmitted && !shipAddress}
                                    helperText={isSubmitted && !shipAddress ? "กรุณากรอก สถานที่อยู่" : ""}
                                    value={shipAddress}
                                    onChange={(e) => setShipAddress(removeSpecialCharacters(e.target.value))}
                                    inputProps={{ maxLength: 200 }}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="shipDistrict"
                                    label="เขต (Ex. เขตบางคอแหลม)"
                                    name="shipDistrict"
                                    autoComplete="shipDistrict"
                                    variant="standard"
                                    fullWidth
                                    required
                                    error={isSubmitted && !shipDistrict}
                                    helperText={isSubmitted && !shipDistrict ? "กรุณากรอก เขต" : ""}
                                    value={shipDistrict}
                                    onChange={(e) => setShipDistrict(removeSpecialCharacters(e.target.value))}
                                    inputProps={{ maxLength: 200 }}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="shipProvince"
                                    label="จังหวัด (Ex. กรุงเทพมหานคร)"
                                    name="shipProvince"
                                    autoComplete="shipProvince"
                                    variant="standard"
                                    fullWidth
                                    required
                                    error={isSubmitted && !shipProvince}
                                    helperText={isSubmitted && !shipProvince ? "กรุณากรอก จังหวัด" : ""}
                                    value={shipProvince}
                                    onChange={(e) => setShipProvince(removeSpecialCharacters(e.target.value))}
                                    inputProps={{ maxLength: 200 }}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="shipPostcode"
                                    label="รหัสไปรษณีย์ (Ex. 10120)"
                                    name="shipPostcode"
                                    autoComplete="shipPostcode"
                                    variant="standard"
                                    fullWidth
                                    required
                                    error={isSubmitted && !shipPostcode}
                                    helperText={isSubmitted && !shipPostcode ? "กรุณากรอก รหัสไปรษณีย์" : ""}
                                    value={shipPostcode}
                                    onChange={(e) => setShipPostcode(formatPostCode(e.target.value))}
                                    inputProps={{ maxLength: 5 }}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="shipPhone"
                                    label="เบอร์ติดต่อ (Ex. 0123456789)"
                                    name="shipPhone"
                                    autoComplete="shipPhone"
                                    variant="standard"
                                    fullWidth
                                    required
                                    error={isSubmitted && !shipPhone}
                                    helperText={isSubmitted && !shipPhone ? "กรุณากรอก เบอร์ติดต่อ" : ""}
                                    value={shipPhone}
                                    onChange={(e) => setShipPhone(formatPhoneNumber(e.target.value))}
                                    inputProps={{ maxLength: 20 }}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </>
            )}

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