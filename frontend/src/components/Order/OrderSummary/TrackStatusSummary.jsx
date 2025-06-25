import React, { useState, useEffect } from "react";
import {
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Alert,
    Box,
    Card,
    TableCell
} from "@mui/material";

import '../../Order/TableStyles.css';
import { useDispatch } from "react-redux";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";

const OrderDetail = ({ orderData }) => {
    return (
        <Grid p={2} item xs={12} md={12} lg={12} xl={12}>
            <TableContainer>
                <Table cellSpacing="0" cellPadding="0">
                    <TableHead>
                        <TableRow sx={{ border: 0 }}>
                            <TableCell className="table-cell-head" align="left">Style</TableCell>
                            <TableCell className="table-cell-head" align="right">Qty</TableCell>
                            <TableCell className="table-cell-head" align="right">Amount (฿)</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {orderData?.products && orderData.products.length > 0 ? (
                            orderData.products.map((product, productIdx) => {
                                let productTotalQty = 0;
                                let productTotalAmount = 0;

                                product.productDetails.forEach((detail) => {
                                    detail.items.forEach((item) => {
                                        productTotalQty += item.reqQty;
                                        productTotalAmount += item.price * item.reqQty;
                                    });
                                });

                                return product.productDetails.map((details, detailsIdx) => (
                                    <TableRow className="table-row" key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none' }}>
                                        {detailsIdx === product.productDetails.length - 1 && (
                                            <>
                                                <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                                <TableCell className="table-cell-body" align="right">{productTotalQty}</TableCell>
                                                <TableCell className="table-cell-body" align="right">
                                                    {Math.round(productTotalAmount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                </TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                ));
                            })
                        ) : (
                            <Alert key="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                        )}
                    </TableBody>
                </Table>
                <Grid p={1} container sx={{ borderTop: '2px solid #68939F', borderBottom: '2px solid #68939F', mt: 2 }}>
                    <Grid item lg={6}>
                        <Box sx={{ justifyContent: 'flex-start' }}>
                            <Typography sx={{ color: '#003F51', font: 'bold 16px NotoSansThai' }} align='left'>
                                Total Qty
                            </Typography>
                            <Typography sx={{ color: '#003F51', font: 'bold 16px NotoSansThai', mt: 1 }} align='left'>
                                Total Amount
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item lg={6}>
                        <Box sx={{ justifyContent: 'flex-end' }}>
                            <Typography sx={{ color: '#003F51', font: 'bold 16px NotoSansThai' }} align='right'>
                                {orderData?.products
                                    ? orderData.products
                                        .reduce((totalQty, product) => totalQty + product.productDetails.reduce((subTotalQty, detail) =>
                                            subTotalQty + detail.items.reduce((itemQtyTotal, item) => itemQtyTotal + item.reqQty, 0)
                                            , 0)
                                            , 0)
                                    : '0'}
                            </Typography>
                            <Typography sx={{ color: '#003F51', font: 'bold 16px NotoSansThai', mt: 1 }} align='right'>
                                {orderData?.products
                                    ? Math.round(
                                        orderData.products
                                            .reduce((total, product) => total + product.productDetails.reduce((subTotal, detail) =>
                                                subTotal + detail.items.reduce((itemTotal, item) => itemTotal + (item.price * item.reqQty), 0)
                                                , 0)
                                                , 0)
                                    ).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
                                    : '0.00'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </TableContainer>
        </Grid>
    );
}

const OrderDetailStepConfirmOrder = ({ orderData }) => {
    const totalAmount = orderData?.products?.length
        ? orderData.products.reduce((total, product) => {
            let productTotalAmount = 0;
            product.productDetails.filter((detail) => detail.checkStock === 1).forEach((detail) => {
                detail.itemRate.forEach((item) => {
                    productTotalAmount += item.price * item.qty;
                });
            });
            return total + productTotalAmount;
        }, 0)
        : 0;

    const roundVatTo00 = (price, vatRate = 1.07) => {
        const value = price * vatRate;
        return (Math.round(value)).toFixed(2);
    }

    return (
        <Table cellSpacing="0" cellPadding="0">
            <TableHead>
                <TableRow sx={{ border: 0 }}>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "500" }} align="left">Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "500" }} align="right">Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "600" }} align="right">Amount (฿)</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {orderData?.products && orderData.products.length > 0 ? (
                    orderData.products.map((product, productIdx) => {
                        let productTotalQty = 0;
                        let productTotalAmount = 0;

                        const filteredDetails = product.productDetails.filter((detail) => detail.checkStock === 1);

                        filteredDetails.forEach((detail) => {
                            detail.itemRate.forEach((item) => {
                                productTotalQty += item.qty;
                                productTotalAmount += item.price * item.qty;
                            });
                        });

                        return filteredDetails.map((details, detailsIdx) => (
                            <TableRow className="table-row" key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none' }}>
                                {detailsIdx === filteredDetails.length - 1 && (
                                    <>
                                        <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                        <TableCell className="table-cell-body" align="right">{productTotalQty}</TableCell>
                                        <TableCell className="table-cell-body" align="right">
                                            {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                        </TableCell>
                                    </>
                                )}
                            </TableRow>
                        ));
                    })
                ) : (
                    <Alert severity="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                )}
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Amount (฿)</TableCell>
                    <TableCell className="table-cell-body" align="right">
                        {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                    </TableCell>
                </TableRow>
                <TableRow className="table-row" >
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat (฿)</TableCell>
                    <TableCell className="table-cell-body" align='right'> {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" >
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                    <TableCell className="table-cell-body" align='right'>{(totalAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow><TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Inc.Vat (฿)</TableCell>
                    <TableCell className="table-cell-body" align='right'> {roundVatTo00(totalAmount).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
            </TableBody>
        </Table>
    );
}

const OrderDetailStepCalculateDiscountRate = ({ discountData }) => {
    const totalAmount = discountData?.discountData
        ? discountData.discountData.reduce((discountTotal, discount) => {
            const productTotalAmount = discount.products.reduce((total, product) => {
                let productAmount = 0;
                product.productDetails.forEach((detail) => {
                    detail.itemRate.forEach((item) => {
                        productAmount += item.priceExcVat * item.qty;
                    });
                });
                return total + productAmount;
            }, 0);
            return discountTotal + productTotalAmount;
        }, 0)
        : 0;

    const discountSummary = discountData
        ? discountData.discountData.map((discount) => {
            const discountRate = discount.discountRate;
            const totalDiscount = discount.products.reduce((sum, product) => {
                return sum + product.productDetails.reduce((detailSum, detail) => {
                    return detailSum + detail.itemRate.reduce((itemSum, item) => {
                        return itemSum + (item.priceExcVat * discountRate / 100) * item.qty;
                    }, 0);
                }, 0);
            }, 0);

            return { discountRate, totalDiscount };
        })
        : [];

    const totalDiscountAmount = discountSummary.reduce((sum, discount) => sum + discount.totalDiscount, 0);
    const netAmount = totalAmount - totalDiscountAmount;

    const roundVatTo00 = (priceExcVat, vatRate = 1.07) => {
        const value = priceExcVat * vatRate;
        return (Math.round(value)).toFixed(2);
    }

    return (
        <Table cellSpacing="0" cellPadding="0">
            <TableHead>
                <TableRow sx={{ border: 0 }}>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "500" }} align="left">Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "500" }} align="right">Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "600" }} align="right">Amount (฿)</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {discountData?.discountData?.length > 0 ? (
                    discountData.discountData.map((discount, discountIndex) => (
                        <React.Fragment key={discountIndex}>
                            <TableRow>
                                <TableCell
                                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                    colSpan={6}
                                >
                                    <Box sx={{ margin: -2 }}>
                                        <Table aria-label="simple table" sx={{ mt: 2, mb: 1 }}>
                                            <TableBody>
                                                <Box sx={{ padding: 1 }}>
                                                    <Typography sx={{ color: 'red', font: '600 16px NotoSansThai', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</Typography>
                                                </Box>
                                            </TableBody>
                                        </Table>
                                    </Box>
                                </TableCell>
                            </TableRow>
                            {discount.products.map((product, productIdx) => {
                                let productTotalQty = 0;
                                let productTotalAmount = 0;

                                product.productDetails.forEach((detail) => {
                                    detail.itemRate.forEach((item) => {
                                        productTotalQty += item.qty;
                                        productTotalAmount += item.priceExcVat * item.qty;
                                    });
                                });

                                return product.productDetails.map((details, detailsIdx) => (
                                    <TableRow className="table-row" key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none' }}>
                                        {detailsIdx === product.productDetails.length - 1 && (
                                            <>
                                                <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                                <TableCell className="table-cell-body" align="right">{productTotalQty}</TableCell>
                                                <TableCell className="table-cell-body" align="right">
                                                    {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                </TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                ));
                            })}
                        </React.Fragment>
                    ))
                ) : (
                    <Alert severity="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                )}
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Amount</TableCell>
                    <TableCell className="table-cell-body" align="right">
                        {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                    </TableCell>
                </TableRow>
                {discountSummary.map((discount) => (
                    <TableRow className="table-row" key={discount.discountRate}>
                        <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>
                            <span style={{ color: "red" }}>Discount {discount.discountRate}%</span>
                        </TableCell>
                        <TableCell className="table-cell-body" align="right">
                            <span style={{ color: "red" }}> - {discount.totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span>
                        </TableCell>
                    </TableRow>
                ))}
                <TableRow className="table-row">
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat</TableCell>

                    <TableCell className="table-cell-body" align='right'>{netAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                    <TableCell className="table-cell-body" align='right'>{(netAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: "green" }} >Net Amt Inc.Vat</span></TableCell>
                    <TableCell className="table-cell-body" align='right'> <span style={{ color: "green" }}> {roundVatTo00(netAmount).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                </TableRow>
            </TableBody>
        </Table>
    );
};

const OrderDetailStepCreateSalesOrder = ({ discountData }) => {
    const totalAmount = discountData?.length > 0
        ? discountData.reduce((accDiscount, discount) => {
            const discountTotal = discount.products?.reduce((accProduct, product) => {
                const productTotal = product.productDetails?.reduce((accDetail, detail) => {
                    const detailTotal = detail.itemSales?.reduce((accItem, item) => {
                        return accItem + (item.netValue || 0);
                    }, 0);
                    return accDetail + detailTotal;
                }, 0);
                return accProduct + productTotal;
            }, 0);
            return accDiscount + discountTotal;
        }, 0)
        : 0;

    const totalVat = discountData?.length > 0
        ? discountData.reduce((accDiscount, discount) => {
            const discountTotal = discount.products?.reduce((accProduct, product) => {
                const productTotal = product.productDetails?.reduce((accDetail, detail) => {
                    const detailTotal = detail.itemSales?.reduce((accItem, item) => {
                        return accItem + (item.taxAmount || 0);
                    }, 0);
                    return accDetail + detailTotal;
                }, 0);
                return accProduct + productTotal;
            }, 0);
            return accDiscount + discountTotal;
        }, 0)
        : 0;

    return (
        <Table cellSpacing="0" cellPadding="0">
            <TableHead>
                <TableRow sx={{ border: 0 }}>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "500" }} align="left">Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "500" }} align="right">Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ fontWeight: "600" }} align="right">Amount (฿)</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {discountData?.length > 0 ? (
                    discountData.map((discount, discountIndex) => (
                        <React.Fragment key={discountIndex}>
                            <TableRow>
                                <TableCell
                                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                    colSpan={6}
                                >
                                    <Box sx={{ margin: -2 }}>
                                        <Table aria-label="simple table" sx={{ mt: 2, mb: 1 }}>
                                            <TableBody>
                                                <Box sx={{ padding: 1 }}>
                                                    <Typography sx={{ color: 'red', font: '600 14px NotoSansThai', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</Typography>
                                                </Box>
                                            </TableBody>
                                        </Table>
                                    </Box>
                                </TableCell>
                            </TableRow>
                            {discount.products.map((product, productIdx) => {
                                let productTotalQty = 0;
                                let productTotalAmount = 0;


                                product.productDetails.forEach((detail) => {
                                    detail.itemSales.forEach((item) => {
                                        productTotalQty += item.reqQty;
                                        productTotalAmount += item.netValue;

                                    });
                                });

                                return product.productDetails.map((details, detailsIdx) => (
                                    <TableRow className="table-row" key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none' }}>
                                        {detailsIdx === product.productDetails.length - 1 && (
                                            <>
                                                <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                                <TableCell className="table-cell-body" align="right">{productTotalQty}</TableCell>
                                                <TableCell className="table-cell-body" align="right">
                                                    {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                </TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                ));
                            })}
                        </React.Fragment>
                    ))
                ) : (
                    <Alert severity="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                )}
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat</TableCell>
                    <TableCell className="table-cell-body" align="right">
                        {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                    </TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                    <TableCell className="table-cell-body" align='right'>{totalVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: "green" }} >Net Amt Inc.Vat</span></TableCell>
                    <TableCell className="table-cell-body" align='right'> <span style={{ color: "green" }}> {(totalAmount + totalVat).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                </TableRow>
            </TableBody>
        </Table>
    );
};

const OrderDetailSortByStep = ({ orderData, discountData, stepId }) => {

    const dispatch = useDispatch();

    const needsOrderData = [
        process.env.REACT_APP_STEP_PENDING,
        process.env.REACT_APP_STEP_RECEIVED,
        process.env.REACT_APP_STEP_CANCEL,
        process.env.REACT_APP_STEP_CONFIRM_ORDER,
    ].includes(stepId);

    const needsDiscountData = [
        process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE,
        process.env.REACT_APP_STEP_CREATE_SALES_ORDER,
        process.env.REACT_APP_STEP_CREATE_BILL,
        process.env.REACT_APP_STEP_APPROVE_ORDER
    ].includes(stepId);

    const isDataReady = () => {
        if (needsOrderData && !orderData) return false;
        if (needsDiscountData && !discountData) return false;
        return true;
    };

    useEffect(() => {
        if (!isDataReady()) {
            dispatch(showLoading());
        } else {
            dispatch(unLoading());
        }
    }, [orderData, discountData, stepId]);

    if (
        stepId === process.env.REACT_APP_STEP_PENDING ||
        stepId === process.env.REACT_APP_STEP_RECEIVED ||
        stepId === process.env.REACT_APP_STEP_CANCEL
    ) {
        return <OrderDetail orderData={orderData} />;
    } else if (stepId === process.env.REACT_APP_STEP_CONFIRM_ORDER) {
        return <OrderDetailStepConfirmOrder orderData={orderData} />;
    } else if (stepId === process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE) {
        return <OrderDetailStepCalculateDiscountRate discountData={discountData} />;
    } else if (
        stepId === process.env.REACT_APP_STEP_CREATE_SALES_ORDER ||
        stepId === process.env.REACT_APP_STEP_CREATE_BILL ||
        stepId === process.env.REACT_APP_STEP_APPROVE_ORDER
    ) {
        return <OrderDetailStepCreateSalesOrder discountData={discountData} />;
    }
    return <div>ไม่พบขั้นตอนที่กำหนด</div>;
};

const TrackStatusSummary = (props) => {
    const dispatch = useDispatch();
    const [orderData, setOrderData] = useState(null);
    const [discountData, setDiscountData] = useState(null);
    const [stepId, setStepId] = useState(null);

    useEffect(() => {
        const hasStepId = props.stepId !== undefined && props.stepId !== null;

        if (hasStepId) {
            dispatch(showLoading());

            setOrderData(props.orderData || null);
            setDiscountData(props.discountData || null);
            setStepId(props.stepId);
            dispatch(unLoading());
        }
    }, [props.orderData, props.discountData, props.stepId]);

    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(53vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>
                <OrderDetailSortByStep orderData={orderData} discountData={discountData} stepId={stepId} />
            </TableContainer>
        </Grid>
    );
};


export default TrackStatusSummary;
