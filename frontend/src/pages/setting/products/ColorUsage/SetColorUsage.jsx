import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    MenuItem,
    Select,
    FormControl,
    Button,
    Typography,
    TableContainer,
    Table,
    TableHead,
    Breadcrumbs,
    Link,
    TableRow,
    TableCell,
    TableBody,
    Paper,
    styled,
    Alert,
    TextField,
    FormGroup,
    Autocomplete,
    InputLabel,
} from "@mui/material";
import { tableCellClasses } from "@mui/material/TableCell";
import ProductService from "../../../../services/ProductService";
import AlertService from "../../../../services/AlertService";
import Swal from "sweetalert2";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { useParams } from "react-router-dom";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: "#68939F",
        color: theme.palette.common.white,
        fontSize: "15px",
        borderBottom: "none",
        padding: "3px"
    },
}));


const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover, // สีเทาอ่อนสำหรับแถวคี่
    },
    '&:nth-of-type(even)': {
        backgroundColor: theme.palette.common.white, // สีขาวสำหรับแถวคู่
    },
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

const ColorUsage = () => {
    const { productId, productName } = useParams();
    const [productData, setProductData] = useState([]);
    const [productColors, setProductColors] = useState([]);
    const [colorUsage, setColorUsage] = useState([]);

    const [color_Id, setColor_Id] = useState([]);
    const [product_Name, setProduct_Name] = useState([]);
    const [colorCode, setColorCode] = useState([]);
    const [flagDel, setFlagDel] = useState([]);

    const [empId, setEmpId] = useState("");
    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
        handleSearch();
    }, []);

    console.log("empoyee Id:", empId);

    const dispatch = useDispatch();

    const getProductData = async () => {
        dispatch(showLoading());
        try {
            let result = await ProductService.getAllProductDataSortByName();
            if (result) {
                setProductData(result);
            } else {
                setProductData([]); // Ensure it's always an array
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

    useEffect(() => {
        getProductData();
    }, []);


    //update color
    const getProductColors = async (productId) => {
        if (!productId) {
            AlertService.showMessageError("กรุณาเลือกสินค้าให้ถูกต้อง");
            return;
        }

        dispatch(showLoading());
        try {
            let result = await ProductService.getProductColors(productId);

            if (!result || result.length === 0) {
                dispatch(unLoading());
                AlertService.showMessageError("ไม่พบสีสำหรับสินค้านี้");

                return;

            }

            setProductColors(result);

            // ✅ อัปเดตสถานะ colorUsage จาก flagDel
            setColorUsage(
                result.reduce((acc, color) => {
                    acc[color.colorSap] = color.inactive === "1"; // สีที่ไม่ใช้ = true
                    return acc;
                }, {})
            );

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

    const handleSearch = () => {
        if (productId && productId !== "-1") {
            getProductColors(productId);
        } else {
            AlertService.showMessageError("ไม่พบสินค้า");
        }
    };

    const handleToggleUsage = (colorSap) => {
        setColorUsage((prev) => ({
            ...prev,
            [colorSap]: !prev[colorSap],
        }));
    };

    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        return new Date(date.getTime() + 7 * 60 * 60 * 1000)
            .toISOString()
        //.split('.')[0]; // ตัด milliseconds ออก
    };

    //update color
    const handleSave = async () => {
        if (!productId) {
            AlertService.showMessageError("กรุณาเลือกสินค้า");
            return;
        }

        dispatch(showLoading());

        try {
            // สร้างอาร์เรย์ updateData เฉพาะสีที่ต้องเปลี่ยนสถานะ
            let updateData = productColors
                .map((color) => ({
                    productId: productId,
                    colorCode: color.colorSap,
                    inactive: colorUsage[color.colorSap] ? "1" : "",
                    created_By: empId,
                    created_On: formatTimestamp(new Date())
                }))


            console.log("Request Data: ", updateData);

            // Call API to save the updates
            await ProductService.saveOrUpdateProductColorFlagDel(productId, updateData);

            AlertService.showMessageSuccess("บันทึกข้อมูลเรียบร้อย");

            // ✅ โหลดข้อมูลสีใหม่หลังบันทึก
            getProductColors(productId);
            setTimeout(() => {
                window.location.reload();
            }, 1500);

        } catch (error) {
            dispatch(unLoading());
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            }
        }

        dispatch(unLoading());
    };

    const handleNewColor = async () => {
        Swal.fire({
            icon: "warning",
            title: "คุณแน่ใจใช่หรือไม่?",
            html: `ต้องการดึงข้อมูลสีทั้งหมดของ <strong>สินค้า ${productName}</strong> </br>ใหม่อีกครั้ง`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                dispatch(showLoading());
                let result = await ProductService.getNewMasterColors(
                    productName,
                    empId
                ).catch((error) => {

                    if (error?.status === 401) {
                        return null;
                    } else {
                        AlertService.showMessageErrorAPI(error);
                        return null;
                    }
                });
                if (result === "success") {
                    Swal.fire({
                        title: "Success",
                        text: "ดำเนินการสำเร็จ",
                        icon: "success",
                        confirmButtonText: "OK",
                    }).then((result) => {
                        if (result.isConfirmed) {
                            window.location.reload();
                            getProductData();
                        }
                    });
                }
            }
            dispatch(unLoading());
        });
    };

    return (
        <Grid
            container

            sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
            alignItems="center"
            justifyContent="center"
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs aria-label="breadcrumb" sx={{ padding: "1rem" }}>
                    <Link underline="hover" color="primary.main" href='#'>
                        Settings
                    </Link>
                    <Link underline="hover" color="primary.main" href={`/setting/products`}>
                        Product
                    </Link>
                    <Typography color="primary.main">Manage Color</Typography>
                </Breadcrumbs>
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
                        Manage Color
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
                        จัดการสี
                    </Typography>

                    <Grid container spacing={2} mt={1} p={2}>
                        <Grid item xs={12} sm={8} md={8} lg={8} display="flex" alignItems="center">
                            <Box component="form" sx={{ display: "flex", alignItems: "center", width: "100%" }}>
                                <FormGroup sx={{ flexGrow: 1, marginRight: "30px" }}>
                                    <InputLabel id="label-select-productType" variant="subtitle1" sx={{ marginBottom: "10px" }}>
                                        สินค้า
                                    </InputLabel>
                                    <TextField
                                        required
                                        disabled
                                        margin="normal"
                                        id="productName"
                                        name="productName"
                                        autoComplete="productName"
                                        variant="standard"
                                        fullWidth
                                        value={productName}
                                        inputProps={{ maxLength: 255 }} />
                                </FormGroup>
                                <Button
                                    variant="contained"
                                    sx={{
                                        font: "bold 16px NotoSansThai",
                                        borderRadius: "10px",
                                        minWidth: "120px",
                                        display: "flex",
                                        alignSelf: "flex-end",
                                    }}
                                    onClick={handleSearch}
                                >
                                    ค้นหา
                                </Button>
                                &nbsp;
                                <Button
                                    variant="contained"
                                    color="warning"
                                    sx={{
                                        font: "bold 16px NotoSansThai",
                                        borderRadius: "10px",
                                        minWidth: "120px",
                                        display: "flex",
                                        alignSelf: "flex-end",
                                    }}
                                    onClick={handleNewColor}
                                >
                                    Master
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>


                    <Table aria-label="color usage table">
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="center">#</StyledTableCell>
                                <StyledTableCell align="center">สี</StyledTableCell>
                                <StyledTableCell align="center">Color Code</StyledTableCell>
                                <StyledTableCell align="center">สถานะ</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {productColors && productColors.length > 0 ? (
                                productColors.map((color, index) => (
                                    <StyledTableRow key={index}>
                                        <StyledTableCell align="center">{index + 1}</StyledTableCell>
                                        <StyledTableCell align="center">
                                            <Box
                                                sx={{
                                                    width: "40px",
                                                    height: "40px",
                                                    borderRadius: "50%",
                                                    backgroundColor: color.colorCodeHex,
                                                    border: "2px solid black",
                                                    margin: "auto",
                                                }}
                                            />
                                        </StyledTableCell>
                                        <StyledTableCell align="center">{color.colorSap}</StyledTableCell>
                                        <StyledTableCell align="center">
                                            <Button
                                                variant="contained"
                                                color={colorUsage[color.colorSap] ? "grey" : "primary"}
                                                onClick={() => handleToggleUsage(color.colorSap)}
                                            >
                                                {colorUsage[color.colorSap] ? "ไม่ใช้งาน" : "ใช้งาน"}
                                            </Button>
                                        </StyledTableCell>
                                    </StyledTableRow>
                                ))

                            ) : (
                                <Alert key="warning" variant="warning" className="text-center">
                                    Order Not Found.
                                </Alert>
                            )}
                        </TableBody>
                    </Table>

                    <Box sx={{ display: "flex", justifyContent: "right", marginTop: "2rem", marginBottom: "1rem" }}>
                        <Button
                            variant="contained"
                            color="success"
                            sx={{ width: '150px', font: 'bold 16px NotoSansThai', borderRadius: "10px" }}
                            onClick={handleSave}
                        >
                            Save
                        </Button>
                    </Box>
                </TableContainer>
            </Grid>
        </Grid>
    );
};

export default ColorUsage;
