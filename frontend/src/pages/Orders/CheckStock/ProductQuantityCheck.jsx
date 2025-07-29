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
import '../../Orders/TableStyles.css';

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

const ProductQuantityCheck = () => {
    const [empId, setEmpId] = useState("");
    const [orderData, setOrderData] = useState([]);
    const [listBusName, setListBusName] = useState([]);
    const [role, setRole] = useState("");
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const stepId = process.env.REACT_APP_STEP_RECEIVED;

    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
        const storedListBusName = localStorage.getItem("listBusName");
        if (storedListBusName) {
            setListBusName(JSON.parse(storedListBusName));
        }
        setRole(localStorage.getItem("role"));
    }, []);

    useEffect(() => {

        if (listBusName.length > 0 && role == 'Business') {
            getOrderByBusNameData();
        }
        else if (listBusName.length = 0 || role == '') {

        } else {
            getOrderData()
        }
    }, [pageNo, rowsPerPage, listBusName]);

    const getOrderByBusNameData = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderByBusNameData(pageNo, rowsPerPage, stepId, listBusName).catch((error) => {
        if (error?.status === 401) {
            return null;
        } else {
            AlertService.showMessageError(error.message);
            return null;
        }
        });
        if (result) { 
        setOrderData(result.orderList);
        setTotalCount(result.total);
        } else {
            setOrderData([]); 
            setTotalCount(0);
        }
        dispatch(unLoading());
    };

    const getOrderData = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderData(stepId, pageNo, rowsPerPage).catch((error) => {
        if (error?.status === 401) {
            return null;
        } else {
            AlertService.showMessageError(error.message);
            return null;
        }
        });
        if (result) { 
            setOrderData(result.orderList);
            setTotalCount(result.total);
        } else {
            setOrderData([]); 
            setTotalCount(0);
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
                    <Typography color="primary.main">ตรวจสอบปริมาณสินค้า</Typography>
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
                        เมนูตรวจสอบปริมาณสินค้า
                    </Typography>
                    <br></br>
                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <TableCell className="table-cell-head-check-stock" align="left">#</TableCell>
                                <TableCell className="table-cell-head-check-stock" align="left">รหัสออเดอร์</TableCell>
                                <TableCell className="table-cell-head-check-stock" align="right">ปริมาณสินค้าที่ต้องการ</TableCell>
                                <TableCell className="table-cell-head-check-stock" align="right">ปริมาณสินค้าที่ต้องการเพิ่ม</TableCell>
                                <TableCell className="table-cell-head-check-stock" align="center">วันที่สร้างรายการ</TableCell>
                                <TableCell className="table-cell-head-check-stock" align="center">สถานะออเดอร์</TableCell>
                                <TableCell className="table-cell-head-check-stock" align="center">รายละเอียด</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orderData.length > 0 ? (
                                orderData.map((order, index) => {
                                    const { formattedDate, formattedTime } = formatDateTime(order.orderDate);

                                    return (
                                        <TableRow
                                            key={order.orderNo}
                                            sx={{
                                                backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                                                "&:last-child td, &:last-child th": { border: 0 }
                                            }}
                                        >
                                            <TableCell className="table-cell-body-check-stock" align="left">{index + 1}</TableCell>
                                            <TableCell className="table-cell-body-check-stock" align="left">{order.orderNo}</TableCell>
                                            <TableCell className="table-cell-body-check-stock" align="right">{formatNumberWithThousandsSeparator(order.reqQty)}</TableCell>
                                            <TableCell className="table-cell-body-check-stock" align="right" sx={{ color: order.overReqQty > 0 ? 'red' : 'inherit' }}>{formatNumberWithThousandsSeparator(order.overReqQty)}</TableCell>
                                            <TableCell className="table-cell-body-check-stock" align="center">
                                                <div>{formattedDate}</div>
                                                <div>{formattedTime}</div>
                                            </TableCell>

                                            <TableCell className="table-cell-body-check-stock" align="center">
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
                                                    รอตรวจสอบปริมาณสินค้า
                                                </Box>
                                            </TableCell>

                                            <TableCell className="table-cell-body-check-stock" align="center"><Button
                                                sx={{
                                                    color: "#E6B100"
                                                }}
                                                href={`quantity-check/detail/${order.orderNo}`}
                                            >
                                                <FilePresentIcon />
                                            </Button></TableCell>
                                        </TableRow>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <TableCell className="table-cell-body-check-stock" colSpan={7}>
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

export default ProductQuantityCheck;