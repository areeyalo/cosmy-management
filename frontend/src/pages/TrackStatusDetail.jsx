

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
import TrackStatusService from "../services/TrackStatusService";
//import OrderSummary from "../../components/OrderSummary/OrderSummary";
import Swal from "sweetalert2";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
//import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { showLoading, unLoading } from "../redux/action/loadingAction";
import ShippingAddressService from "../services/ShippingAddressService";
//import OrderService from "../services/OrderService";
import AlertService from "../services/AlertService";

import OrderDetail from "../components/Order/OrderDetail";
import OrderSummary from "../components/Order/OrderSummary";
import OrderService from "../services/OrderService";

import TrackStatusOrderDetail from "./TrackStatusOrderDetail";
import TrackStatusOrderSummary from "./TrackStatusOrderSummary";
//import ProfileService from "../../services/ProfileService";
const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontFamily: "NotoSansThai",
        fontSize: "14px",
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "bold 14px NotoSansThai",
        color: '#003F51',
        borderBottom: 'none',
    },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
    },
    '& td, & th': {
        borderBottom: 'none',
    },
    '&:last-child td, &:last-child th': {
        borderBottom: 'none',
    },
}));

const StyledTableCell2 = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontFamily: "NotoSansThai",
        fontSize: "14px",
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "bold 14px NotoSansThai",
        color: '#003F51',
        borderBottom: '3px solid #68939F',
    },
}));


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
    
    const dispatch = useDispatch();
const navigate = useNavigate();
    // useEffect(() => {
    //     setCustomerId(localStorage.getItem("id"));
    // });

    useEffect(() => {
    setEmpId(localStorage.getItem("empId"));
    const storedListBusName = localStorage.getItem("listBusName");
    if (storedListBusName) {
        setListBusName(JSON.parse(storedListBusName)); 
    }
        setRole(localStorage.getItem("role"));
        }, []);

        useEffect(() => {
        if (orderNo) {
            if (role === "Business" && listBusName.length > 0) {
                //getOrderDataDetailByBusName(orderNo, listBusName);
            } else if (role !== "Business") {
                getOrderDataDetail(orderNo);
            }
        }
        }, [orderNo, listBusName, role]);


        // const getOrderDataDetailByBusName = async (orderNo, listBusName) => {
        //     dispatch(showLoading());
        //     const busNamesArray = listBusName.map(item => item.busName);
        //     let result = await OrderService.getOrderDataDetailByBusName(orderNo,busNamesArray).catch((error) => {
        //         if (error) {
        //             AlertService.showMessageError(error.message);
        //             return;
        //         }
        //     });
        //     console.log(result)
        //     setOrderData(result);
        //     setStepId(result.stepId);
        //     dispatch(unLoading());
        // };
    
        const getOrderDataDetail = async (orderNo) => {
            dispatch(showLoading());
            let result = await TrackStatusService.getOrderDataDetail(orderNo).catch((error) => {
                if (error) {
                    AlertService.showMessageError(error.message);
                    return;
                }
            });
            setOrderData(result);
            setStepId(result.stepId);
            setStepId_group(result.stepId_group);
            dispatch(unLoading());
        };

    

    const getStatusProps = (stepId_group) => {
        switch (stepId_group) {
            case 10:
                return {
                    statusText: "Pending",
                    statusColorClass: "text-warning",
                    buttonColor: "warning",
                    color: "#A4A4A4",
                };
            case 20:
                return {
                    statusText: "Received",
                    statusColorClass: "text-info",
                    buttonColor: "info",
                    color: "#E6B100",
                };
            case 22:
                return {
                    statusText: "Confirm Order",
                    statusColorClass: "text-info",
                    buttonColor: "info",
                    color: "#E6B100",
                };
            case 24:
                return {
                    statusText: "Caculate Order",
                    statusColorClass: "text-info",
                    buttonColor: "info",
                    color: "#E6B100",
                };
            case 30:
                return {
                    statusText: "Create Billing",
                    statusColorClass: "text-info",
                    buttonColor: "info",
                    color: "#E6B100",
                };
            case 50:
                return {
                    statusText: "Approved",
                    statusColorClass: "text-success",
                    buttonColor: "success",
                    color: "success.main",
                };
            case 99:
                return {
                    statusText: "Cancelled",
                    statusColorClass: "text-danger",
                    buttonColor: "error",
                    color: "error.main",
                };
            default:
                return {
                    statusText: "Unknown",
                    statusColorClass: "",
                    buttonColor: "default",
                    color: "default.main",
                };
        }
    };

    
    const { statusText, color } = getStatusProps(stepId_group);

    useEffect(() => {
            getOrderDetailDiscountRateCal(orderNo);
        }, [orderNo]);

    const getOrderDetailDiscountRateCal = async (orderNo) => {
        dispatch(showLoading());
        let result = await TrackStatusService.getOrderDetailDiscountRateNoCal(orderNo).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setStepId(result.stepId);
        setStepId_group(result.stepId_group);
        if (result.stepId_group == '24' ||result.stepId_group == '30' || result.stepId_group == '50'){
                
            await TrackStatusService.getOrderDetailDiscountRateCal(orderNo).then((res => {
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
            await TrackStatusService.getOrderDataDetail(orderNo).then((result => {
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
            }))
            
        }
        dispatch(unLoading());
    }; 

    // useEffect(() => {
    //     getOrderDetailDiscountRateNoCal(orderNo);
    // }, [orderNo]);

    // const getOrderDetailDiscountRateNoCal = async (orderNo) => {
    //     dispatch(showLoading());
    //     let result = await TrackStatusService.getOrderDetailDiscountRateNoCal(orderNo).catch((error) => {
    //         if (error) {
    //             AlertService.showMessageError(error.message);
    //             return;
    //         }
    //     });
    //     setStepId(result.stepId);
    //     setStepId_group(result.stepId_group);
    //     if (result.stepId_group == '24'){
    //     // if (result.stepId == '24'){
    //         await TrackStatusService.getOrderDetailDiscountRateCal(orderNo).then((res => {
    //         setDiscountData(res);
    //         setOrderDate(res.orderDate);

    //         let cust = {
    //             custName : res.custName,
    //             custSurname : res.custSurname,
    //             shipAddress : res.shipAddress,
    //             shipDistrict : res.shipDistrict,
    //             shipProvince : res.shipProvince,
    //             shipPostcode : res.shipPostcode,
    //             shipPhone : res.shipPhone
    //         }
    //         setCustData(cust);
    //         }))
    //     }else{
    //         await TrackStatusService.getOrderDataDetail(orderNo).then((result => {
    //             setOrderData(result); 
    //         setOrderDate(result.orderDate);
    //         let cust = {
    //             custName : result.custName,
    //             custSurname : result.custSurname,
    //             shipAddress : result.shipAddress,
    //             shipDistrict : result.shipDistrict,
    //             shipProvince : result.shipProvince,
    //             shipPostcode : result.shipPostcode,
    //             shipPhone : result.shipPhone
    //         }
    //         setCustData(cust);
    //         }))
            
    //     }
    //     dispatch(unLoading());
    // };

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

    const handleCalculateDiscount = async () => {
        try {
            dispatch(showLoading());
            await OrderService.deleteCalculateDiscountRate(orderNo,empId);
            dispatch(unLoading());

            dispatch(showLoading());
            await OrderService.calculateDiscountRate(orderNo,empId);
            dispatch(unLoading());

            dispatch(showLoading());
            const discountData = await TrackStatusService.getTempOrderDetailDiscountRateCal(orderNo);
            setDiscountData(discountData);
            setStepId(discountData.stepId);
            console.log(discountData)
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
                    <Link underline="hover" color="inherit" href="/trackstatus">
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
            <Grid item lg={2} >
            </Grid>
            <Grid item lg={7} md={12} sm={12} xs={12} mb={2}>
                {/*<OrderDetail orderData={orderData} discountData={discountData} stepId={stepId}/>*/}
                <TrackStatusOrderDetail orderData={orderData} discountData={discountData} stepId_group={stepId_group}/>
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "30vh" }}
                >
                    
    <Box sx={{ borderBottom: '2px solid #68939F' }}>
    <Grid item lg={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
    <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{custData.custName} {custData.custSurname}</Typography>
    <Box
                            sx={{
                                bgcolor: color,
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
                                {statusText}
                            </Box>
    </Grid>
                            <Typography fontSize={12} color="primary.main" mt={2}>{custData.shipAddress} {custData.shipDistrict}</Typography>
                            <Typography fontSize={12} color="primary.main" mt={1}>{custData.shipProvince} {custData.shipPostcode}</Typography>
                            <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(custData.shipPhone)}</Typography>
                        </Box>
                        <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={12} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>     
                </TableContainer>
                        {/* จริงๆต้องใช้ orderdatasummary */}
                        {/*<OrderSummary orderData={orderData} discountData={discountData} stepId={stepId} custData={custData} orderNo={orderNo}/>*/}
                        <TrackStatusOrderSummary orderData={orderData} discountData={discountData} stepId_group={stepId_group} />
                        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                       <Button
                           variant="contained"
                           color="primary"
                           fontSize={12}
                           sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                           href={`/trackstatus`}
                       >
                           Back
                       </Button>
                   </Box>
                 
                {/* {stepId_group == '24' && (
                       <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                       <Button
                           variant="contained"
                           color="error"
                           fontSize={12}
                           sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                           href={`/trackstatus`}
                       >
                           Back
                       </Button>
                   </Box>
                 )} */}
            </Grid>
        </Grid>
    )
}

export default TrackStatusDetail;
