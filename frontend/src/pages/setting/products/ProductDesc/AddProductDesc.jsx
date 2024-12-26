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
    FormControlLabel,
    Checkbox,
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
import UnitService from "../../../../services/UnitService";
import { NumericFormat } from 'react-number-format';
import Swal from "sweetalert2";
import * as XLSX from 'xlsx';
import "../../../../styleCss.css";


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
    const [unitData, setUnitData] = useState([]);
    const [selectedProductType, setSelectedProductType] = React.useState("-1");
    const [selectedUnit, setSelectedUnit] = React.useState("-1");


    const [empId, setEmpId] = useState("");
    const [productName, setProductName] = useState('');
    const [productDesc, setProductDesc] = useState('');
    const [minPrice, setMinPrice] = useState(0.00);
    const [maxPrice, setMaxPrice] = useState(0.00);
    const [maxPriceHex, setMaxPriceHex] = useState('');
    const [currency, setCurrency] = useState("THB");
    const [currencyCode, setCurrencyCode] = useState("฿");
    const [productTypeId, setProductTypeId] = useState(null);
    const [building, setBuilding] = useState('');
    const [floor, setFloor] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleClear = () => {
        setProductName('');
        setProductDesc('');
        setMinPrice('');
        setMaxPrice('');
        setMaxPriceHex('');
        setCurrency('');
        setCurrencyCode('');
        setProductTypeId(0);
        setBuilding('');
        setFloor('');
    }

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    const handleProductTypeChange = (event) => {
        setSelectedProductType(event.target.value);
    };

    const getProductTypeData = async () => {
        dispatch(showLoading());
        let result = await ProductTypeService.getProductTypeAllData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setProductTypeData(result);
        dispatch(unLoading());
    };

    const handleUnitChange = (event) => {
        setSelectedUnit(event.target.value);
    };

    useEffect(() => {
        getProductTypeData();
        getUnitData();
    }, []);

    const getUnitData = async () => {
        dispatch(showLoading());
        let result = await UnitService.getUnitAllData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setUnitData(result);
        dispatch(unLoading());
    };

    const handleSaveNewProductForm = async () => {
        setIsSubmitted(true);

        if (selectedProductType === '-1' || !productName || selectedUnit === '-1' || !minPrice || !maxPrice || !building || !floor) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        } else if (productName.trim().length == 0 || (minPrice.trim().length == 0 && minPrice > 0) || (maxPrice.trim().length == 0 && maxPrice > 0) || building.trim().length == 0 || floor.trim().length == 0) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            productName: productName,
            productDesc: productDesc,
            minPrice: minPrice,
            maxPrice: maxPrice,
            building: building,
            floor: floor,
            productTypeId: selectedProductType,
            unitId: selectedUnit,
            flagDel: flagDel,
            createdOn: createdOn,
        };

        let result = await ProductService.saveOrUpdateProductForm(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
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
        setIsSubmitted(true);

        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            createdOn: createdOn,
            fileData: fileData,
        };

        let result = await ProductService.saveOrUpdateFileProduct(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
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

    const [fileData, setFileData] = React.useState(null);

    const handleFileUpload = (e) => {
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
    };

    const [value, setValue] = React.useState(0);

    const handleChange = (event, newValue) => {
        setValue(newValue);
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
                File Upload
                <br></br>
                <div>
                    <input type="file" onChange={handleFileUpload} />
                    <Box sx={{ display: 'flex', justifyContent: 'left', mt: 5, mb: 5, paddingRight: '16px' }}>
                        <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px", margin: "0px;" }} onClick={handleSaveNewProductFile}>
                            Save
                        </Button>
                    </Box>
                    {fileData && (
                        <div>
                            <h2>Imported Data:</h2>
                            <pre>{JSON.stringify(fileData, null, 2)}</pre>
                        </div>
                    )}
                </div>

            </CustomTabPanel>
            <CustomTabPanel value={value} index={1} sx={{ padding: "0px" }}>
                <Grid container spacing={2} mt={3} sx={{ padding: "0px", marginTop: "0px" }}>
                    <Grid item xs={4} md={4}>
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
                    <Grid item xs={4} md={4}>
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
                                inputProps={{ maxLength: 255 }}
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={4} md={4}>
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
                                inputProps={{ maxLength: 255 }}
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={4} md={4}>
                        <Box p={2} component="form">
                            <FormGroup>
                                <InputLabel
                                    id="label-select-unit"
                                    variant="subtitle1"
                                >
                                    หน่วยราคา
                                </InputLabel>
                                <Select
                                    labelId="label-select-unit"
                                    id="select-unit"
                                    value={selectedUnit}
                                    label="unit"
                                    onChange={handleUnitChange}
                                    fullWidth
                                    required
                                    error={isSubmitted && selectedUnit === '-1'}
                                >
                                    <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                    {unitData.map((unit) => (
                                        <MenuItem value={unit.unitId}>({unit.unitSign}) {unit.unitName}</MenuItem>
                                    ))}
                                </Select>
                                {isSubmitted && selectedUnit === '-1' && (
                                    <FormHelperText error>กรุณาเลือกหน่วย</FormHelperText>
                                )}
                            </FormGroup>
                        </Box>
                    </Grid>
                    <Grid item xs={4} md={4}>
                        <Box p={2} component="form">
                            <TextField
                                required
                                error={isSubmitted && (!building || building.trim().length == 0)}
                                helperText={isSubmitted && (!building || building.trim().length == 0) ? "กรุณากรอกอาคาร" : ""}
                                margin="normal"
                                id="building"
                                label="อาคาร"
                                variant="standard"
                                fullWidth
                                value={building}
                                onChange={(e) => setBuilding(e.target.value)}
                                inputProps={{ maxLength: 255 }}
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={4} md={4}>
                        <Box p={2} component="form">
                            <TextField
                                required
                                error={isSubmitted && (!floor || floor.trim().length == 0)}
                                helperText={isSubmitted && (!floor || floor.trim().length == 0) ? "กรุณากรอกชั้น" : ""}
                                margin="normal"
                                id="floor"
                                label="ชั้น"
                                variant="standard"
                                fullWidth
                                value={floor}
                                onChange={(e) => setFloor(e.target.value)}
                                inputProps={{ maxLength: 255 }}
                            />
                        </Box>
                    </Grid>
                    <Grid item xs={4} md={4}>
                        <Box p={2} component="form">
                            <NumericFormat
                                required
                                error={isSubmitted && (!minPrice || minPrice.trim().length == 0)}
                                helperText={isSubmitted && (!minPrice || minPrice.trim().length == 0 || minPrice <= 0) ? "กรุณากรอกราคา" : ""}
                                value={minPrice}
                                thousandSeparator
                                customInput={TextField}
                                margin="normal"
                                id="minPrice"
                                label="ราคา(ต่ำสุด)"
                                variant="outlined"
                                fullWidth
                                onChange={(e) => setMinPrice(e.target.value)}
                                inputProps={{ maxLength: 255 }}
                            />
                        </Box>
                    </Grid>

                    <Grid item xs={4} md={4}>
                        <Box p={2} component="form">
                            <NumericFormat
                                required
                                error={isSubmitted && (!maxPrice || maxPrice.trim().length == 0)}
                                helperText={isSubmitted && (!maxPrice || maxPrice.trim().length == 0 || maxPrice <= 0) ? "กรุณากรอกราคา" : ""}
                                value={maxPrice}
                                thousandSeparator
                                customInput={TextField}
                                margin="normal"
                                id="maxPrice"
                                label="ราคา(สูงสุด)"
                                variant="outlined"
                                fullWidth
                                onChange={(e) => setMaxPrice(e.target.value)}
                                inputProps={{ maxLength: 255 }}
                            />
                        </Box>
                    </Grid>
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5, mb: 5, paddingRight: '16px' }}>
                    <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewProductForm}>
                        Save
                    </Button>
                </Box>
            </CustomTabPanel>


        </TableContainer>
    )
}

export default AddProuctDesc;