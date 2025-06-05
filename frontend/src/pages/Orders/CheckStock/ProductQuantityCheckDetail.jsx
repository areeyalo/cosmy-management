import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    Grid,
    Button,
    Typography,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    Box
} from "@mui/material";
import OrderService from "../../../services/OrderService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import Swal from "sweetalert2";
import { useNavigate } from 'react-router-dom';
import { useLocation } from "react-router-dom";
import ConfirmOrder from "../../../components/Order/OrderDetail/ConfirmOrder";
import ConfirmOrderSummary from "../../../components/Order/OrderSummary/ConfirmOrderSummary";

const ProductQuantityCheckDetail = () => {
    const location = useLocation();
    const { orderNo } = useParams();
    const [orderData, setOrderData] = useState("");
    const [productName, setProductName] = useState('');
    const [color, setColor] = useState('');
    const [listBusName, setListBusName] = useState(JSON.parse(localStorage.getItem("listBusName")));
    const [stepId, setStepId] = useState("");
    const [roleId, setRoleId] = useState(localStorage.getItem("roleId"));
    const [empId, setEmpId] = useState(localStorage.getItem("empId"));
    const [role, setRole] = useState(localStorage.getItem("role"));
    const [selectedRows, setSelectedRows] = useState(location.state?.selectedRows || []);
    const [orders, setOrders] = useState([]);
    const dispatch = useDispatch();
    const navigate = useNavigate();


    // useEffect(() => {
    //     // setEmpId(localStorage.getItem("empId"));
    //     let storedListBusName = localStorage.getItem("listBusName");
    //     if (storedListBusName) {
    //         setListBusName(JSON.parse(storedListBusName)); 
    //     }
    //     // setRole(localStorage.getItem("role"));
    //     // setRoleId(localStorage.getItem("roleId"));
    // }, []);

    useEffect(() => {
        if (role) {
            if (role === "Business") {
                getOrderDataDetailByBusName(orderNo, listBusName);
            } else if (role !== "Business") {
                getOrderDataDetail(orderNo);
            }
        }
    }, [orderNo, listBusName, role]);


    // useEffect(() => {
    //     const location = useLocation();
    //     const selectedRows = location.state?.selectedRows || [];
    //     console.log("รายการที่เลือกมา: ", selectedRows);
    // }, [selectedRows]);

    const getOrderDataDetailByBusName = async (orderNo, listBusName) => {
        dispatch(showLoading());
        const busNamesArray = listBusName.map(item => item.busName);
        let result = await OrderService.getOrderDataDetailByBusName(orderNo, busNamesArray).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        if (result) {
            setOrderData(result);
            setStepId(result.stepId);
        }

        dispatch(unLoading());
    };

    const getOrderDataDetail = async (orderNo) => {
        dispatch(showLoading());
        let result = await OrderService.getOrderDataDetail(orderNo).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setOrderData(result);
        setStepId(result.stepId);
        dispatch(unLoading());
    };


    const formatDateTime = (dateString) => {
        const date = new Date(dateString);

        const formattedDate = date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });

        const formattedTime = date.toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        });

        return {
            formattedDate,
            formattedTime: `${formattedTime} `
        };
    };

    const { formattedDate, formattedTime } = formatDateTime(orderData.orderDate);

    const formatPhoneNumber = (phoneNumber) => {
        const cleaned = ('' + phoneNumber).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return match[1] + '-' + match[2] + '-' + match[3];
        }
        return phoneNumber;
    }

    const updateStockByOrder = async (orderNo) => {
        Swal.fire({
            icon: "warning",
            title: "คุณต้องการที่จะอัพเดทคลังสินค้า หรือไม่?",
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    dispatch(showLoading());
                    const res = await OrderService.updateStockByOrder(orderNo);

                    dispatch(unLoading());
                    if (res) {
                        Swal.fire({
                            title: "Success",
                            text: "อัพเดทคลังสินค้าเรียบร้อย",
                            icon: "success",
                            confirmButtonText: "OK",
                        }).then((result) => {
                            if (result.isConfirmed) {
                                navigate(`/order/quantity-check/detail/${orderNo}`, { state: { refresh: true } });
                            }
                        });
                    }
                } catch (err) {
                    console.error("Error update stock: ", err);
                    Swal.fire("Failed to update stock ", "", "error");
                    dispatch(unLoading());
                    return;
                }
            }
        });
    }

    //ดั้งเดิม
    // const updateStatusCheckQty = async () => {
    //     Swal.fire({
    //         icon: "warning",
    //         title: "คุณต้องการที่จะยืนยันจำนวนสินค้า หรือไม่?",
    //         showCancelButton: true,
    //         confirmButtonText: "ยืนยัน",
    //         cancelButtonText: "ยกเลิก",
    //     }).then(async (result) => {
    //         if (result.isConfirmed) {
    //             try {
    //                 dispatch(showLoading());
    //                 const busNamesArray = listBusName.map(item => item.busName);
    //                 const res = await OrderService.updateStatusCheckQty(orderNo, busNamesArray, empId);

    //                 dispatch(unLoading());
    //                 if (res) {
    //                     Swal.fire({
    //                         title: "Success",
    //                         text: "ยืนยันจำนวนเรียบร้อย",
    //                         icon: "success",
    //                         confirmButtonText: "OK",
    //                     }).then((result) => {
    //                         if (result.isConfirmed) {
    //                             navigate('/order/quantity-check', { state: { refresh: true } });
    //                         }
    //                     });
    //                 }
    //             } catch (err) {
    //                 console.error("Error confirm check stock: ", err);
    //                 Swal.fire("Failed to confirm check stock ", "", "error");
    //                 dispatch(unLoading());
    //                 return;
    //             }
    //         }
    //     });
    // };

    //แก้ไข
    const updateStatusCheckQty = async () => {
        const invalidSelections = selectedRows.filter(item => !item.productName || !item.color);

    if (selectedRows.length === 0 || invalidSelections.length > 0) {
        Swal.fire({
            icon: "warning",
            title: "กรุณาเลือกสินค้าที่ต้องการยืนยัน",
            confirmButtonText: "ตกลง",
        });
        return;
    }

        Swal.fire({
            icon: "warning",
            title: "คุณต้องการที่จะยืนยันจำนวนสินค้า หรือไม่?",
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    dispatch(showLoading());
                    const busNamesArray = listBusName.map(item => item.busName);
    
                    // เรียก API สำหรับแต่ละสินค้า
                    for (const item of selectedRows) {
                        const { orderNo, productName, color } = item;
                        await OrderService.updateEachStatusCheckQty(
                            orderNo,
                            productName,
                            color,
                            busNamesArray,
                            empId
                        );
                    }

    
                    // // ✅ กรองออกสินค้าที่ถูกยืนยันแล้ว
                    // const confirmedKeys = selectedRows.map(item =>
                    //     `${item.orderNo}-${item.productName.trim().toLowerCase()}-${item.color.trim().toLowerCase()}`
                    // );
    
                    // const updatedOrders = orders
                    //     .map(order => ({
                    //         ...order,
                    //         products: order.products.map(product => ({
                    //             ...product,
                    //             productDetails: product.productDetails.filter(detail =>
                    //                 !confirmedKeys.includes(
                    //                     `${order.orderNo}-${product.productName.trim().toLowerCase()}-${detail.color.trim().toLowerCase()}`
                    //                 )
                    //             )
                    //         }))
                    //     }))
                    //     //ลบ order ที่ไม่มีสินค้าเหลือ
                    //     .filter(order =>
                    //         order.products.some(product => product.productDetails.length > 0)
                    //     );
    
                    // // ✅ อัปเดต state
                    // setOrders(updatedOrders);
                    // setOrderData(updatedOrders); // ถ้าคุณยังใช้ orderData อยู่
    
                    dispatch(unLoading());
                    Swal.fire({
                        title: "Success",
                        text: "ยืนยันจำนวนเรียบร้อย",
                        icon: "success",
                        confirmButtonText: "OK",
                    }).then(result => {
                        if (result.isConfirmed) {
                            navigate('/order/quantity-check', { state: { refresh: true } });
                        }
                    });
                } catch (err) {
                    console.error("Error confirm check stock: ", err);
                    Swal.fire("Failed to confirm check stock ", "", "error");
                    dispatch(unLoading());
                }
            }
        });
    };

    const checkStockOrder = async (orderNo) => {
        dispatch(showLoading());

        try {
            let result = await OrderService.checkStockOrder(orderNo);

            if (result.message === "Success") {
                dispatch(unLoading());
                Swal.fire({
                    icon: "warning",
                    title: "คุณต้องที่จะยืนยันจำนวนสินค้า หรือไม่?",
                    showCancelButton: true,
                    confirmButtonText: "ยืนยัน",
                    cancelButtonText: "ยกเลิก",
                }).then(async (swalResult) => {
                    if (swalResult.isConfirmed) {
                        dispatch(showLoading());
                        try {
                            const res = await OrderService.updateStatusCheckStockByCenter(orderNo, empId);
                            dispatch(unLoading());

                            if (res) {
                                Swal.fire({
                                    title: "Success",
                                    text: "ยืนยันจำนวนเรียบร้อย",
                                    icon: "success",
                                    confirmButtonText: "OK",
                                }).then((result) => {
                                    if (result.isConfirmed) {
                                        navigate('/order/quantity-check', { state: { refresh: true } });
                                    }
                                });
                            }
                        } catch (err) {
                            dispatch(unLoading());
                            console.error("Error confirm check stock: ", err);
                            Swal.fire("Failed to confirm check stock ", "", "error");
                        }
                    }
                });
            } else {
                dispatch(unLoading());
                AlertService.showMessageErrorAndRedirect(
                    "กรุณาให้ Buiness ยืนยันปริมาณสินค้าให้เรียบร้อยก่อน",
                    `/order/quantity-check/detail/${orderNo}`
                );
            }
        } catch (error) {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
        }
    };

    // const handleConfirmOrder = (data) => {
    //     console.log("From Child: ", data);
    // }

    const handleConfirmOrder = (data) => {
        if (Array.isArray(data) && data.length > 0) {
            // ดึงทุก order เป็น list ของ object
            const productName = data.map(item => item.productName);
            const color = data.map(item => item.color);
            const orderNo = data.map(item => item.orderNo);
    
            // ตั้งค่าหลายค่า ถ้าอยากเก็บเป็น array
            setProductName(productName);
            setColor(color);
            setSelectedRows(data);
    
            console.log("From Child: ", data);
            console.log("OrderNo: ", orderNo);
            console.log("ProductName: ", productName);
            console.log("Color: ", color);
            
        } else {
            console.log("No data received or empty array");
        }
    };
    
    return (
        <Grid container lg={12} spacing={3} sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}>
            <Grid item lg={1} md={12} sm={12} xs={12}>
            </Grid>
            <Grid item lg={11} md={12} sm={12} xs={12}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="">
                        Manage Orders
                    </Link>
                    <Link underline="hover" color="inherit" href="/order/quantity-check">
                        ตรวจสอบปริมาณสินค้า
                    </Link>
                    <Typography color="primary.main">รายละเอียดตรวจสอบปริมาณสินค้า</Typography>
                </Breadcrumbs>
                <Box p={2} >
                    <Typography color="primary.main" fontSize={18} fontWeight={600}>
                        ตรวจสอบสินค้า ออเดอร์ : {orderNo}
                    </Typography>
                </Box>
            </Grid>
            <Grid item lg={1} >
            </Grid>
            <Grid item lg={8} md={12} sm={12} xs={12} mb={2}>
                <ConfirmOrder orderData={orderData} roleId={roleId} listBusName={listBusName} selectedRows={selectedRows} onSendData={handleConfirmOrder} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "30vh" }}
                >
                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Typography fontSize={16} color="primary.main" fontWeight={600} mt={1}>{orderData.custName} {orderData.custSurname}</Typography>

                        {orderData.shipNo != null && (
                            <>
                                <Typography fontSize={14} color="primary.main" mt={2}>{orderData.shipAddress} {orderData.shipDistrict}</Typography>
                                <Typography fontSize={14} color="primary.main" mt={1}>{orderData.shipProvince} {orderData.shipPostcode}</Typography>
                                <Typography fontSize={14} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(orderData.shipPhone)}</Typography>
                            </>
                        )}
                        {orderData.shipNo == null && (
                            <>
                                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                    <Typography fontSize={14} fontWeight={600} mt={3} mb={3} color="primary.main" component="h2">
                                        - Not specified -
                                    </Typography>
                                </Box>
                            </>
                        )}
                    </Box>
                    <Typography fontSize={16} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography>
                    <Typography fontSize={14} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
                </TableContainer>
                <ConfirmOrderSummary orderData={orderData} />
                {roleId == "2" && (
                    <><Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={3}>
                        <Button
                            variant="contained"
                            color="primary"
                            fontSize={18}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            onClick={() => updateStockByOrder(orderNo)}
                        >
                            อัพเดท คลังสินค้า
                        </Button>
                    </Box><Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={1}>
                            <Button
                                variant="contained"
                                color="success"
                                fontSize={18}
                                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                                onClick={updateStatusCheckQty}
                            >
                                ยืนยัน
                            </Button>
                        </Box></>
                )}
                {roleId != "2" && (
                    <><Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                        <Button
                            variant="contained"
                            color="primary"
                            fontSize={12}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            href={`/order/quantity-check`}
                        >
                            Back
                        </Button>
                    </Box>
                        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={1}>
                            <Button
                                variant="contained"
                                color="success"
                                fontSize={18}
                                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                                onClick={() => checkStockOrder(orderNo)}
                            >
                                ยืนยัน
                            </Button>
                        </Box>
                    </>
                )}
            </Grid>
        </Grid>
    )
}

export default ProductQuantityCheckDetail;