import React, { useEffect, useState } from "react";
import {
    Grid,
    Button,
    Typography,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    Box,
    Modal,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Collapse,
    IconButton,
} from "@mui/material";
import OrderDetail from "../../../components/Order/OrderDetail";
import OrderSummary from "../../../components/Order/OrderSummary";
import OrderService from "../../../services/OrderService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import SmartDisplayIcon from '@mui/icons-material/SmartDisplay';
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

const modalStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: 1000,
    bgcolor: "background.paper",
    borderRadius: "15px",
    boxShadow: 24,
    p: 4,
};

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

const StyledTableCellDiscount = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 10px NotoSansThai",
        backgroundColor: '#8da8b0',
        color: theme.palette.common.white,
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "600 14px NotoSansThai",
        borderBottom: 'none',
        color: '#003F51',
    }
}));

const StyledErrorTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#ffb3b3',
        color: theme.palette.common.black,
        fontSize: "14px",
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: '#f7f7f7',
        fontSize: "12px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));

const StyledErrorTableBodyCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 10px NotoSansThai",
        backgroundColor: '#ffcccc',
        color: theme.palette.common.white,
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "600 14px NotoSansThai",
        borderBottom: 'none',
        color: theme.palette.common.black,
    }
}));

const CreateSalesOrdersDetail = () => {
    const { orderNo } = useParams();
    const [discountData, setDiscountData] = useState(null);
    const [stepId, setStepId] = useState("");
    const [orderDate, setOrderDate] = useState("");
    const [custData, setCustData] = useState("");
    const dispatch = useDispatch();
    const [empId, setEmpId] = useState("");
    const [orderData, setOrderData] = useState("");
    const [open, setOpen] = useState(false);
    const handleClose = () => setOpen(false);
    const handleOpen = () => setOpen(true);
    const [collapseState, setCollapseState] = useState({});
    const [salesOrderData, setSalesOrderData] = useState([]);
    const [salesOrderReturn, setSalesOrderReturn] = useState([]);
    const [isVisibleShowTable, setIsVisibleShowTable] = React.useState(true);
    const [showActualRun, setShowActualRun] = React.useState(false);
    const [showIconSucc, setShowIconSucc] = React.useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getOrderDetailDiscountRateCal(orderNo);
    }, [orderNo]);

    const getOrderDetailDiscountRateCal = async (orderNo) => {
        dispatch(showLoading());
        let result = await OrderService.getOrderDetailDiscountRateNoCal(orderNo).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });

        setStepId(result.stepId);
        await OrderService.getOrderDetailDiscountRateCal(orderNo).then((res => {
            setDiscountData(res);
            setOrderDate(res.orderDate);
            setOrderData(result);
            let cust = {
                custName: res.custName,
                custSurname: res.custSurname,
                shipAddress: res.shipAddress,
                shipDistrict: res.shipDistrict,
                shipProvince: res.shipProvince,
                shipPostcode: res.shipPostcode,
                shipPhone: res.shipPhone
            }
            setCustData(cust);
        }))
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

    const { formattedDate, formattedTime } = formatDateTime(orderDate);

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
            await OrderService.deleteCalculateDiscountRate(orderNo, empId);
            dispatch(unLoading());

            dispatch(showLoading());
            await OrderService.calculateDiscountRate(orderNo, empId);
            dispatch(unLoading());

            dispatch(showLoading());
            const discountData = await OrderService.getTempOrderDetailDiscountRateCal(orderNo);
            setDiscountData(discountData);
            dispatch(unLoading());
        } catch (error) {
            console.error("Error fetching discount data", error);
        }
    };

    const handleCancel = async () => {
        dispatch(showLoading());
        await OrderService.deleteCalculateDiscountRate(orderNo, empId);
        setDiscountData(null);
        dispatch(unLoading());
    };

    const handleCreate = () => {
        dispatch(showLoading());
        getOrderWaitCreateSales();
        handleOpen();
        dispatch(unLoading());
    };

    const getOrderWaitCreateSales = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderSAPInfo(orderNo).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });

        setSalesOrderData(result);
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

                    let result = await await OrderService.updateCalculateDiscountRate(orderNo, empId).catch((error) => {
                        AlertService.showMessageError(error.message);
                        return;
                    });
                    if (result) {
                        await OrderService.deleteCalculateDiscountRate(orderNo, empId);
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

    const [filter, setFilter] = useState('');

    const handleTestRunCreateSales = async () => {

        dispatch(showLoading());

        //const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            orderNo: orderNo,
        };

        let result = await OrderService.testRunSalesOrder(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
            return;
        });
        console.clear();
        setSalesOrderReturn(result);
        result.map((rtn) => {
            if (rtn.totalError > 0) {
                setIsVisibleShowTable(false);
                setShowActualRun(false);
                setShowIconSucc(false);
            } else {
                setIsVisibleShowTable(true);
                setShowActualRun(false);
                setShowIconSucc(true);
            }
        })

        dispatch(unLoading());
    }

    const handleActualRunCreateSales = async () => {

        dispatch(showLoading());

        //const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            orderNo: orderNo,
        };

        let result = await OrderService.createSalesOrder(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
            return;
        });
        console.clear();
        setSalesOrderReturn(result);
        result.map((rtn) => {
            if (rtn.totalError > 0) {
                setIsVisibleShowTable(false);
                setShowActualRun(false);
                setShowIconSucc(false);
            } else {
                setIsVisibleShowTable(true);
                setShowActualRun(true);
                setShowIconSucc(true);
            }
        })

        dispatch(unLoading());
    }

    const handleToggleCollapse = (rowKey) => {
        setCollapseState((prevState) => ({
            ...prevState,
            [rowKey]: !prevState[rowKey]
        }));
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
                    <Link underline="hover" color="inherit" href="">
                        Manage Orders
                    </Link>
                    <Link underline="hover" color="inherit" href="/order/create-sales-order">
                        สร้างใบรายการขาย
                    </Link>
                    <Typography color="primary.main">รายละเอียดสร้างใบรายการขาย</Typography>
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
                <OrderDetail orderData={orderData} discountData={discountData} stepId={stepId} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
                >
                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{custData.custName} {custData.custSurname}</Typography>
                        <Typography fontSize={12} color="primary.main" mt={2}>{custData.shipAddress} {custData.shipDistrict}</Typography>
                        <Typography fontSize={12} color="primary.main" mt={1}>{custData.shipProvince} {custData.shipPostcode}</Typography>
                        <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(custData.shipPhone)}</Typography>
                    </Box>
                    <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง</Typography><Typography fontSize={12} color="primary.main" mt={1} fontWeight={600}>{formattedDate} {formattedTime}</Typography>
                </TableContainer>
                <OrderSummary orderData={orderData} discountData={discountData} stepId={stepId} />
                {stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE && (
                    <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                        <Button
                            variant="contained"
                            color="success"
                            fontSize={12}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            onClick={handleCreate}
                        >
                            สร้างใบรายการขาย
                        </Button>
                    </Box>
                )}
                {stepId == process.env.REACT_APP_STEP_CREATE_BILL && (
                    <>
                        <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                            <Button
                                variant="contained"
                                color="primary"
                                fontSize={12}
                                sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                                onClick={handleCancel}
                            >
                                พิมพ์ PDF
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
                        </Box>
                    </>
                )}
            </Grid>
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'left', mb: 3, gap: 4 }}>
                        <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold', fontSize: '14px' }}>
                            สถานะ Created Sales Order
                        </Typography>
                        {/* <Button variant="contained" sx={{ backgroundColor: '#003F51', color: '#fff', width: { xs: '20%', sm: '20%', md: '20%', lg: '20%' }, fontSize: '14px'}} >
                        <SmartDisplayIcon/> TEST RUN
                        </Button>
                        <Button variant="contained" sx={{ backgroundColor: '#003F51', color: '#fff', width: { xs: '20%', sm: '20%', md: '20%', lg: '20%' }, fontSize: '14px'}}>
                        <SmartDisplayIcon/> ACTUAL RUN
                        </Button> */}

                        <Button
                            sx={{
                                font: 'normal bold 14px NotoSansThai',
                                backgroundColor: '#ccdcff',
                                color: 'initial',
                                borderRadius: '20px',
                                width: { xs: '20%', sm: '20%', md: '20%', lg: '20%' }
                            }}
                            className={`button'}`}
                            onClick={() => handleTestRunCreateSales()}
                        >
                            <SmartDisplayIcon />&nbsp;TEST RUN
                        </Button>
                        {showIconSucc ?
                            <Button
                                sx={{
                                    font: 'normal bold 14px NotoSansThai',
                                    backgroundColor: '#79d2a6',
                                    color: '#000',
                                    borderRadius: '20px',
                                    width: { xs: '20%', sm: '20%', md: '20%', lg: '20%' }
                                }}
                                className={`button'}`}
                                onClick={() => handleActualRunCreateSales()}
                            >
                                <SmartDisplayIcon />&nbsp;ACTUAL RUN
                            </Button>
                            :
                            <></>
                        }
                    </Box>

                    {isVisibleShowTable ?
                        <Table aria-label="simple table" className="tbSuccess">
                            <TableHead>
                                <TableRow>
                                    <StyledTableCell align="center">#</StyledTableCell>
                                    <StyledTableCell align="center">Order No.</StyledTableCell>
                                    <StyledTableCell align="center">Sales Order</StyledTableCell>
                                    <StyledTableCell align="center">Delivery No.</StyledTableCell>
                                    <StyledTableCell align="center">Billing No.</StyledTableCell>
                                    <StyledTableCell align="center">Order Qty Req / Autual</StyledTableCell>
                                    <StyledTableCell align="center">Amount</StyledTableCell>
                                    <StyledTableCell align="center">Discount (%)</StyledTableCell>
                                    <StyledTableCell align="center">Status</StyledTableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {salesOrderReturn.map((sales, salesIndex) => {
                                    console.log(sales);
                                    return (
                                        <React.Fragment key={salesIndex}>
                                            <TableRow>
                                                <StyledTableCellDiscount sx={{ textAlign: 'center' }}>
                                                    {salesIndex + 1}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount sx={{ textAlign: 'center' }}>
                                                    {sales.orderNo}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showActualRun ? <>{sales.so}</> : <>-</>}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showActualRun ? <>{sales.do}</> : <>-</>}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showActualRun ? <>{sales.bo}</> : <>-</>}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showActualRun ? <>{sales.reqQty} / {sales.actualQty}</> : <>-</>}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showActualRun ? <>{sales.amount}</> : <>-</>}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showIconSucc ? <>{sales.discountRate}</> : <>-</>}
                                                </StyledTableCellDiscount>
                                                <StyledTableCellDiscount align="center">
                                                    {showIconSucc ? <CheckCircleOutlineIcon /> : <></>}
                                                </StyledTableCellDiscount>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })}

                            </TableBody>
                        </Table>

                        :

                        <Table aria-label="simple table" className="tbShowError">
                            <TableHead>
                                <TableRow>
                                    <StyledErrorTableCell align="center">Order No.</StyledErrorTableCell>
                                    <StyledErrorTableCell align="center">Error Message</StyledErrorTableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {salesOrderReturn.map((sales, salesIndex) => {
                                    return (
                                        <React.Fragment key={salesIndex}>
                                            <TableRow>
                                                <StyledErrorTableBodyCell sx={{ textAlign: 'center' }}> {sales.orderNo}
                                                </StyledErrorTableBodyCell>
                                                <StyledErrorTableBodyCell>
                                                    {sales.errorText.map((detail, detailIndex) => {
                                                        return (
                                                            <div>{detailIndex + 1}) {detail}</div>
                                                        );
                                                    })}
                                                </StyledErrorTableBodyCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })}

                            </TableBody>
                        </Table>
                    }
                </Box>
            </Modal>
        </Grid>
    )
}

export default CreateSalesOrdersDetail;

