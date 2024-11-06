import React, { useEffect, useState } from "react";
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
import OrderDetailDiscount from "../../components/OrderDetailDiscount/OrderDetailDiscount";
import OrderSummaryDiscount from "../../components/OrderDetailDiscount/OrderSummaryDiscount";
import OrderService from "../../services/OrderService";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../services/AlertService";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";

const CalculateDiscountRateDetail = () => {
    const { orderNo } = useParams();
    const [orderData, setOrderData] = useState("");
    const [discountData, setDiscountData] = useState(null);
    const [stepId , setStepId] = useState("");
    const [orderDate, setOrderDate] = useState("");
    const [custData, setCustData] = useState("");
    const dispatch = useDispatch();
    const [empId, setEmpId] = useState("");

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getOrderDetailDiscountRateNoCal(orderNo);
    }, [orderNo]);

    const getOrderDetailDiscountRateNoCal = async (orderNo) => {
        dispatch(showLoading());
        let result = await OrderService.getOrderDetailDiscountRateNoCal(orderNo).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setStepId(result.stepId);
        if (result.stepId == '24'){
            await OrderService.getOrderDetailDiscountRateCal(orderNo).then((res => {
            setDiscountData(res);
            setOrderDate(res.orderDate);

            let cust = {
                custName : res.custName,
                custSurname : res.custSurname,
                shipAddress : res.shipAddress,
                shipDistrict : res.shipDistrict,
                shipProvince : res.shipProvince,
                shipPostcode : res.shipPostcode,
                shipPhone : res.shipPhone
            }
            setCustData(cust);
            }))
        }else{
            setOrderData(result); 
            setOrderDate(result.orderDate);
            let cust = {
                custName : result.custName,
                custSurname : result.custSurname,
                shipAddress : result.shipAddress,
                shipDistrict : result.shipDistrict,
                shipProvince : result.shipProvince,
                shipPostcode : result.shipPostcode,
                shipPhone : result.shipPhone
            }
            setCustData(cust);
        }
        dispatch(unLoading());
    };


    const formatDateTime = (dateString) => {
        const date = new Date(dateString);

        const formattedDate = date.toLocaleDateString('th-TH', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });

        const formattedTime = date.toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });

        return {
            formattedDate,
            formattedTime: `${formattedTime} น.`
        };
    };

    const { formattedDate, formattedTime } = formatDateTime(orderDate);

    const formatPhoneNumber = (phoneNumber) => {
        const cleaned = ('' + phoneNumber).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return match[1] + '-' + match[2] + '-' + match[3];
        }
        return phoneNumber;
    }

    const handleCalculateDiscount = async () => {
        try {
            dispatch(showLoading());
            await OrderService.deleteCalculateDiscountRate(orderNo,empId);
            dispatch(unLoading());

            dispatch(showLoading());
            await OrderService.calculateDiscountRate(orderNo,empId);
            dispatch(unLoading());

            dispatch(showLoading());
            const discountData = await OrderService.getTempOrderDetailDiscountRateCal(orderNo);
            setDiscountData(discountData);
            dispatch(unLoading());
        } catch (error) {
            console.error("Error fetching discount data", error);
        }
    };

    const handleCancel = async () => {
        dispatch(showLoading());
        await OrderService.deleteCalculateDiscountRate(orderNo,empId);
        setDiscountData(null);
        dispatch(unLoading());
    };

    const confirmDiscount = async () => {
        Swal.fire({
            title: "Do you want to confirm?",
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: "Confirm",
            denyButtonText: `Don't confirm`,
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    dispatch(showLoading());

                    let result = await await OrderService.updateCalculateDiscountRate(orderNo,empId).catch((error) => {
                        AlertService.showMessageError(error.message);
                        return;
                    });
                    if (result) {
                        await OrderService.deleteCalculateDiscountRate(orderNo,empId);
                        setDiscountData(null);
                        Swal.fire({
                            title: "Success",
                            text: "คำนวณส่วนลดสำเร็จแล้ว",
                            icon: "success",
                            confirmButtonText: "OK",
                          }).then((result) => {
                            if (result.isConfirmed) {
                                window.location.href = `/calculate-discount-rate`;
                            }
                          });
                    }
                    dispatch(unLoading());
                } catch (err) {
                    console.error("Error fetching confirm discount rate:", err);
                    Swal.fire("Failed to fetch confirm discount rate", "", "error");
                    dispatch(unLoading());
                    return;
                }
            } else if (result.isDenied) {
                Swal.fire("Order was not confirm", "", "info");
            }
        });
    }

    return (
        <Grid container lg={12} spacing={3} sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}>
            <Grid item lg={2} md={12} sm={12} xs={12}>
            </Grid>
            <Grid item lg={10} md={12} sm={12} xs={12}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="/product-quantity-check">
                        Order
                    </Link>
                    <Link underline="hover" color="inherit" href="/product-quantity-check">
                        Product Quantity Check
                    </Link>
                    <Typography color="primary.main">Product Quantity Detail</Typography>
                </Breadcrumbs>
                <Box p={2} >
                    <Typography color="primary.main" fontSize={18} fontWeight={600}>
                        ตรวจสอบสินค้า ออเดอร์ : {orderNo}
                    </Typography>
                </Box>
            </Grid>
            <Grid item lg={2} >
            </Grid>
            <Grid item lg={7} md={12} sm={12} xs={12} mb={2}>
                {discountData && (
                    <OrderDetailDiscount discountData={discountData} orderData={orderData} />
                )}
                {!discountData && (
                    <OrderDetailDiscount orderData={orderData} />
                )}
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
                >
                   <Box sx={{ borderBottom: '2px solid #68939F' }}>
                            <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{custData.custName} {custData.custSurname}</Typography>
                            <Typography fontSize={12} color="primary.main" mt={2}>{custData.shipAddress} {custData.shipDistrict}</Typography>
                            <Typography fontSize={12} color="primary.main" mt={1}>{custData.shipProvince} {custData.shipPostcode}</Typography>
                            <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(custData.shipPhone)}</Typography>
                        </Box>
                        <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={12} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>     
                </TableContainer>

                    {discountData && (
                        <OrderSummaryDiscount discountData={discountData} orderData={orderData} />
                    )}
                    {!discountData && (
                        <OrderSummaryDiscount orderData={orderData} />
                    )}

                {!discountData && (
                     <>
                     <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                        <Button
                            variant="contained"
                            color="error"
                            fontSize={12}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            href={`/calculate-discount-rate`}
                        >
                            Back
                        </Button>
                    </Box>
                    <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                fontSize={12}
                                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                                onClick={handleCalculateDiscount}
                            >
                                คำนวณส่วนลด
                            </Button>
                        </Box>
                        </>
                 )}
                  {discountData && stepId != '24' && (
                <><Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                        <Button
                            variant="contained"
                            color="error"
                            fontSize={12}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            onClick={handleCancel}
                        >
                            ยกเลิก
                        </Button>
                    </Box>
                    <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2} mb={2}>
                            <Button
                                variant="contained"
                                color="success"
                                fontSize={12}
                                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                                onClick={confirmDiscount}
                            >
                                ยืนยัน
                            </Button>
                        </Box></>
                 )}
                 {stepId == '24' && (
                       <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                       <Button
                           variant="contained"
                           color="error"
                           fontSize={12}
                           sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                           href={`/calculate-discount-rate`}
                       >
                           Back
                       </Button>
                   </Box>
                 )}
            </Grid>
        </Grid>
    )
}

export default CalculateDiscountRateDetail;