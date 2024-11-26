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
import OrderDetail from "../../../components/Order/OrderDetail";
import OrderSummary from "../../../components/Order/OrderSummary";
import OrderService from "../../../services/OrderService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";

const CreateSalesOrdersDetail = () => {
  const { orderNo } = useParams();
  const [stepId, setStepId] = useState("");
  const [orderDate, setOrderDate] = useState("");
  const [custData, setCustData] = useState("");
  const dispatch = useDispatch();
  const [empId, setEmpId] = useState("");
  const [orderData, setOrderData] = useState("");
  useEffect(() => {
    setEmpId(localStorage.getItem("empId"));
  }, []);

  const discountData = {
    "orderNo": "C240900009",
    "customerId": 5,
    "custName": "กิตติมา",
    "custSurname": "บึงราษฎร์",
    "shipAddress": "132",
    "shipDistrict": "บางคอแหลม",
    "shipProvince": "กรุงเทพฯ",
    "shipPostcode": "10120",
    "shipPhone": "092-222444444",
    "orderDate": "2024-10-03T08:43:28.103+00:00",
    "stepId": 35,
    "discountData": [
      {
        "discountRate": 40,
        "SO": "1680000",
        "DO": "1680001",
        "BO": "1680002",
        "products": [
          {
            "productId": 3,
            "productName": "WY1128",
            "productTypeId": 2,
            "productTypeName": "Underwear",
            "productDetails": [
              {
                "color": "BE",
                "filePath": "../assets/images/products/1711596293516_0.jpg",
                "itemRate": [
                  {
                    "seqNo": 50,
                    "cup": "A",
                    "size": 75,
                    "cupSap": "B",
                    "sizeSap": 2,
                    "qty": 10,
                    "price": 790.75,
                    "discountPrice": 316.3,
                    "totalPrice": 474.45,
                    "stockItem": [
                      {
                        "lot": "Lot 1",
                        "stockQtyG": 0,
                        "stockQtyBgk5": 0
                      }
                    ]
                  }
                ]
              }
            ]
          },
          {
            "productId": 4,
            "productName": "WB3A14",
            "productTypeId": 1,
            "productTypeName": "Brassiere",
            "productDetails": [
              {
                "color": "BL",
                "filePath": "../assets/images/products/WB3A14_BL_F.jpg",
                "itemRate": [
                  {
                    "seqNo": 20,
                    "cup": "B",
                    "size": 80,
                    "cupSap": "B",
                    "sizeSap": 3,
                    "qty": 49,
                    "price": 790,
                    "discountPrice": 316,
                    "totalPrice": 474,
                    "stockItem": [
                      {
                        "lot": "04A",
                        "stockQtyG": 241,
                        "stockQtyBgk5": 237
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }

  console.log(discountData)
  // useEffect(() => {
  //     getOrderDetailDiscountRateCal(orderNo);
  // }, [orderNo]);

  // const getOrderDetailDiscountRateCal = async (orderNo) => {
  //     dispatch(showLoading());
  //     let result = await OrderService.getOrderDetailDiscountRateNoCal(orderNo).catch((error) => {
  //         if (error) {
  //             AlertService.showMessageError(error.message);
  //             return;
  //         }
  //     });
  //     setStepId(result.stepId);
  //         await OrderService.getOrderDetailDiscountRateCal(orderNo).then((res => {
  //         setDiscountData(res);
  //         setOrderDate(res.orderDate);
  //         setOrderData(result);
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

  const { formattedDate, formattedTime } = formatDateTime(discountData.orderDate);

  const formatPhoneNumber = (phoneNumber) => {
    const cleaned = ('' + phoneNumber).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return match[1] + '-' + match[2] + '-' + match[3];
    }
    return phoneNumber;
  }

  // const handleCalculateDiscount = async () => {
  //     try {
  //         dispatch(showLoading());
  //         await OrderService.deleteCalculateDiscountRate(orderNo,empId);
  //         dispatch(unLoading());

  //         dispatch(showLoading());
  //         await OrderService.calculateDiscountRate(orderNo,empId);
  //         dispatch(unLoading());

  //         dispatch(showLoading());
  //         const discountData = await OrderService.getTempOrderDetailDiscountRateCal(orderNo);
  //         setDiscountData(discountData);
  //         dispatch(unLoading());
  //     } catch (error) {
  //         console.error("Error fetching discount data", error);
  //     }
  // };

  // const handleCancel = async () => {
  //     dispatch(showLoading());
  //     await OrderService.deleteCalculateDiscountRate(orderNo,empId);
  //     setDiscountData(null);
  //     dispatch(unLoading());
  // };

  // const confirmDiscount = async () => {
  //     Swal.fire({
  //         title: "Do you want to confirm?",
  //         showDenyButton: true,
  //         showCancelButton: true,
  //         confirmButtonText: "Confirm",
  //         denyButtonText: `Don't confirm`,
  //     }).then(async (result) => {
  //         if (result.isConfirmed) {
  //             try {
  //                 dispatch(showLoading());

  //                 let result = await await OrderService.updateCalculateDiscountRate(orderNo,empId).catch((error) => {
  //                     AlertService.showMessageError(error.message);
  //                     return;
  //                 });
  //                 if (result) {
  //                     await OrderService.deleteCalculateDiscountRate(orderNo,empId);
  //                     setDiscountData(null);
  //                     Swal.fire({
  //                         title: "Success",
  //                         text: "คำนวณส่วนลดสำเร็จแล้ว",
  //                         icon: "success",
  //                         confirmButtonText: "OK",
  //                       }).then((result) => {
  //                         if (result.isConfirmed) {
  //                             window.location.href = `/calculate-discount-rate`;
  //                         }
  //                       });
  //                 }
  //                 dispatch(unLoading());
  //             } catch (err) {
  //                 console.error("Error fetching confirm discount rate:", err);
  //                 Swal.fire("Failed to fetch confirm discount rate", "", "error");
  //                 dispatch(unLoading());
  //                 return;
  //             }
  //         } else if (result.isDenied) {
  //             Swal.fire("Order was not confirm", "", "info");
  //         }
  //     });
  // }

  return (
    <Grid container lg={12} spacing={3} sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}>
      <Grid item lg={2} md={12} sm={12} xs={12}>
      </Grid>
      <Grid item lg={10} md={12} sm={12} xs={12}>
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
      <Grid item lg={2} >
      </Grid>
      <Grid item lg={7} md={12} sm={12} xs={12} mb={2}>
        <OrderDetail orderData={orderData} discountData={discountData} stepId={discountData.stepId} />
      </Grid>
      <Grid item lg={3} md={12} sm={12} xs={12}>
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
        >
          <Box sx={{ borderBottom: '2px solid #68939F' }}>
            <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{discountData.custName} {discountData.custSurname}</Typography>
            <Typography fontSize={12} color="primary.main" mt={2}>{discountData.shipAddress} {discountData.shipDistrict}</Typography>
            <Typography fontSize={12} color="primary.main" mt={1}>{discountData.shipProvince} {discountData.shipPostcode}</Typography>
            <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(discountData.shipPhone)}</Typography>
          </Box>
          <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={12} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
        </TableContainer>
        <OrderSummary orderData={orderData} discountData={discountData} stepId={discountData.stepId} />
        {discountData.stepId == '35' && (
          <><Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
            <Button
              variant="contained"
              color="primary"
              fontSize={12}
              sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
            // onClick={handleCancel}
            >
              อนุมัติ
            </Button>
          </Box>
            <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2} mb={2}>
              <Button
                variant="contained"
                color="primary"
                fontSize={12}
                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                href={`/order/create-sales-order`}
              >
                กลับ
              </Button>
            </Box></>
        )}
        {discountData.stepId == '24' && (
          <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
            <Button
              variant="contained"
              color="success"
              fontSize={12}
              sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
              href={`/order/create-sales-order`}
            >
              สร้างใบรายการขาย
            </Button>
          </Box>
        )}
      </Grid>
    </Grid>
  )
}

export default CreateSalesOrdersDetail;