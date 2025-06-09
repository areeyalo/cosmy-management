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
import CalDiscount from "../../../components/Order/OrderDetail/CalDiscount";
import OrderService from "../../../services/OrderService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import CalDiscountSummary from "../../../components/Order/OrderSummary/CalDiscountSummary";
import moment from 'moment';
import ContractService from "../../../services/ContractService";
import DiscountService from "../../../services/DiscountService";

const CalculateDiscountRateDetail = () => {
    const { orderNo } = useParams();
    const [orderData, setOrderData] = useState("");
    const [discountData, setDiscountData] = useState(null);
    const [stepId, setStepId] = useState("");
    const [orderDate, setOrderDate] = useState("");
    const [custData, setCustData] = useState("");
    const dispatch = useDispatch();
    const [empId, setEmpId] = useState("");

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    console.log(orderData)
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
        if (result.stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE) {
            await OrderService.getOrderDetailDiscountRateCal(orderNo).then((res => {
                setDiscountData(res);
                setOrderDate(res.orderDate);

                let cust = {
                    custName: res.custName,
                    custSurname: res.custSurname,
                    shipAddress: res.shipAddress,
                    shipDistrict: res.shipDistrict,
                    shipProvince: res.shipProvince,
                    shipPostcode: res.shipPostcode,
                    shipPhone: res.shipPhone
                }
                setCustData(cust);
            }))
        } else {
            setOrderData(result);
            setOrderDate(result.orderDate);
            let cust = {
                custName: result.custName,
                custSurname: result.custSurname,
                shipAddress: result.shipAddress,
                shipDistrict: result.shipDistrict,
                shipProvince: result.shipProvince,
                shipPostcode: result.shipPostcode,
                shipPhone: result.shipPhone
            }
            setCustData(cust);
        }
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
            let date =  new Date();
            let formattedDate = moment(date).format("YYYY-MM-DD");
            let check = await ContractService.getCheckContract(orderNo,formattedDate);
            if(check.totalSuccess != 1){
                 Swal.fire({
                    title: "แจ้งเตือน !",
                    text: "สัญญาของบริษัทนี้ได้สิ้นสุดลงแล้ว กรุณาเลื่อนสัญญาเพื่อใช้ในการคำนวณส่วนลดในออเดอร์นี้",
                    icon: "warning",
                    confirmButtonText: "OK",
                  }).then((result) => {
                    if (result.isConfirmed) {
                      window.location.href =  `/setting/contracts`;
                    }
                  });
            }else{

            let checkTotal = await DiscountService.checkItemDiscount(orderNo);    
            if(checkTotal.totalSuccess != 1){
                    Swal.fire({
                    title: "แจ้งเตือน !",
                    text: "รอบจำนวนสินค้าที่ใช้เป็นส่วนลดครบแล้วของบริษัทนี้ กรุณาเพิ่มรอบของจำนวนสินค้าเพื่อใช้ในการคำนวณส่วนลดในออเดอร์นี้",
                    icon: "warning",
                    confirmButtonText: "OK",
                  }).then((result) => {
                    if (result.isConfirmed) {
                      window.location.href =  `/setting/discounts`;
                    }
                  });
            }else{
  
            await DiscountService.clearTempDiscountRate(orderNo, empId);
            dispatch(unLoading());

            dispatch(showLoading());
            await DiscountService.testRunDiscountRate(orderNo, empId);
            dispatch(unLoading());

            dispatch(showLoading());
            const discountData = await OrderService.getTempOrderDetailDiscountRateCal(orderNo);
            setDiscountData(discountData);
            setStepId(discountData.stepId);
            }
            }
            dispatch(unLoading());
        } catch (error) {
            console.error("Error fetching discount data", error);
        }
    };

    const handleCancel = async () => {
        dispatch(showLoading());
        await DiscountService.clearTempDiscountRate(orderNo, empId);
        setDiscountData(null);
        dispatch(unLoading());
    };

    const confirmDiscount = async () => {
        Swal.fire({
            icon: "warning",
            title: "คุณต้องการที่จะยืนยันส่วนลดหรือไม่?",
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    dispatch(showLoading());
                    let result = await DiscountService.saveDiscountRate(orderNo, empId).catch((error) => {
                        AlertService.showMessageError(error.message);
                        return;
                    });
                    if (result) {
                        await DiscountService.clearTempDiscountRate(orderNo, empId);
                        setDiscountData(null);
                        Swal.fire({
                            title: "Success",
                            text: "คำนวณส่วนลดสำเร็จแล้ว",
                            icon: "success",
                            confirmButtonText: "OK",
                        }).then((result) => {
                            if (result.isConfirmed) {
                                window.location.href = `/order/calculate-discount`;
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
            <Grid item lg={1} md={12} sm={12} xs={12}>
            </Grid>
            <Grid item lg={11} md={12} sm={12} xs={12}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="/product-quantity-check">
                        Manage Orders
                    </Link>
                    <Link underline="hover" color="inherit" href="/product-quantity-check">
                        คำนวณส่วนลด
                    </Link>
                    <Typography color="primary.main">รายละเอียดคำนวณส่วนลด</Typography>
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
                <CalDiscount orderData={orderData} discountData={discountData} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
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
                <CalDiscountSummary orderData={orderData} discountData={discountData}/>
                {!discountData && (
                    <>
                        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={1}>
                            <Button
                                variant="contained"
                                color="error"
                                fontSize={12}
                                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                                href={`/order/calculate-discount`}
                            >
                                Back
                            </Button>
                        </Box>
                        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={1}>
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
                {discountData && stepId != process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE && (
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
                {stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE && (
                    <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                        <Button
                            variant="contained"
                            color="error"
                            fontSize={12}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            href={`/order/calculate-discount`}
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