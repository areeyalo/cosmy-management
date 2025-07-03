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
import '../../Orders/TableStyles.css';

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

const CreateSalesOrders = () => {
    const [orderData, setOrderData] = useState([]);
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [stepId, setStepId] = useState(0);

    const [totalWaitSales, setTotalWaitSales] = useState(0);
    const [totalCreateSucc, setTotalCreateSucc] = useState(0);
    const [totalCreateErr, setTotalCreateErr] = useState(0);

    const dispatch = useDispatch();

    useEffect(() => {
        setStepId(process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE);
        getCountTotalOrder();
    }, []);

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

    const getCountTotalOrder = async () => {
        dispatch(showLoading());
        let result = await OrderService.getCountTotalOrderData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setTotalWaitSales(result.totalWaitSales);
        setTotalCreateSucc(result.totalCreateSucc);
        setTotalCreateErr(result.totalCreateErr);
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

    const [filter, setFilter] = useState('ยังไม่สร้างใบรายการขาย');

    const handleFilterChange = (status) => {
        dispatch(showLoading());
        setFilter(status);
        if (status == 'ยังไม่สร้างใบรายการขาย') {
            setStepId(process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE);
        } else if (status == 'สร้างใบรายการขายแล้ว') {
            setStepId(process.env.REACT_APP_STEP_CREATE_BILL);
        } else if (status == 'สร้างใบรายการขายไม่สำเร็จ') {
            setStepId(process.env.REACT_APP_STEP_CREATE_SALES_ORDER);
        }
        dispatch(unLoading());
    };

    const filterMap = {
        'ยังไม่สร้างใบรายการขาย': parseInt(process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE, 10),
        'สร้างใบรายการขายแล้ว': parseInt(process.env.REACT_APP_STEP_CREATE_BILL, 10),
        'สร้างใบรายการขายไม่สำเร็จ': parseInt(process.env.REACT_APP_STEP_CREATE_SALES_ORDER, 10),
    };

    const filteredOrderData = filterMap[filter] instanceof Array
        ? orderData.filter(order => filterMap[filter].includes(order.stepId))
        : orderData.filter(order => order.stepId === filterMap[filter]);

    const getStatusProps = (stepId) => {
        switch (stepId) {
            case parseInt(process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE, 10):
                return {
                    statusText: "ยังไม่สร้างใบรายการขาย",
                    color: "#E6B100",
                };
            case parseInt(process.env.REACT_APP_STEP_CREATE_BILL, 10):
                return {
                    statusText: "สร้างใบรายการขายแล้ว",
                    color: "#00A548",
                };
            case parseInt(process.env.REACT_APP_STEP_CREATE_SALES_ORDER, 10):
                return {
                    statusText: "สร้างใบรายการขายไม่สำเร็จ",
                    color: "#ff4d4d",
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
                    <Grid item lg={6} mb={3}>
                        <Box>
                            <Box className="button-container" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Chip
                                    avatar={<Avatar> <Badge badgeContent={totalWaitSales} color="warning" showZero></Badge></Avatar>}
                                    label="ยังไม่สร้างใบรายการขาย"
                                    variant="outlined"
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'ยังไม่สร้างใบรายการขาย' ? '#003F51' : 'initial',
                                        color: filter === 'ยังไม่สร้างใบรายการขาย' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                        marginRight: '10px'
                                    }}
                                    clickable
                                    className={`button ${filter === 'ยังไม่สร้างใบรายการขาย' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('ยังไม่สร้างใบรายการขาย')}
                                />
                                <Chip
                                    avatar={<Avatar> <Badge badgeContent={totalCreateSucc} color="success" showZero></Badge></Avatar>}
                                    label="สร้างใบรายการขายแล้ว"
                                    variant="outlined"
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'สร้างใบรายการขายแล้ว' ? '#003F51' : 'initial',
                                        color: filter === 'สร้างใบรายการขายแล้ว' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                        marginRight: '10px'
                                    }}
                                    className={`button ${filter === 'สร้างใบรายการขายแล้ว' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('สร้างใบรายการขายแล้ว')}
                                    clickable
                                />
                                <Chip
                                    avatar={<Avatar> <Badge badgeContent={totalCreateErr} color="error"></Badge></Avatar>}
                                    label="สร้างใบรายการขายไม่สำเร็จ"
                                    variant="outlined"
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'สร้างใบรายการขายไม่สำเร็จ' ? '#003F51' : 'initial',
                                        color: filter === 'สร้างใบรายการขายไม่สำเร็จ' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                        marginRight: '10px;'
                                    }}
                                    className={`button ${filter === 'สร้างใบรายการขายไม่สำเร็จ' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('สร้างใบรายการขายไม่สำเร็จ')}
                                    clickable
                                />
                            </Box>
                        </Box>
                    </Grid>
                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <TableCell className="table-cell-head-sales" align="left">#</TableCell>
                                <TableCell className="table-cell-head-sales" align="left">รหัสออเดอร์</TableCell>
                                <TableCell className="table-cell-head-sales" align="right">Req Qty</TableCell>
                                <TableCell className="table-cell-head-sales" align="right">Total Price (฿)</TableCell>
                                <TableCell className="table-cell-head-sales" align="center">วันที่สร้างรายการ</TableCell>
                                <TableCell className="table-cell-head-sales" align="center">สถานะออเดอร์</TableCell>
                                <TableCell className="table-cell-head-sales" align="center">รายละเอียด</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredOrderData.length > 0 ? (
                                filteredOrderData.map((order, index) => {
                                    const { statusText, color } = getStatusProps(order.stepId);
                                    const { formattedDate, formattedTime } = formatDateTime(order.orderDate);

                                    return (
                                        <TableRow
                                            key={order.orderNo}
                                            sx={{
                                                backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                                                "&:last-child td, &:last-child th": { border: 0 }
                                            }}
                                        >
                                            <TableCell className="table-cell-body-sales" align="left">{index + 1}</TableCell>
                                            <TableCell className="table-cell-body-sales" align="left">{order.orderNo}</TableCell>
                                            <TableCell className="table-cell-body-sales" align="right">{formatNumberWithThousandsSeparator(order.reqQty)}</TableCell>
                                            <TableCell className="table-cell-body-sales" align="right">{order.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                            <TableCell className="table-cell-body-sales" align="center">
                                                <div>{formattedDate}</div>
                                                <div>{formattedTime}</div>
                                            </TableCell>

                                            <TableCell className="table-cell-body-sales" align="center">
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
                                            </TableCell>

                                            <TableCell className="table-cell-body-sales" align="center">
                                                <Button
                                                    sx={{ color: "#E6B100" }}
                                                    href={`create-sales-order/step/${order.stepId}/detail/${order.orderNo}`}
                                                >
                                                    <FilePresentIcon />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell className="table-cell-body-sales" colSpan={7}>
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

export default CreateSalesOrders;