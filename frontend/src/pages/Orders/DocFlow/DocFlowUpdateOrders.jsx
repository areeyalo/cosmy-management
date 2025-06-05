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
    Badge,
    Chip,
    Avatar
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
        backgroundColor: '#f7f7f7',
        fontSize: "12px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));

const DocFlowUpdateOrders = () => {
    const [orderData, setOrderData] = useState([]);
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const stepId = process.env.REACT_APP_STEP_CREATE_SALES_ORDER;

    const dispatch = useDispatch();

    useEffect(() => {
        getOrderData(stepId, pageNo, rowsPerPage);
    }, [stepId, pageNo, rowsPerPage]);

    const getOrderData = async (stepId, pageNo, rowsPerPage) => {
        dispatch(showLoading());
        let result = await OrderService.getOrderData(stepId, pageNo, rowsPerPage).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setOrderData(result.orderList);
        setTotalCount(result.total);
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
                    <Typography color="primary.main">ตรวจสอบการสร้างบิล</Typography>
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
                        หน้าจอเมนูตรวจสอบการสร้างบิล
                    </Typography>
                    <br></br>
                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <TableCell className="table-cell-head-doc-flow" align="left">#</TableCell>
                                <TableCell className="table-cell-head-doc-flow" align="left">รหัสออเดอร์</TableCell>
                                <TableCell className="table-cell-head-doc-flow" align="right">Req Qty</TableCell>
                                <TableCell className="table-cell-head-doc-flow" align="right">Total Price (฿)</TableCell>
                                <TableCell className="table-cell-head-doc-flow" align="center">วันที่สร้างรายการ</TableCell>
                                <TableCell className="table-cell-head-doc-flow" align="center">สถานะออเดอร์</TableCell>
                                <TableCell className="table-cell-head-doc-flow" align="center">รายละเอียด</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orderData.length > 0 ? (
                                orderData.map((order, index) => {
                                    console.log(order);
                                    const { formattedDate, formattedTime } = formatDateTime(order.orderDate);

                                    return (
                                        <TableRow
                                            key={order.orderNo}
                                            sx={{
                                                backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                                                "&:last-child td, &:last-child th": { border: 0 }
                                            }}
                                        >
                                            <TableCell className="table-cell-body-doc-flow" align="left">{index + 1}</TableCell>
                                            <TableCell className="table-cell-body-doc-flow" align="left">{order.orderNo}</TableCell>
                                            <TableCell className="table-cell-body-doc-flow" align="right">{order.reqQty}</TableCell>
                                            <TableCell className="table-cell-body-doc-flow" align="right">{order.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                            <TableCell className="table-cell-body-doc-flow" align="center">
                                                <div>{formattedDate}</div>
                                                <div>{formattedTime}</div>
                                            </TableCell>

                                            <TableCell className="table-cell-body-doc-flow" align="center">
                                                <Box
                                                    sx={{
                                                        borderRadius: 50,
                                                        bgcolor: "#ff4d4d",
                                                        color: 'secondary.contrastText',
                                                        textAlign: 'center',
                                                        width: 'auto',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        p: 1
                                                    }}
                                                >
                                                    {order.stepId == process.env.REACT_APP_STEP_CREATE_SALES_ORDER ?
                                                        'รอสร้าง Delivery' : ''}
                                                    {order.stepId == process.env.REACT_APP_STEP_CREATE_DELIVERY ?
                                                        'รอสร้าง Billing' : ''}
                                                </Box>
                                            </TableCell>

                                            <TableCell className="table-cell-body-doc-flow" align="center"><Button
                                                sx={{
                                                    color: "#E6B100"
                                                }}
                                                href={`docflow/detail/${order.orderNo}`}
                                            >
                                                <FilePresentIcon />
                                            </Button></TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell className="table-cell-body-doc-flow" colSpan={7}>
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
                </TableContainer>
            </Grid>
        </Grid>
    )
}
export default DocFlowUpdateOrders;