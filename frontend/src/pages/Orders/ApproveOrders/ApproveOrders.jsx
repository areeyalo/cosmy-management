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
    Tooltip
} from "@mui/material";
import FilePresentIcon from '@mui/icons-material/FilePresent';
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import OrderService from "../../../services/OrderService";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "14px",
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: theme.palette.action.hover,
        fontSize: "12px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));
const StyledTableCellSales = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "14px",
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: theme.palette.action.hover,
        fontSize: "12px",
        borderBottom: 'none',
    },
}));


const ApproveOrders = () => {

    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);

    const dispatch = useDispatch();

    const orderData = {
        "total": 4,
        "orderList": [
            {
                "orderNo": "C241000000",
                "saleOrder": [{
                    "so": "1680000",
                    "do": "1680001",
                    "bo": "1680002"
                }, {
                    "so": "1680004",
                    "do": "1680005",
                    "bo": "1680006"
                }],
                "orderDate": "2024-10-03T15:34:48.81",
                "reqQty": 142,
                "overReqQty": 26,
                "stepId": 35,
                "totalPrice": 107111
            },
            {
                "orderNo": "C240900009",
                "saleOrder": [{
                    "so": "1680000",
                    "do": "1680001",
                    "bo": "1680002"
                }],
                "orderDate": "2024-10-03T15:43:28.103",
                "reqQty": 245,
                "overReqQty": 0,
                "stepId": 35,
                "totalPrice": 204650
            },
            {
                "orderNo": "C241100003",
                "saleOrder": [{
                    "so": "1680000",
                    "do": "1680001",
                    "bo": "1680002"
                }],
                "orderDate": "2024-11-13T16:26:27.907",
                "reqQty": 22,
                "overReqQty": 3,
                "stepId": 35,
                "totalPrice": 16703
            },
            {
                "orderNo": "C241100007",
                "saleOrder": [{
                    "so": "1680000",
                    "do": "1680001",
                    "bo": "1680002"
                }],
                "orderDate": "2024-11-14T11:58:09.973",
                "reqQty": 7,
                "overReqQty": 0,
                "stepId": 35,
                "totalPrice": 9030
            }
        ]
    }

    // useEffect(() => {
    //     getOrderData(pageNo, rowsPerPage);
    // }, [pageNo, rowsPerPage]);

    // const getOrderData = async (pageNo, rowsPerPage) => {
    //     dispatch(showLoading());
    //     let result = await OrderService.getOrderData(pageNo, rowsPerPage).catch((error) => {
    //         if (error) {
    //             AlertService.showMessageError(error.message);
    //             return;
    //         }
    //     });
    //     setOrderData(result.orderList);
    //     setTotalCount(result.total);
    //     dispatch(unLoading());
    // };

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

    const [filter, setFilter] = useState('ยังไม่อนุมัติ');

    const handleFilterChange = (status) => {
        dispatch(showLoading());
        setFilter(status);
        dispatch(unLoading());
    };

    const filterMap = {
        'ยังไม่อนุมัติ': 35,
    };

    const filteredOrderData = filterMap[filter] instanceof Array
        ? orderData.orderList.filter((order) => filterMap[filter].includes(order.stepId))
        : orderData.orderList.filter((order) => order.stepId === filterMap[filter]);

    const getStatusProps = (stepId) => {
        switch (stepId) {
            case 35:
                return {
                    statusText: "ยังไม่อนุมัติ",
                    color: "#E6B100",
                };

        }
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
                    <Typography color="primary.main">สร้างใบรายการขาย</Typography>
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
                        หน้าจอเมนูสร้างใบรายการขาย
                    </Typography>
                    <br></br>
                    <Grid item lg={3} mb={3}>
                        <Box>
                            <Box className="button-container" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Button
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'ยังไม่อนุมัติ' ? '#003F51' : 'initial',
                                        color: filter === 'ยังไม่อนุมัติ' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                    }}
                                    className={`button ${filter === 'ยังไม่อนุมัติ' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('ยังไม่อนุมัติ')}
                                >
                                    ยังไม่อนุมัติ
                                </Button>
                            </Box>
                        </Box>
                    </Grid>
                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="left">#</StyledTableCell>
                                <StyledTableCell align="left">รหัสออเดอร์</StyledTableCell>
                                <StyledTableCell align="right">Req Qty</StyledTableCell>
                                <StyledTableCell align="right">Total Price (฿)</StyledTableCell>
                                <StyledTableCell align="center">Sale Order No.</StyledTableCell>
                                <StyledTableCell align="center">วันที่สร้างรายการ</StyledTableCell>
                                <StyledTableCell align="center">สถานะออเดอร์</StyledTableCell>
                                <StyledTableCell align="center">รายละเอียด</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredOrderData.length > 0 ? (
                                filteredOrderData.map((order, index) => {
                                    const { statusText, color } = getStatusProps(order.stepId);
                                    const { formattedDate, formattedTime } = formatDateTime(order.orderDate);
                                    const rowBackgroundColor = index % 2 === 0 ? '#f7f7f7' : '#ffffff';
                                    return (
                                        <TableRow
                                            key={order.orderNo}
                                            sx={{
                                                backgroundColor: rowBackgroundColor,
                                                "&:last-child td, &:last-child th": { border: 0 },
                                            }}
                                        >
                                            <StyledTableCell align="left">{index + 1}</StyledTableCell>
                                            <StyledTableCell align="left">{order.orderNo}</StyledTableCell>
                                            <StyledTableCell align="right">{order.reqQty}</StyledTableCell>
                                            <StyledTableCell align="right">{order.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                            <StyledTableCell align="center">
                                                <Table size="small" sx={{ margin: 1 }}>
                                                    <TableBody>
                                                        {order.saleOrder.length > 0 ? (
                                                            order.saleOrder.map((sale, saleIndex) => (
                                                                <React.Fragment key={saleIndex}>
                                                                    <TableRow
                                                                        sx={{
                                                                            backgroundColor: rowBackgroundColor,
                                                                            "&:last-child td, &:last-child th": { border: 0 },
                                                                        }}
                                                                    >
                                                                        <StyledTableCellSales align="center">SO: {sale.so}</StyledTableCellSales>
                                                                    </TableRow>
                                                                    <TableRow
                                                                        sx={{
                                                                            backgroundColor: rowBackgroundColor,
                                                                        }}
                                                                    >
                                                                        <StyledTableCellSales align="center">DO: {sale.do}</StyledTableCellSales>
                                                                    </TableRow>
                                                                    <TableRow
                                                                        sx={{
                                                                            backgroundColor: rowBackgroundColor,
                                                                        }}
                                                                    >
                                                                        <StyledTableCellSales align="center">BO: {sale.bo}</StyledTableCellSales>
                                                                    </TableRow>


                                                                    {saleIndex < order.saleOrder.length - 1 && (
                                                                        <TableRow
                                                                            sx={{
                                                                                backgroundColor: rowBackgroundColor,
                                                                                borderBottom: '2px solid #000', 
                                                                            }}
                                                                        >
                                                                        </TableRow>
                                                                    )}
                                                                </React.Fragment>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <StyledTableCellSales colSpan={2} align="center">No Sale Order</StyledTableCellSales>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </StyledTableCell>
                                            <StyledTableCell align="center">
                                                <div>{formattedDate}</div>
                                                <div>{formattedTime}</div>
                                            </StyledTableCell>
                                            <StyledTableCell align="center">
                                                <Tooltip title={statusText}>
                                                    <Box
                                                        sx={{
                                                            borderRadius: 50,
                                                            bgcolor: color,
                                                            color: 'secondary.contrastText',
                                                            textAlign: 'center',
                                                            width: 'auto',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            p: 1
                                                        }}
                                                    >
                                                        {statusText}
                                                    </Box>
                                                </Tooltip>
                                            </StyledTableCell>
                                            <StyledTableCell align="center">
                                                <Button
                                                    sx={{
                                                        color: "#E6B100",
                                                        '&:hover': {
                                                            color: "#FFC300"
                                                        }
                                                    }}
                                                    href={`approve-order/detail/${order.orderNo}`}
                                                >
                                                    <FilePresentIcon />
                                                </Button>
                                            </StyledTableCell>
                                        </TableRow>

                                    );
                                })
                            ) : (
                                <TableRow>
                                    <StyledTableCell colSpan={7}>
                                        <Alert severity="warning">Order Not Found.</Alert>
                                    </StyledTableCell>
                                </TableRow>
                            )}

                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={filteredOrderData.length}
                        rowsPerPage={rowsPerPage}
                        page={pageNo}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </TableContainer>
            </Grid>
        </Grid>
    )
}

export default ApproveOrders;