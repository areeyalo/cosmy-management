import React, { useEffect, useState } from "react";
import {
    Grid,
    Tabs,
    Tab,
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
import PropTypes from 'prop-types';
import ProductService from "../../../../services/ProductService";
import AlertService from "../../../../services/AlertService";
import moment from 'moment';
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ProductTypeService from "../../../../services/ProductTypeService";
import BusinessService from "../../../../services/BusinessService.js";
import UnitService from "../../../../services/UnitService.js";
import Swal from "sweetalert2";
import * as XLSX from 'xlsx';
import "../../../../cssExternalStyles.css"
import { saveAs } from 'file-saver';

function CustomTabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
        </div>
    );
}

CustomTabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

function a11yProps(index) {
    return {
        id: `simple-tab-${index}`,
        'aria-controls': `simple-tabpanel-${index}`,
    };
}

const AddProuctDesc = () => {
    const [productTypeData, setProductTypeData] = useState([]);
    const [businessData, setBusinessData] = useState([]);
    const [unitData, setUnitData] = useState([]);
    const [selectedProductType, setSelectedProductType] = React.useState("-1");
    const [selectedBusiness, setSelectedBusiness] = React.useState("-1");


    const [empId, setEmpId] = useState("");
    const [productName, setProductName] = useState('');
    const [productDesc, setProductDesc] = useState('');
    const [currency, setCurrency] = useState("THB");
    const [currencyCode, setCurrencyCode] = useState("฿");
    const [productTypeId, setProductTypeId] = useState(null);
    const [building, setBuilding] = useState('');
    const [floor, setFloor] = useState('');
    const [busName, setBusName] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleClear = () => {
        setProductName('');
        setProductDesc('');
        setCurrency('');
        setCurrencyCode('');
        setProductTypeId(0);
        setBuilding('');
        setFloor('');
        setBusName('');
    }

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    const handleProductTypeChange = (event) => {
        setSelectedProductType(event.target.value);
    };

    const getProductTypeData = async () => {
        dispatch(showLoading());
        let result = await ProductTypeService.getProductTypeAllActiveData().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        setProductTypeData(result);
        dispatch(unLoading());
    };

    const handleBusinessChange = (event) => {
        setSelectedBusiness(event.target.value);
    };

    const getBusinessData = async () => {
        dispatch(showLoading());
        let result = await BusinessService.getBusinessAllActiveData().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        setBusinessData(result);
        dispatch(unLoading());
    };

    const getUnitData = async () => {
        dispatch(showLoading());
        let result = await UnitService.getUnitAllData().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        setUnitData(result);
        dispatch(unLoading());
    };

    useEffect(() => {
        getProductTypeData();
        getBusinessData();
        getUnitData();
    }, []);

    const handleSaveNewProductForm = async () => {
        setIsSubmitted(true);

        if (selectedProductType === '-1' || !productName || selectedBusiness === '-1') {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        } else if (productName.trim().length == 0) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            productName: productName,
            productDesc: productDesc,
            productTypeId: selectedProductType,
            busName: selectedBusiness,
            unitId: 1,
            flagDel: flagDel,
            createdOn: createdOn,
        };

        let result = await ProductService.saveOrUpdateFormProduct(datas, empId).catch((error) => {
            dispatch(unLoading());
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
            return;
        });
        if (result) {
            dispatch(unLoading());
            Swal.fire({
                title: "Success",
                text: "เพิ่มข้อมูลสำเร็จแล้ว",
                icon: "success",
                confirmButtonText: "OK",
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/setting/products', { state: { refresh: true } });
                    window.location.reload();
                }
            });
        }
    }

    const handleSaveNewProductFile = async () => {

        if (fileData != null) {

            setIsSubmitted(true);

            dispatch(showLoading());

            const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
            let datas = {
                createdOn: createdOn,
                fileData: fileData,
            };

            let result = await ProductService.saveOrUpdateFileProduct(datas, empId).catch((error) => {
                dispatch(unLoading());
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
                return;
            });
            if (result) {
                dispatch(unLoading());
                Swal.fire({
                    title: "Success",
                    text: "เพิ่มข้อมูลสำเร็จแล้ว",
                    icon: "success",
                    confirmButtonText: "OK",
                }).then((result) => {
                    if (result.isConfirmed) {
                        navigate('/setting/products', { state: { refresh: true } });
                        window.location.reload();
                    }
                });
            }
        } else {
            Swal.fire({
                icon: "warning",
                html: "กรุณา Upload File.",
                showCloseButton: false
            });
        }
    }

    const [fileData, setFileData] = React.useState(null);

    const handleFileUpload = (e) => {

        if (e.target.files[0].type == "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || e.target.files[0].type == "application/vnd.ms-excel") {
            const file = e.target.files[0];
            const reader = new FileReader();

            reader.onload = (event) => {
                const workbook = XLSX.read(event.target.result, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const sheetData = XLSX.utils.sheet_to_json(sheet);

                setFileData(sheetData);
            };

            reader.readAsBinaryString(file);
        } else {
            AlertService.showMessageError("file must be .xls or .xlsx only!!");
            e.target.value = null;
        }

    };

    const [value, setValue] = React.useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleLoadFormatExcel = () => {

        const data = [
            { "Product": "WB7986", "Product_Type": "Brassiere", "Business": "1M", "Description": "Brassiere 1M รุ่น WB7986" },
            { "Product": "WH9C24", "Product_Type": "Camisole", "Business": "2L", "Description": "Camisole 2L รุ่น WH9C24" }
        ];

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, "Example_Import.xlsx");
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
                Add Product Description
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
                เพิ่มข้อมูลรายละเอียดสินค้า

            </Typography>

            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs
                    value={value}
                    onChange={handleChange}
                    textColor="secondary"
                    indicatorColor="secondary"
                    aria-label="secondary tabs example">
                    <Tab label="File" {...a11yProps(0)} />
                    <Tab label="Form" {...a11yProps(1)} />
                </Tabs>
            </Box>
            <CustomTabPanel value={value} index={0}>
                <Box sx={{ display: 'flex', justifyContent: 'left', mt: 1, mb: 1, padding: '0px' }}>
                    <Button onClick={handleLoadFormatExcel}>
                        <img width="40" height="40" src="https://img.icons8.com/color/48/export-excel.png" alt="export-excel" />
                        <b>&nbsp; Load Format Import.</b>
                    </Button>
                </Box>
                <br></br>
                File Upload (<span style={{ color: "red" }}>&nbsp; .xls or .xlsx only!! </span>)
                <br />
                <div>
                    <input type="file" onChange={handleFileUpload} />

                    <Box sx={{ display: 'flex', justifyContent: 'left', mt: 5, mb: 5, paddingRight: '16px' }}>
                        <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px", margin: "0px;" }} onClick={handleSaveNewProductFile}>
                            Save
                        </Button>
                    </Box>
                </div>

            </CustomTabPanel>
            <CustomTabPanel value={value} index={1} sx={{ padding: "0px" }}>
                <Grid container spacing={2} mt={3} sx={{ padding: "0px", marginTop: "0px" }}>
                    <Grid item xs={6} md={6}>
                        <Box p={2} component="form">
                            <FormGroup>
                                <InputLabel
                                    id="label-select-productType"
                                    variant="subtitle1"
                                >
                                    ประเภทสินค้า
                                </InputLabel>
                                <Select
                                    labelId="label-select-productType"
                                    id="select-productType"
                                    value={selectedProductType}
                                    label="ProductType"
                                    onChange={handleProductTypeChange}
                                    fullWidth
                                    required
                                    error={isSubmitted && selectedProductType === '-1'}
                                >
                                    <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                    {productTypeData.map((pdty) => (
                                        <MenuItem value={pdty.productTypeId}>{pdty.productTypeName}</MenuItem>
                                    ))}
                                </Select>
                                {isSubmitted && selectedProductType === '-1' && (
                                    <FormHelperText error>กรุณาเลือกประเภทสินค้า</FormHelperText>
                                )}
                            </FormGroup>
                        </Box>
                    </Grid>
                    <Grid item xs={6} md={6}>
                        <Box p={2} component="form">
                            <FormGroup>
                                <InputLabel
                                    id="label-select-busName"
                                    variant="subtitle1"
                                >
                                    ประเภทธุรกิจ
                                </InputLabel>
                                <Select
                                    labelId="label-select-busName"
                                    id="select-busName"
                                    value={selectedBusiness}
                                    label="busName"
                                    onChange={handleBusinessChange}
                                    fullWidth
                                    required
                                    error={isSubmitted && selectedBusiness === '-1'}
                                >
                                    <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                    {businessData.map((bus) => (
                                        <MenuItem value={bus.busId}>{bus.busName} - {bus.busDesc}</MenuItem>
                                    ))}
                                </Select>
                                {isSubmitted && selectedBusiness === '-1' && (
                                    <FormHelperText error>กรุณาเลือกประเภทธุรกิจ</FormHelperText>
                                )}
                            </FormGroup>
                        </Box>
                    </Grid>
                    <Grid item xs={6} md={6}>
                        <Box p={2} component="form">
                            <TextField
                                required
                                error={isSubmitted && (!productName || productName.trim().length == 0)}
                                helperText={isSubmitted && (!productName || productName.trim().length == 0) ? "กรุณากรอกสินค้า" : ""}
                                margin="normal"
                                id="productName"
                                label="สินค้า"
                                name="productName"
                                autoComplete="productName"
                                variant="standard"
                                fullWidth
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                                inputProps={{ maxLength: 255 }} />
                        </Box>
                    </Grid>
                    <Grid item xs={6} md={6}>
                        <Box p={2} component="form">
                            <TextField
                                margin="normal"
                                id="productDesc"
                                label="รายละเอียด"
                                name="productDesc"
                                autoComplete="productDesc"
                                variant="standard"
                                fullWidth
                                value={productDesc}
                                onChange={(e) => setProductDesc(e.target.value)}
                                inputProps={{ maxLength: 255 }} />
                        </Box>
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5, mb: 5, paddingRight: '16px' }}>
                    <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewProductForm}>
                        Save
                    </Button>
                </Box>
            </CustomTabPanel>

        </TableContainer >
    )
}

export default AddProuctDesc;