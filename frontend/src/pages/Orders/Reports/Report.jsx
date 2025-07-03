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
    TablePagination
} from "@mui/material";
import FilePresentIcon from '@mui/icons-material/FilePresent';
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import OrderService from "../../../services/OrderService";

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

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
        fontSize: "14px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));

const Report = () => {
    const [empId, setEmpId] = useState("");
    const [orderData, setOrderData] = useState([]);
    const [listBusName, setListBusName] = useState([]);
    const [role, setRole] = useState("");
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);

    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
        const storedListBusName = localStorage.getItem("listBusName");
        if (storedListBusName) {
            setListBusName(JSON.parse(storedListBusName));
        }
        setRole(localStorage.getItem("role"));
    }, []);

    console.log(role)
    useEffect(() => {
        if (listBusName.length > 0 && role == 'Business') {
        getOrderByBusNameData();
        }else{
        getOrderData()
        }
    }, [pageNo, rowsPerPage, listBusName]);

    const getOrderByBusNameData = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderByBusNameData(pageNo, rowsPerPage, listBusName).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result)
        setOrderData(result.orderList);
        setTotalCount(result.total);
        dispatch(unLoading());
    };

    const getOrderData = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderData(pageNo, rowsPerPage).catch((error) => {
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

    const [filter, setFilter] = useState('ยังไม่ตรวจสอบปริมาณ');

    const handleFilterChange = (status) => {
        dispatch(showLoading());
        setFilter(status);
        dispatch(unLoading());
    };

    const filterMap = {
        'ยังไม่ตรวจสอบปริมาณ': 20,
    };

    const filteredOrderData = filterMap[filter] instanceof Array
    ? orderData.filter(order => filterMap[filter].includes(order.stepId)) 
    : orderData.filter(order => order.stepId === filterMap[filter]);

    const getStatusProps = (stepId) => {
        switch (stepId) {
            case 20:
                return {
                    statusText: "ยังไม่ตรวจสอบปริมาณ",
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
                    <Typography color="primary.main">จัดสินค้า</Typography>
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
                       การจัดสินค้า (Pick & Pack)
                    </Typography>
                    <br></br>
                    <Grid item lg={12} mb={3}>
                        <Box>
                        <Box className="button-container" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Button
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#003F51' : 'initial',
                                        color: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                    }}
                                    className={`button ${filter === 'ยังไม่ตรวจสอบปริมาณ' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('ยังไม่ตรวจสอบปริมาณ')}
                                >
                                    ทั้งหมด
                                </Button>
                                <Button
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#003F51' : 'initial',
                                        color: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                    }}
                                    className={`button ${filter === 'ยังไม่ตรวจสอบปริมาณ' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('ยังไม่ตรวจสอบปริมาณ')}
                                >
                                    ยังไม่จัดสินค้า
                                </Button>
                                <Button
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#003F51' : 'initial',
                                        color: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                    }}
                                    className={`button ${filter === 'ยังไม่ตรวจสอบปริมาณ' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('ยังไม่ตรวจสอบปริมาณ')}
                                >
                                    เตรียมจัดส่ง
                                </Button>
                                <Button
                                    sx={{
                                        font: 'normal normal bold 14px NotoSansThai',
                                        flex: 1,
                                        backgroundColor: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#003F51' : 'initial',
                                        color: filter === 'ยังไม่ตรวจสอบปริมาณ' ? '#fff' : 'initial',
                                        borderRadius: '20px',
                                    }}
                                    className={`button ${filter === 'ยังไม่ตรวจสอบปริมาณ' ? 'active' : ''}`}
                                    onClick={() => handleFilterChange('ยังไม่ตรวจสอบปริมาณ')}
                                >
                                    เรียบร้อยแล้ว
                                </Button>
                            </Box>
                        </Box>
                    </Grid> 
                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="left">#</StyledTableCell>
                                <StyledTableCell align="left">รหัสออเดอร์</StyledTableCell>
                                <StyledTableCell align="right">ปริมาณสินค้าที่ต้องการ</StyledTableCell>
                                <StyledTableCell align="right">ราคา</StyledTableCell>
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

                                return (
                                    <TableRow
                                        key={order.orderNo}
                                        sx={{
                                            backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                                            "&:last-child td, &:last-child th": { border: 0 }
                                        }}
                                    >
                                        <StyledTableCell align="left">{index + 1}</StyledTableCell>
                                        <StyledTableCell align="left">{order.orderNo}</StyledTableCell>
                                        <StyledTableCell align="right">{formatNumberWithThousandsSeparator(order.reqQty)}</StyledTableCell>
                                        <StyledTableCell align="right" sx={{ color: order.overReqQty > 0 ? 'red' : 'inherit' }}>{formatNumberWithThousandsSeparator(order.overReqQty)}</StyledTableCell>
                                        <StyledTableCell align="center">
                                            <div>{formattedDate}</div>
                                            <div>{formattedTime}</div>
                                        </StyledTableCell>

                                        <StyledTableCell align="center">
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
                                        </StyledTableCell>

                                        <StyledTableCell align="center"><Button
                                            sx={{
                                                color: "#E6B100"
                                            }}
                                        href={`quantity-check/detail/${order.orderNo}`}
                                        >
                                            <FilePresentIcon />
                                        </Button></StyledTableCell>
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

export default Report;