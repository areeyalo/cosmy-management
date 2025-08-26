

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    Box,
    Grid,
    Typography,
    Button,
    TableContainer,
    Paper,
    Breadcrumbs,
    Link,
} from "@mui/material";
import TrackStatusService from "../../services/TrackStatusService";
import { useDispatch } from "react-redux";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import TrackStatusOrderDetail from "../../components/Order/OrderDetail/TrackStatusOrderDetail";
import AlertService from "../../services/AlertService";
import TrackStatusSummary from "../../components/Order/OrderSummary/TrackStatusSummary";
import OrderService from "../../services/OrderService";

const TrackStatusDetail = () => {

    const { orderNo, stepId } = useParams();
    const [orderData, setOrderData] = useState("");
    const [discountData, setDiscountData] = useState(null);
    const dispatch = useDispatch();
    const [stepIdGroupMap, setStepIdGroupMap] = useState({});
    const [displaySummaryData, setDisplaySummaryData] = useState(null);

    const stepGroupMapping = {
        30: [30, 35],
    };

    useEffect(() => {
        const fetchStepIdGroups = async () => {
            dispatch(showLoading());
            try {
                const data = await TrackStatusService.getStepIdGroup();

                const statusColors = {
                    [process.env.REACT_APP_STEP_PENDING]: "#A4A4A4",
                    [process.env.REACT_APP_STEP_RECEIVED]: "#E6B100",
                    [process.env.REACT_APP_STEP_CONFIRM_ORDER]: "#E6B100",
                    [process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE]: "#E6B100",
                    [process.env.REACT_APP_STEP_CREATE_SALES_ORDER]: "#E6B100",
                    [process.env.REACT_APP_STEP_CREATE_BILL]: "#E6B100",
                    [process.env.REACT_APP_STEP_APPROVE_ORDER]: "success.main",
                    [process.env.REACT_APP_STEP_CANCEL]: "error.main",
                };

                const map = data.reduce((acc, item) => {
                const stepIds = stepGroupMapping[item.stepId_group] || [item.stepId_group];
                
                stepIds.forEach(stepId => {
                    acc[stepId] = {
                        name: item.stepId_group_name,
                        color: statusColors[item.stepId_group] || "#68939F"
                    };
                });

                return acc;
            }, {});

                setStepIdGroupMap(map);
            } catch (error) {
                console.error("Failed to fetch step ID groups", error);
            }
            dispatch(unLoading());
        };

        fetchStepIdGroups();
    }, []);

    useEffect(() => {
        checkStep(stepId);
    }, [stepId]);

    const checkStep = async (stepId) => {
        dispatch(showLoading());
        if (stepId == process.env.REACT_APP_STEP_PENDING || stepId == process.env.REACT_APP_STEP_RECEIVED || stepId == process.env.REACT_APP_STEP_CANCEL) {
            let result = await OrderService.getOrderDataDetail(orderNo).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            if (result) {
                setOrderData(result);
            } else {
                setOrderData([]);
            }
        }
        else if (stepId == process.env.REACT_APP_STEP_CONFIRM_ORDER || stepId == process.env.REACT_APP_STEP_STOCK_SHORTAGE){
            let result = await OrderService.getOrderDetailDiscountRateNoCal(orderNo).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            if (result) {
                setOrderData(result);
            } else {
                setOrderData([]);
            }
        }
        else if (stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE) {
            let result = await OrderService.getOrderDetailDiscountRateCal(orderNo).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            setOrderData(result);
            setDiscountData(result);
            setDisplaySummaryData(result.displaySummaryData);
        }
        else if (stepId == process.env.REACT_APP_STEP_CREATE_SALES_ORDER || stepId == process.env.REACT_APP_STEP_CREATE_BILL || stepId == process.env.REACT_APP_STEP_APPROVE_ORDER) {
            let result = await OrderService.getSalesOrderDetailDiscountRateCal(orderNo).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });
            setOrderData(result);
            setDiscountData(result.discountData);
            setDisplaySummaryData(result.displaySummaryData);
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

    const { formattedDate, formattedTime } = formatDateTime(orderData.orderDate);

    const formatPhoneNumber = (phoneNumber) => {
        const cleaned = ('' + phoneNumber).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return match[1] + '-' + match[2] + '-' + match[3];
        }
        return phoneNumber;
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
                    <Link underline="hover" color="inherit" href="/order/trackstatus">
                        Track Status
                    </Link>

                    <Typography color="primary.main">รายละเอียดสถานะออเดอร์</Typography>
                </Breadcrumbs>
                <Box p={2} >
                    <Typography color="primary.main" fontSize={18} fontWeight={600}>
                        ติดตามสถานะออเดอร์ : {orderNo}
                    </Typography>
                </Box>
            </Grid>
            <Grid item lg={1} >

            </Grid>
            <Grid item lg={8} md={12} sm={12} xs={12} mb={2}>
                <TrackStatusOrderDetail orderData={orderData} discountData={discountData} stepId={stepId} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "30vh" }}
                >

                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Grid item lg={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography fontSize={16} color="primary.main" fontWeight={600} mt={3}>{orderData.custName} {orderData.custSurname}</Typography>

                            <Box
                                sx={{
                                    borderRadius: 1,
                                   bgcolor: stepId === process.env.REACT_APP_STEP_STOCK_SHORTAGE
                                    ? 'error.main' 
                                    : stepIdGroupMap[stepId]?.color,
                                    color: 'secondary.contrastText',
                                    px: 2,
                                    py: 1,
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    width: 'auto',
                                    borderRadius: 50,
                                }}
                            >
                               {stepId === process.env.REACT_APP_STEP_STOCK_SHORTAGE
                                ? "Stock Shortage"
                                : stepIdGroupMap[stepId]?.name || "Unknown"}
                            </Box>
                        </Grid>
                        <Typography fontSize={14} color="primary.main" mt={2}>{orderData.shipAddress} {orderData.shipDistrict}</Typography>
                        <Typography fontSize={14} color="primary.main" mt={1}>{orderData.shipProvince} {orderData.shipPostcode}</Typography>
                        <Typography fontSize={14} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(orderData.shipPhone)}</Typography>
                    </Box>
                    <Typography fontSize={16} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={14} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
                </TableContainer>
                <TrackStatusSummary orderData={orderData} discountData={discountData} stepId={stepId} displaySummaryData={displaySummaryData} />
                <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                    <Button
                        variant="contained"
                        color="primary"
                        fontSize={12}
                        sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                        href={`/order/trackstatus`}
                    >
                        Back
                    </Button>
                </Box>


            </Grid>
        </Grid>
    )
}

export default TrackStatusDetail;
