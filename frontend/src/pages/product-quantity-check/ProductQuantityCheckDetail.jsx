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
import OrderDetail from "../../components/OrderDetail/OrderDetail";
import OrderSummary from "../../components/OrderDetail/OrderSummary";
import OrderService from "../../services/OrderService";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../services/AlertService";
import Swal from "sweetalert2";

const ProductQuantityCheckDetail = () => {
    const { orderNo } = useParams();
    const [orderData, setOrderData] = useState("");
    const [listBusName, setListBusName] = useState([]);
    const dispatch = useDispatch();

    useEffect(() => {
        const storedListBusName = localStorage.getItem("listBusName");
        if (storedListBusName) {
            setListBusName(JSON.parse(storedListBusName)); 
        }
    }, []);

    useEffect(() => {
        if (orderNo && listBusName.length > 0) {
            getOrderDataDetail(orderNo, listBusName);
        }
    }, [orderNo, listBusName]);

    const getOrderDataDetail = async (orderNo, listBusName) => {
        dispatch(showLoading());
        const busNamesArray = listBusName.map(item => item.busName);
        let result = await OrderService.getOrderDataDetail(orderNo,busNamesArray).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result)
        setOrderData(result);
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

    const { formattedDate, formattedTime } = formatDateTime(orderData.orderDate);

    const formatPhoneNumber = (phoneNumber) => {
        const cleaned = ('' + phoneNumber).replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return match[1] + '-' + match[2] + '-' + match[3];
        }
        return phoneNumber;
    }

    const updateStatusCheckQty = async () => {
        Swal.fire({
            title: "Do you want to confirm?",
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: "Save",
            denyButtonText: `Don't save`,
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    dispatch(showLoading());
                    const res = await OrderService.updateStatusCheckQty(orderNo);
                    dispatch(unLoading());
                } catch (err) {
                    console.error("Error fetching shipping address:", err);
                    Swal.fire("Failed to fetch shipping address", "", "error");
                    dispatch(unLoading());
                    return;
                }

            } else if (result.isDenied) {
                Swal.fire("Order was not saved", "", "info");
            }
        });
    };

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
                <OrderDetail orderData={orderData} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "30vh" }}
                >
                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{orderData.custName} {orderData.custSurname}</Typography>
                        <Typography fontSize={12} color="primary.main" mt={2}>{orderData.shipAddress} {orderData.shipDistrict}</Typography>
                        <Typography fontSize={12} color="primary.main" mt={1}>{orderData.shipProvince} {orderData.shipPostcode}</Typography>
                        <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(orderData.shipPhone)}</Typography>
                    </Box>
                    <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography>
                    <Typography fontSize={12} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
                </TableContainer>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", marginTop: "1rem", minHeight: "40vh" }}
                >
                    <OrderSummary orderData={orderData} />
                </TableContainer>
                <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                    <Button
                        variant="contained"
                        color="primary"
                        fontSize={18}
                        sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                    >
                        อัพเดท คลังสินค้า
                    </Button>
                </Box>
                <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={1}>
                    <Button
                        variant="contained"
                        color="success"
                        fontSize={18}
                        sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                        onClick={updateStatusCheckQty}
                    >
                        ยืนยัน
                    </Button>
                </Box>
            </Grid>
        </Grid>
    )
}

export default ProductQuantityCheckDetail;