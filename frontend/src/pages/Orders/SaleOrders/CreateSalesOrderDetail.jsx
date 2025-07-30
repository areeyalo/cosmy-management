import React, { useEffect, useState } from "react";
import {
    Grid,
    Button,
    Typography,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    Card,
    Box,
    Modal,
    Table,
    TableHead,
    TableRow,
    TableBody,
    TableCell
} from "@mui/material";
import SalesOrderDetail from "../../../components/Order/OrderDetail/SalesOrderDetail";
import SalesOrderSummary from "../../../components/Order/OrderSummary/SalesOrderSummary";
import OrderService from "../../../services/OrderService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import { useNavigate } from 'react-router-dom';
import { useParams } from "react-router-dom";
import SmartDisplayIcon from '@mui/icons-material/SmartDisplay';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CalDiscount from "../../../components/Order/OrderDetail/CalDiscount";
import CalDiscountSummary from "../../../components/Order/OrderSummary/CalDiscountSummary";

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

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

const CreateSalesOrdersDetail = () => {
    const { orderNo, stepId } = useParams();
    const [discountData, setDiscountData] = useState(null);
    const [displaySummaryData, setDisplaySummaryData] = useState(null);
    const [orderDate, setOrderDate] = useState("");
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [empId, setEmpId] = useState("");
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const [salesOrderData, setSalesOrderData] = useState([]);
    const [salesOrderReturn, setSalesOrderReturn] = useState([]);
    const [isVisibleShowTable, setIsVisibleShowTable] = React.useState(true);
    const [showActualRunData, setShowActualRunData] = React.useState(false);
    const [showTestRunBtn, setShowTestRunBtn] = React.useState(true);
    const [showActualBtn, setShowActualBtn] = React.useState(false);
    const [showIconSucc, setShowIconSucc] = React.useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        checkStep(stepId);
    }, [stepId]);

    const checkStep = async (stepId) => {
        dispatch(showLoading());
        if (stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE) {
            let result = await OrderService.getOrderDetailDiscountRateCal(orderNo).catch((error) => {
                if (error) {
                    AlertService.showMessageError(error.message);
                    return;
                }
            });

            setDiscountData(result);
            setDisplaySummaryData(result.displaySummaryData)
            setOrderDate(result.orderDate);
        }
        else if (stepId == process.env.REACT_APP_STEP_CREATE_SALES_ORDER || stepId == process.env.REACT_APP_STEP_CREATE_BILL || stepId == process.env.REACT_APP_STEP_APPROVE_ORDER) {
            let result = await OrderService.getSalesOrderDetailDiscountRateCal(orderNo).catch((error) => {
                if (error) {
                    AlertService.showMessageError(error.message);
                    return;
                }
            });
            setDiscountData(result);
            setDisplaySummaryData(result.displaySummaryData);
            setOrderDate(result.orderDate);
        }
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

    const setClose = () => {
        setOpen(false);
        if (showActualRunData) {
            window.location.href = `/order/create-sales-order`;
        } else {
            window.location.reload();
        }
    };

    const handleTestRunCreateSales = async () => {

        dispatch(showLoading());

        let datas = {
            orderNo: orderNo,
        };

        let result = await OrderService.testRunSalesOrder(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
            return;
        });
        setSalesOrderReturn(result);
        result.map((rtn) => {
            if (rtn.totalError > 0) {
                setIsVisibleShowTable(false);
                setShowActualRunData(false);
                setShowTestRunBtn(true);
                setShowActualBtn(false);
                setShowIconSucc(false);
            } else {
                setIsVisibleShowTable(true);
                setShowActualRunData(false);
                setShowTestRunBtn(true);
                setShowActualBtn(true);
                setShowIconSucc(true);
            }
        })

        dispatch(unLoading());
    }

    const handleActualRunCreateSales = async () => {

        dispatch(showLoading());

        let datas = {
            orderNo: orderNo,
        };

        let result = await OrderService.createSalesOrder(datas, empId).catch((error) => {
            dispatch(unLoading());
            AlertService.showMessageError(error.message);
            return;
        });
        setSalesOrderReturn(result);
        result.map((rtn) => {
            if (rtn.totalError > 0) {
                setIsVisibleShowTable(false);
                setShowActualRunData(false);
                setShowTestRunBtn(true);
                setShowActualBtn(false);
                setShowIconSucc(false);
            } else {
                setIsVisibleShowTable(true);
                setShowActualRunData(true);
                setShowTestRunBtn(false);
                setShowActualBtn(false);
                setShowIconSucc(true);
            }
        })

        dispatch(unLoading());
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
                        ตรวจสอบรายการ ออเดอร์ : {orderNo}
                    </Typography>
                </Box>
            </Grid>
            <Grid item lg={1} >
            </Grid>
            <Grid item lg={8} md={12} sm={12} xs={12} mb={2}>
                {stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE && (
                    <>
                        <CalDiscount discountData={discountData} />
                    </>
                )}
                {(stepId == process.env.REACT_APP_STEP_CREATE_SALES_ORDER || stepId == process.env.REACT_APP_STEP_CREATE_BILL) && (
                    <>
                        <SalesOrderDetail discountData={discountData} />
                    </>
                )}
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
                >
                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{discountData?.custName} {discountData?.custSurname}</Typography>
                        <Typography fontSize={12} color="primary.main" mt={2}>{discountData?.shipAddress} {discountData?.shipDistrict}</Typography>
                        <Typography fontSize={12} color="primary.main" mt={1}>{discountData?.shipProvince} {discountData?.shipPostcode}</Typography>
                        <Typography fontSize={12} color="primary.main" fontWeight={600} mt={2} mb={1}>{formatPhoneNumber(discountData?.shipPhone)}</Typography>
                    </Box>
                    <Typography fontSize={12} color="primary.main" mt={2} fontWeight={600}>วันที่สร้าง {formattedDate} {formattedTime}</Typography>
                </TableContainer>
                {stepId == process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE && (
                    <>
                        <CalDiscountSummary discountData={discountData} displaySummaryData={displaySummaryData} />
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
                    </>
                )}
                {(stepId == process.env.REACT_APP_STEP_CREATE_SALES_ORDER || stepId == process.env.REACT_APP_STEP_CREATE_BILL) && (
                    <>
                        <SalesOrderSummary discountData={discountData} displaySummaryData={displaySummaryData} stepId={stepId} />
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
                onClose={setClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'left', mb: 3, gap: 4 }}>
                        <Typography id="modal-modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold', fontSize: '14px' }}>
                            สถานะ Created Sales Order
                        </Typography>
                        {showTestRunBtn ?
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
                            :
                            <></>
                        }
                        {showActualBtn ?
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
                                    <TableCell className="table-cell-head" align="center">#</TableCell>
                                    <TableCell className="table-cell-head" align="center">Order No.</TableCell>
                                    <TableCell className="table-cell-head" align="center">Sales Order</TableCell>
                                    <TableCell className="table-cell-head" align="center">Delivery No.</TableCell>
                                    <TableCell className="table-cell-head" align="center">Billing No.</TableCell>
                                    <TableCell className="table-cell-head" align="center">Order Qty Req / Actual</TableCell>
                                    <TableCell className="table-cell-head" align="center">Amount</TableCell>
                                    <TableCell className="table-cell-head" align="center">Discount (%)</TableCell>
                                    <TableCell className="table-cell-head" align="center">Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {salesOrderReturn.map((sales, salesIndex) => {
                                    return (
                                        <React.Fragment key={salesIndex}>
                                            <TableRow>
                                                <TableCell className="table-cell-body-sales-success" sx={{ textAlign: 'center' }}>
                                                    {salesIndex + 1}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" sx={{ textAlign: 'center' }}>
                                                    {sales.orderNo}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showActualRunData ? <>{sales.so}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showActualRunData ? <>{sales.do}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showActualRunData ? <>{sales.bo}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showActualRunData ? <>{formatNumberWithThousandsSeparator(sales.reqQty)} / {formatNumberWithThousandsSeparator(sales.actualQty)}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showActualRunData ? <>{sales.amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showIconSucc ? <>{sales.discountRate}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body-sales-success" align="center">
                                                    {showIconSucc ? <CheckCircleOutlineIcon /> : <></>}
                                                </TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })}

                            </TableBody>
                        </Table>

                        :
                        <Grid item lg={12}>
                            <TableContainer component={Card} sx={{
                                border: "1rem solid transparent", 
                                maxHeight: 'calc(60vh)', 
                                overflowY: 'auto', 
                                position: "relative",
                                boxSizing: "border-box"
                            }}>
                                <Table aria-label="simple table" className="tbShowError">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell className="table-cell-head-error" align="center">Order No.</TableCell>
                                            <TableCell className="table-cell-head-error" align="center">Error Message</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {salesOrderReturn.map((sales, salesIndex) => {
                                            return (
                                                <React.Fragment key={salesIndex}>
                                                    <TableRow>
                                                        <TableCell className="table-cell-body-error" sx={{ textAlign: 'center' }}> {sales.orderNo}
                                                        </TableCell>
                                                        <TableCell className="table-cell-body-error">
                                                            {sales.errorText.map((detail, detailIndex) => {
                                                                return (
                                                                    <div>{detailIndex + 1} {detail}</div>
                                                                );
                                                            })}
                                                        </TableCell>
                                                    </TableRow>
                                                </React.Fragment>
                                            );
                                        })}

                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grid>
                    }
                </Box>
            </Modal>
        </Grid>
    )
}

export default CreateSalesOrdersDetail;

