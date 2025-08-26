import React, { useEffect, useState } from "react";
import {
  Grid,
  Box,
  Button,
  Table,
  TableHead,
  TableRow,
  TableBody,
  Typography,
  Breadcrumbs,
  Link,
  TableContainer,
  Paper,
  Alert,
  TablePagination,
  TableCell
} from "@mui/material";
import FilePresentIcon from '@mui/icons-material/FilePresent';
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import OrderService from "../../../services/OrderService";
import ApproveOrdersService from "../../../services/ApproveOrdersService";
import '../../Orders/TableStyles.css';

function formatNumberWithThousandsSeparator(number) {
  return new Intl.NumberFormat('en-US').format(number);
}

const ApproveOrders = () => {
  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalCount, setTotalCount] = useState(0);
  const [orderData, setOrderData] = useState([]);
  const [totalCountNoStock, setTotalCountNoStock] = useState(0);
  const [orderDataNoStock, setOrderDataNoStock] = useState([]);
  const [saleOrderMap, setSaleOrderMap] = useState([]);

  const stepId = process.env.REACT_APP_STEP_CREATE_BILL;

  const dispatch = useDispatch();

  useEffect(() => {
    getOrderData()
    getOrderDataNotStock()
  }, [stepId, pageNo, rowsPerPage]);

  useEffect(() => {
    const fetchSaleOrders = async () => {
      const map = {};
      await Promise.all(
        orderData.map(async (order) => {
          try {
            const sale = await ApproveOrdersService.getSaleOrder(order.orderNo);
            map[order.orderNo] = sale;
            console.log(sale)
          } catch (error) {
            console.error(`Error fetching sales order for ${order.orderNo}`, error);
            map[order.orderNo] = null;
          }
        })
      );
      setSaleOrderMap(map);
    };

    if (orderData.length > 0) {
      fetchSaleOrders();
    }

  }, [orderData]);

  const getOrderData = async () => {
    dispatch(showLoading());
    let result = await OrderService.getOrderData(stepId, pageNo, rowsPerPage).catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    if (result && result.orderList) {
      setOrderData(result.orderList);
      setTotalCount(result.total);
    }
    dispatch(unLoading());
  };

  const getOrderDataNotStock = async () => {
    dispatch(showLoading());
    let result = await OrderService.getOrderData(39, pageNo, rowsPerPage).catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    if (result && result.orderList) {
      setOrderDataNoStock(result.orderList);
      setTotalCountNoStock(result.total);
    }
    dispatch(unLoading());
  };

  const handleChangePage = (event, newPage) => {
    dispatch(showLoading());
    setPageNo(newPage);
    dispatch(unLoading());
  };

  const handleChangeRowsPerPage = (event) => {
    dispatch(showLoading());
    setRowsPerPage(parseInt(event.target.value, 10));
    setPageNo(0);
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

  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ marginTop: "2rem", backgroundColor: "#f5f5f5" }}
      alignItems="center"
      justifyContent="center"
    >
      <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Link underline="hover" color="inherit" href="#">
            Manage Orders
          </Link>
          <Typography color="primary.main">อนุมัติออเดอร์</Typography>
        </Breadcrumbs>
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "4rem", minHeight: "70vh" }}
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
            หน้าจอเมนูอนุมัติออเดอร์
          </Typography>
          <br></br>

          <Table aria-label="simple table" >
            <TableHead>
              <TableRow>
                <TableCell className="table-cell-head-approve" align="left">#</TableCell>
                <TableCell className="table-cell-head-approve" align="left">รหัสออเดอร์</TableCell>
                <TableCell className="table-cell-head-approve" align="right">Req Qty</TableCell>
                <TableCell className="table-cell-head-approve" align="right">Total Price (฿)</TableCell>
                <TableCell className="table-cell-head-approve" align="center">Sales Order No.</TableCell>
                <TableCell className="table-cell-head-approve" align="center">วันที่สร้างรายการ</TableCell>
                <TableCell className="table-cell-head-approve" align="center">สถานะออเดอร์</TableCell>
                <TableCell className="table-cell-head-approve" align="center">รายละเอียด</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>

              {orderData.length > 0 ? (
                orderData.map((order, index) => {
                  const { formattedDate, formattedTime } = formatDateTime(order.orderDate);
                  const sale = saleOrderMap[order.orderNo];

                  return (
                    <TableRow
                      key={order.orderNo}
                      sx={{
                        backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                        "&:last-child td, &:last-child th": { border: 0 }
                      }}
                    >
                      <TableCell className="table-cell-body-approve" align="left">{index + 1}</TableCell>
                      <TableCell className="table-cell-body-approve" align="left">{order.orderNo}</TableCell>
                      <TableCell className="table-cell-body-approve" align="right">{formatNumberWithThousandsSeparator(order.reqQty)}</TableCell>
                      <TableCell className="table-cell-body-approve" align="right">
                        {order.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                      </TableCell>
                      <TableCell className="table-cell-body-approve" align="center">
                        {Array.isArray(sale) && sale.length > 0 ? (
                          sale.map((s, idx) => (
                            <div key={idx} style={{ paddingBottom: 4 }}>
                              <div>SO : {s.salesOrderNo}</div>
                              <div>DO : {s.deliveryNo}</div>
                              <div>BO : {s.billingNo}</div>
                              {idx < sale.length - 1 && (
                                <div
                                  style={{
                                    height: "1px",
                                    backgroundColor: "#ccc",
                                    margin: "4px 0"
                                  }}
                                />
                              )}
                            </div>
                          ))
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="table-cell-body-approve" align="center">
                        <div>{formattedDate}</div>
                        <div>{formattedTime}</div>
                      </TableCell>
                      <TableCell className="table-cell-body-approve" align="center">
                        <Box
                          sx={{
                            borderRadius: 50,
                            bgcolor: "#E6B100",
                            color: 'secondary.contrastText',
                            textAlign: 'center',
                            width: 'auto',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            p: 1
                          }}
                        >
                          ยังไม่ได้อนุมัติ
                        </Box>
                      </TableCell>
                      <TableCell className="table-cell-body-approve" align="center">
                        <Button
                          sx={{
                            color: "#E6B100",
                            '&:hover': { color: "#FFC300" }
                          }}
                          href={`approve-order/detail/${order.orderNo}`}
                        >
                          <FilePresentIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell className="table-cell-body-approve" colSpan={8}>
                    <Alert severity="warning">Order Not Found.</Alert>
                  </TableCell>
                </TableRow>
              )}

            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={pageNo}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
          {orderDataNoStock.length > 0 && (
            <>
              <Typography
                color="error"
                fontWeight={600}
                sx={{
                  fontSize: "18px",
                  marginLeft: "1rem",
                  paddingBottom: "1rem",
                  marginTop: "1rem",
                }}
              >
                Stock Shortage
              </Typography>

              <Table aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <TableCell className="table-cell-head-error" align="left">#</TableCell>
                    <TableCell className="table-cell-head-error" align="left">รหัสออเดอร์</TableCell>
                    <TableCell className="table-cell-head-error" align="right">Req Qty</TableCell>
                    <TableCell className="table-cell-head-error" align="right">Total Price (฿)</TableCell>
                    <TableCell className="table-cell-head-error" align="center">Sales Order No.</TableCell>
                    <TableCell className="table-cell-head-error" align="center">วันที่สร้างรายการ</TableCell>
                    <TableCell className="table-cell-head-error" align="center">สถานะออเดอร์</TableCell>
                    <TableCell className="table-cell-head-error" align="center">รายละเอียด</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orderDataNoStock.map((order, index) => {
                    const { formattedDate, formattedTime } = formatDateTime(order.orderDate);
                    return (
                      <TableRow
                        key={order.orderNo}
                        sx={{
                          backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                          "&:last-child td, &:last-child th": { border: 0 }
                        }}
                      >
                        <TableCell className="table-cell-body-approve" align="left">{index + 1}</TableCell>
                        <TableCell className="table-cell-body-approve" align="left">{order.orderNo}</TableCell>
                        <TableCell className="table-cell-body-approve" align="right">{formatNumberWithThousandsSeparator(order.reqQty)}</TableCell>
                        <TableCell className="table-cell-body-approve" align="right">
                          {order.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                        </TableCell>
                        <TableCell className="table-cell-body-approve" align="center">
                          <span style={{ color: 'red' }}>Stock Shortage</span>
                        </TableCell>
                        <TableCell className="table-cell-body-approve" align="center">
                          <div>{formattedDate}</div>
                          <div>{formattedTime}</div>
                        </TableCell>
                        <TableCell className="table-cell-body-approve" align="center">
                          <Box
                            sx={{
                              borderRadius: 50,
                              bgcolor: "#E6B100",
                              color: 'secondary.contrastText',
                              textAlign: 'center',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              px: 2,
                              py: 1
                            }}
                          >
                            ยังไม่ได้อนุมัติ
                          </Box>
                        </TableCell>
                        <TableCell className="table-cell-body-approve" align="center">
                          <Button
                            sx={{
                              color: "#E6B100",
                              '&:hover': { color: "#FFC300" }
                            }}
                            href={`approve-order/detail/${order.orderNo}`}
                          >
                            <FilePresentIcon />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </>
          )}

        </TableContainer>
      </Grid>
    </Grid>
  )
}

export default ApproveOrders;