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
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import Swal from "sweetalert2";
import { useNavigate } from 'react-router-dom';
import { useParams } from "react-router-dom";
import OrderService from "../../../services/OrderService";
import ApproveOrdersService from "../../../services/ApproveOrdersService";
import SalesOrderDetail from "../../../components/Order/OrderDetail/SalesOrderDetail";
import SalesOrderSummary from "../../../components/Order/OrderSummary/SalesOrderSummary";
import CalDiscount from "../../../components/Order/OrderDetail/CalDiscount";
import CalDiscountSummary from "../../../components/Order/OrderSummary/CalDiscountSummary";
const ApproveOrderDetail = () => {
  const { orderNo } = useParams();
  const dispatch = useDispatch();
  const [discountData, setDiscountData] = useState(null);
  const [displaySummaryData, setDisplaySummaryData] = useState(null);
  const [orderDate, setOrderDate] = useState("");
  const [custData, setCustData] = useState("");
  const [stepId, setStepId] = useState("");
  const [empId, setEmpId] = useState("");
  const [orderData, setOrderData] = useState("");

  useEffect(() => {
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {
    getSaleOrderDetail(orderNo)
  }, [orderNo]);

  const getSaleOrderDetail = async () => {
    dispatch(showLoading());
    let result = await OrderService.getSalesOrderDetailDiscountRateCal(orderNo).catch((error) => {
      if (error) {
        if (error?.status === 401) {
          return null;
        } else {
          AlertService.showMessageError(error.message);
          return null;
        }
      }
    });
    if (result) {
      setDiscountData(result);
      setDisplaySummaryData(result.discountSummary);
      setOrderDate(result.orderDate);
    } else {
      setDiscountData([]);
      setDisplaySummaryData([]);
      setOrderDate([]);
    }

    setDiscountData(result);
    setDisplaySummaryData(result.displaySummaryData);
    setOrderDate(result.orderDate);
    setStepId(result.stepId);
    if (result.stepId == 39) {
      getOrderDetailDiscountRateNoCal(orderNo)
    }
    dispatch(unLoading());
  };

  const getOrderDetailDiscountRateNoCal = async (orderNo) => {
    dispatch(showLoading());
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
      setOrderDate(result.orderDate);
    } else {
      setOrderData([]);
      setOrderDate(null);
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

  const confirmApproveOrder = async () => {
    Swal.fire({
      icon: "warning",
      title: "คุณต้องการที่จะยืนยันออเดอร์หรือไม่?",
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          dispatch(showLoading());
          let result = await ApproveOrdersService.saveApproveOrder(orderNo, empId);
          if(result.totalSuccess == 1){
          Swal.fire({
            title: "Success",
            text: "ยืนยันออเดอร์สำเร็จแล้ว",
            icon: "success",
            confirmButtonText: "OK",
          }).then((result) => {
            if (result.isConfirmed) {
              window.location.href = `/order/approve-order`;
            }
          });
        }else{
           Swal.fire({
            title: "Error",
            text: result.message,
            icon: "error",
            confirmButtonText: "OK",
           })
        }
          dispatch(unLoading());
        } catch (err) {
          dispatch(unLoading());
          if (err?.status === 401) {
            return null;
          } else {
            AlertService.showMessageError(err.message);
            return null;
          }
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
          <Link underline="hover" color="inherit" href="/order/approve-order">
            Manage Orders
          </Link>
          <Link underline="hover" color="inherit" href="/order/approve-order">
            อนุมัติออเดอร์
          </Link>
          <Typography color="primary.main">รายละเอียดอนุมัติออเดอร์</Typography>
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
        {stepId != 39 && (
          <SalesOrderDetail discountData={discountData} />
        )}
        {stepId == 39 && (
          <CalDiscount orderData={orderData} />
        )}
      </Grid>
      <Grid item lg={3} md={12} sm={12} xs={12}>
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
        >
          <Box sx={{ borderBottom: '2px solid #68939F' }}>
            <Typography fontSize={16} color="primary.main" fontWeight={600} mt={1}>{discountData?.custName} {discountData?.custSurname}</Typography>

            {discountData?.shipNo != null && (
              <>
                <Typography fontSize={14} color="primary.main" mt={2}>{discountData?.shipAddress} {discountData?.shipDistrict}</Typography>
                <Typography fontSize={14} color="primary.main" mt={1}>{discountData?.shipProvince} {discountData?.shipPostcode}</Typography>
                <Typography fontSize={14} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(discountData?.shipPhone)}</Typography>
              </>
            )}
            {discountData?.shipNo == null && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Typography fontSize={14} fontWeight={600} mt={3} mb={3} color="primary.main" component="h2">
                    - Not specified -
                  </Typography>
                </Box>
              </>
            )}
          </Box>
          <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง {formattedDate} {formattedTime}</Typography>
        </TableContainer>
        {stepId != 39 && (
          <SalesOrderSummary discountData={discountData} displaySummaryData={displaySummaryData} stepId={stepId} />
        )}
        {stepId == 39 && (
          <CalDiscountSummary orderData={orderData} />
        )}
        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
          <Button
            variant="contained"
            color="primary"
            fontSize={12}
            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
            href={`/order/approve-order`}
          >
            Back
          </Button>
        </Box>
        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
          <Button
            variant="contained"
            color="success"
            fontSize={12}
            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
            onClick={confirmApproveOrder}
          >
            ยืนยัน
          </Button>
        </Box>
      </Grid>
    </Grid>
  )
}

export default ApproveOrderDetail;