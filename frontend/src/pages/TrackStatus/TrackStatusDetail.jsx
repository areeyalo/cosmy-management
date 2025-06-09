

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
    Box,
    Grid,
    Typography,
    Button,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Card,
    CardMedia,
    Paper,
    Breadcrumbs,
    Link,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import TrackStatusService from "../../services/TrackStatusService";

import Swal from "sweetalert2";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { useSelector } from "react-redux";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import ShippingAddressService from "../../services/ShippingAddressService";

import AlertService from "../../services/AlertService";

import TrackStatusOrderDetail from "./TrackStatusOrderDetail";
import TrackStatusOrderSummary from "./TrackStatusOrderSummary";

const TrackStatusDetail = () => {
    //const { orderId } = useParams();
    const [carts, setCarts] = useState('');
    const [stepId, setStepId] = useState('');
    const [stepId_group, setStepId_group] = useState('');
    const [orderDate, setOrderDate] = useState("");
    const [customerId, setCustomerId] = useState("");
    const [companyData, setCompanyData] = useState([]);
    const [addressData, setAddressData] = useState("");

    const { orderNo } = useParams();
    //const [orderNo, setOrderNo] = useState("");
    const [orderData, setOrderData] = useState("");
    const [orderDataSummary, setOrderDataSummary] = useState("");
    const [listBusName, setListBusName] = useState([]);
    const [discountData, setDiscountData] = useState(null);
    const [empId, setEmpId] = useState("");
    const [role, setRole] = useState("");
    const [custData, setCustData] = useState("");
    const loading = useSelector((state) => state.loading);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [stepIdGroupMap, setStepIdGroupMap] = useState({});

    const [isOrderLoaded, setIsOrderLoaded] = useState(false);
    const [isDiscountLoaded, setIsDiscountLoaded] = useState(false);
    const [isStepGroupLoaded, setIsStepGroupLoaded] = useState(false);
    const [isProfileLoaded, setIsProfileLoaded] = useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
        const storedListBusName = localStorage.getItem("listBusName");
        if (storedListBusName) {
            setListBusName(JSON.parse(storedListBusName));
        }
        setRole(localStorage.getItem("role"));
    }, []);

    // useEffect(() => {
    //     if (orderNo) {
    //         if (role === "Business" && listBusName.length > 0) {

    //         } else if (role !== "Business") {
    //             getOrderDataDetail(orderNo);
    //         }
    //     }
    // }, [orderNo, role]);


    // const getOrderDataDetail = async (orderNo) => {
    //     //dispatch(showLoading());
    //     try {
    //         let result = await TrackStatusService.getOrderDataDetail(orderNo);
    //         setOrderData(result);
    //         setStepId(result.stepId);
    //         setStepId_group(result.stepId_group);
    //         setIsOrderLoaded(true);
    //     } catch (error) {
    //         AlertService.showMessageError(error.message);
    //     }
    //     // finally {
    //     //     setTimeout(() => {
    //     //         dispatch(unLoading());
    //     //     }, 5000);
    //     // }
    // };


    useEffect(() => {
        const fetchStepIdGroups = async () => {
            //dispatch(showLoading());
            try {
                const data = await TrackStatusService.getStepIdGroup();

                const statusColors = {
                    10: "#A4A4A4",
                    20: "#E6B100",
                    22: "#E6B100",
                    24: "#E6B100",
                    30: "#E6B100",
                    50: "success.main",
                    99: "error.main",
                };

                const map = data.reduce((acc, item) => {
                    acc[item.stepId_group] = {
                        name: item.stepId_group_name,
                        color: statusColors[item.stepId_group] || "#68939F"
                    };
                    return acc;
                }, {});

                setStepIdGroupMap(map);
                setIsStepGroupLoaded(true);
                console.log("Mapped Step Group Data:", map);
                //console.log("Step List: ", stepList);
            } catch (error) {
                console.error("Failed to fetch step ID groups", error);
            }
            //dispatch(unLoading());
        };

        fetchStepIdGroups();
    }, []);

    useEffect(() => {
      getOrderDetailDiscountRateCal(orderNo);
    }, []);

    const getOrderDetailDiscountRateCal = async (orderNo) => {
        dispatch(showLoading());
        try {
            let result = await TrackStatusService.getOrderDetailDiscountRateNoCal(orderNo);
            setStepId(result.stepId);
            setStepId_group(result.stepId_group);
            console.log("result of getOrderDetailDiscountRateNoCal: ", result);

            // if (result.stepId_group == '24' || result.stepId_group == '30' || result.stepId_group == '50') {

            if (result.stepId_group == '24' || result.stepId_group == '30') {
                let res = await TrackStatusService.getOrderDetailDiscountRateCal(orderNo);
                setDiscountData(res);
               setOrderDate(res.orderDate);

                setOrderData(result);
                console.log("res of DiscountRateCall ", res);
                let cust = {
                    custName: res.custName,
                    custSurname: res.custSurname,
                    shipAddress: res.shipAddress,
                    shipDistrict: res.shipDistrict,
                    shipProvince: res.shipProvince,
                    shipPostcode: res.shipPostcode,
                    shipPhone: res.shipPhone,
                };
                setCustData(cust);
                //AssignAddressData(cust);
                setIsProfileLoaded(true);
            } else {
                let result = await TrackStatusService.getOrderDataDetail(orderNo);
                console.log("result of OrderDataDetail ", result);
                setOrderData(result);
                setOrderDate(result.orderDate);

                let cust = {
                    custName: result.custName,
                    custSurname: result.custSurname,
                    shipAddress: result.shipAddress,
                    shipDistrict: result.shipDistrict,
                    shipProvince: result.shipProvince,
                    shipPostcode: result.shipPostcode,
                    shipPhone: result.shipPhone,
                };
                setCustData(cust);
                //AssignAddressData(cust);
                setIsProfileLoaded(true);
            }
            setIsDiscountLoaded(true);
        } catch (error) {
            AlertService.showMessageError(error.message);
        }
        finally {
            setTimeout(() => {
                dispatch(unLoading());
            }, 10000);
        }
    };

    const AssignAddressData = (custData) => {
        console.log("CUST DATA:", custData);
        return <TableContainer
            component={Paper}
            elevation={1}
            sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "30vh" }}
        >

            <Box sx={{ borderBottom: '2px solid #68939F' }}>
                <Grid item lg={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{custData.custName} {custData.custSurname}</Typography>

                    <Box
                        sx={{
                            borderRadius: 1,
                            bgcolor: stepIdGroupMap[stepId_group]?.color || "#68939F",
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
                        {stepIdGroupMap[stepId_group]?.name || "Unknown"}
                    </Box>
                </Grid>
                <Typography fontSize={12} color="primary.main" mt={2}>{custData.shipAddress} {custData.shipDistrict}</Typography>
                <Typography fontSize={12} color="primary.main" mt={1}>{custData.shipProvince} {custData.shipPostcode}</Typography>
                <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(custData.shipPhone)}</Typography>
            </Box>
            <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={12} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
        </TableContainer>
            ;
    }
    useEffect(() => {
        if (isOrderLoaded && isDiscountLoaded && isStepGroupLoaded && isProfileLoaded) {
            setTimeout(() => dispatch(unLoading()), 3000);
        }
    }, [isOrderLoaded, isDiscountLoaded, isStepGroupLoaded, isProfileLoaded]);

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
                <TrackStatusOrderDetail orderData={orderData} discountData={discountData} stepId_group={stepId_group} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "30vh" }}
                >

                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Grid item lg={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography fontSize={16} color="primary.main" fontWeight={600} mt={3}>{custData.custName} {custData.custSurname}</Typography>

                            <Box
                                sx={{
                                    borderRadius: 1,
                                    bgcolor: stepIdGroupMap[stepId_group]?.color || "#68939F",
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
                                {stepIdGroupMap[stepId_group]?.name || "Unknown"}
                            </Box>
                        </Grid>
                        <Typography fontSize={14} color="primary.main" mt={2}>{custData.shipAddress} {custData.shipDistrict}</Typography>
                        <Typography fontSize={14} color="primary.main" mt={1}>{custData.shipProvince} {custData.shipPostcode}</Typography>
                        <Typography fontSize={14} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(custData.shipPhone)}</Typography>
                    </Box>
                    <Typography fontSize={16} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={14} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
                </TableContainer>
                <TrackStatusOrderSummary orderData={orderData} discountData={discountData} stepId_group={stepId_group} />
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
