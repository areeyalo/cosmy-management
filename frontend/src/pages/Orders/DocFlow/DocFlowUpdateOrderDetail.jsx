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
    TableCell
} from "@mui/material";
import SalesOrderDetail from "../../../components/Order/OrderDetail/SalesOrderDetail";
import SalesOrderSummary from "../../../components/Order/OrderSummary/SalesOrderSummary";
import OrderService from "../../../services/OrderService";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import { useParams } from "react-router-dom";
import SmartDisplayIcon from '@mui/icons-material/SmartDisplay';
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

const DocFlowUpdateOrderDetail = () => {
    const { orderNo } = useParams();
    const [discountData, setDiscountData] = useState(null);
    const [discountSummary, setDiscountSummary] = useState(null);
    const [stepId, setStepId] = useState("");
    const [orderDate, setOrderDate] = useState("");
    const dispatch = useDispatch();
    const [empId, setEmpId] = useState("");
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const [salesOrderData, setSalesOrderData] = useState([]);
    const [salesOrderReturn, setSalesOrderReturn] = useState([]);
    const [isVisibleShowTable, setIsVisibleShowTable] = React.useState(true);
    const [showIconSucc, setShowIconSucc] = React.useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getSalesOrderDetailDiscountRateCal(orderNo);
    }, [orderNo]);

    const getSalesOrderDetailDiscountRateCal = async (orderNo) => {
        dispatch(showLoading());
        await OrderService.getSalesOrderDetailDiscountRateCal(orderNo).then((res => {
            if (res) {
                setDiscountData(res);
                setOrderDate(res.orderDate);
                setDiscountSummary(res.discountSummary);
                setStepId(res.stepId);
            } else {
                setDiscountData(null);
                setOrderDate(null);
                setDiscountSummary(null);
                setStepId(null);
            }

        })).catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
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

    const setClose = () => {
        setOpen(false);
        window.location.reload();
    };

    const getOrderWaitCreateSales = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderSAPInfo(orderNo).catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        if (result) {
            setSalesOrderData(result);
        } else {
            setSalesOrderData([]);
        }
        dispatch(unLoading());
    };

    const handleActualRunGetDocFlow = async () => {

        dispatch(showLoading());

        //const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            orderNo: orderNo,
        };

        let result = await OrderService.getDocFlow(datas, empId).catch((error) => {
            dispatch(unLoading());
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        setSalesOrderReturn(result);
        result.map((rtn) => {
            if (rtn.totalError > 0) {
                setIsVisibleShowTable(false);
                setShowIconSucc(false);
            } else {
                setIsVisibleShowTable(true);
                setShowIconSucc(true);
            }
        })

        dispatch(unLoading());
    }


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
                    <Link underline="hover" color="inherit" href="/order/docflow">
                        ตรวจสอบการสร้างบิล
                    </Link>
                    <Typography color="primary.main">รายละเอียดรายการสร้างบิล</Typography>
                </Breadcrumbs>
                <Box p={2} >
                    <Typography color="primary.main" fontSize={18} fontWeight={600}>
                        ตรวจสอบรายการ ออเดอร์ : {orderNo}
                    </Typography>
                </Box>
            </Grid>
            <Grid item lg={2} >
            </Grid>
            <Grid item lg={7} md={12} sm={12} xs={12} mb={2}>
                <SalesOrderDetail discountData={discountData} />
            </Grid>
            <Grid item lg={3} md={12} sm={12} xs={12}>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ border: "1rem solid transparent", boxSizing: "border-box", minHeight: "25vh" }}
                >
                    <Box sx={{ borderBottom: '2px solid #68939F' }}>
                        <Typography fontSize={14} color="primary.main" fontWeight={600} mt={3}>{discountData?.custName} {discountData?.custSurname}</Typography>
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

                <SalesOrderSummary discountData={discountData} discountSummary={discountSummary} />

                {(stepId == process.env.REACT_APP_STEP_CREATE_SALES_ORDER || stepId == process.env.REACT_APP_STEP_CREATE_DELIVERY) && (
                    <Box sx={{ justifyContent: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }} mt={2}>
                        <Button
                            variant="contained"
                            color="info"
                            fontSize={12}
                            sx={{ width: { xs: '100%', sm: '100%', md: '100%', lg: '100%' }, borderRadius: "5px" }}
                            onClick={handleCreate}
                        >
                            ซ่อม Delivery & Billing
                        </Button>
                    </Box>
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
                            สถานะซ่อม Delivery & Billing
                        </Typography>
                        <Button
                            sx={{
                                font: 'normal bold 14px NotoSansThai',
                                backgroundColor: '#80e5ff',
                                color: '#000',
                                borderRadius: '20px',
                                width: { xs: '20%', sm: '20%', md: '20%', lg: '20%' }
                            }}
                            className={`button'}`}
                            onClick={() => handleActualRunGetDocFlow()}
                        >
                            <SmartDisplayIcon />&nbsp;Update Data
                        </Button>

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
                                    <TableCell className="table-cell-head" align="center">Order Qty Req / Autual</TableCell>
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
                                                <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>
                                                    {salesIndex + 1}
                                                </TableCell>
                                                <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>
                                                    {sales.orderNo}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <>{sales.so}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <>{sales.do}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <>{sales.bo}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <>{sales.reqQty} / {sales.actualQty}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <>{sales.amount}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <>{sales.discountRate}</> : <>-</>}
                                                </TableCell>
                                                <TableCell className="table-cell-body" align="center">
                                                    {showIconSucc ? <CheckCircleOutlineIcon /> : <></>}
                                                </TableCell>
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
                                    <TableCell className="table-cell-head-error" align="center">Order No.</TableCell>
                                    <TableCell className="table-cell-head-error" align="center">Sales No.</TableCell>
                                    <TableCell className="table-cell-head-error" align="center">Error Message</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {salesOrderReturn.map((sales, salesIndex) => {
                                    return (
                                        <React.Fragment key={salesIndex}>
                                            <TableRow>
                                                <TableCell className="table-cell-body-error" sx={{ textAlign: 'center' }}> {sales.refId}
                                                </TableCell>
                                                <TableCell className="table-cell-body-error" sx={{ textAlign: 'center' }}> {sales.so}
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
                    }
                </Box>
            </Modal>
        </Grid>
    )
}

export default DocFlowUpdateOrderDetail;

