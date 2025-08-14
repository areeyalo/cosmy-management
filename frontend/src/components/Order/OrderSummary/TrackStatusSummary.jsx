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
    TableCell,
    Tooltip
} from "@mui/material";

import '../../Order/TableStyles.css';
import { useDispatch } from "react-redux";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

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
                                                <TableCell className="table-cell-body" align="right">{formatNumberWithThousandsSeparator(productTotalQty)}</TableCell>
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
                                    ? formatNumberWithThousandsSeparator(
                                        orderData.products
                                            .reduce((totalQty, product) => totalQty + product.productDetails.reduce((subTotalQty, detail) =>
                                                subTotalQty + detail.items.reduce((itemQtyTotal, item) => itemQtyTotal + item.reqQty, 0)
                                                , 0)
                                                , 0)
                                    )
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
                    productTotalAmount += item.priceExcVat * item.qty;
                });
            });
            return total + productTotalAmount;
        }, 0)
        : 0;

    const totalQty = orderData?.products?.length
        ? orderData.products.reduce((total, product) => {
            let productTotalQty = 0;
            product.productDetails.filter((detail) => detail.checkStock === 1).forEach((detail) => {
                detail.itemRate.forEach((item) => {
                    productTotalQty += item.qty;
                });
            });
            return total + productTotalQty;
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
                                productTotalAmount += item.priceExcVat * item.qty;
                            });
                        });

                        return filteredDetails.map((details, detailsIdx) => (
                            <TableRow className="table-row" key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none' }}>
                                {detailsIdx === filteredDetails.length - 1 && (
                                    <>
                                        <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                        <TableCell className="table-cell-body" align="right">{formatNumberWithThousandsSeparator(productTotalQty)}</TableCell>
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
                    <TableCell className="table-cell-body" sx={{ fontWeight: "600" }}>Amount (฿)</TableCell>
                    <TableCell className="table-cell-body" align="right" sx={{ color: '#5200cc' }}>{formatNumberWithThousandsSeparator(totalQty)}</TableCell>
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

const OrderDetailStepCalculateDiscountRate = ({ discountData, displaySummaryData }) => {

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

    const totalQty = discountData?.discountData
        ? discountData.discountData.reduce((discountTotal, discount) => {
            const productTotalQty = discount.products.reduce((total, product) => {
                let productQty = 0;
                product.productDetails.forEach((detail) => {
                    detail.itemRate.forEach((item) => {
                        productQty += item.qty;
                    });
                });
                return total + productQty;
            }, 0);
            return discountTotal + productTotalQty;
        }, 0)
        : 0;

    const displaySummary = displaySummaryData
        ? displaySummaryData.map((discount) => {
            const discountRate = discount.discountRate;
            const totalDiscount = discount.discPrice;

            return { discountRate, totalDiscount };
        })
        : [];

    const totalDiscountAmount = displaySummary.reduce((sum, discount) => sum + discount.totalDiscount, 0);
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
                                                    <Typography sx={{ color: 'red', font: '600 15px NotoSansThai', textAlign: 'left' }}>
                                                        <span style={{ color: 'navy' }}> PO : {discount.refId}, </span>
                                                        ส่วนลด {discount.discountRate} %
                                                    </Typography>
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
                                                <TableCell className="table-cell-body" align="right">{formatNumberWithThousandsSeparator(productTotalQty)}</TableCell>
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
                    <TableCell className="table-cell-body" sx={{ fontWeight: "600" }}>Amount </TableCell>
                    <TableCell className="table-cell-body" align="right" sx={{ color: '#5200cc' }}>{formatNumberWithThousandsSeparator(totalQty)}</TableCell>
                    <TableCell className="table-cell-body" align="right">
                        {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                    </TableCell>
                </TableRow>
                {displaySummary.map((discount) => (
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

const OrderDetailStepCreateSalesOrder = ({ discountData, displaySummaryData }) => {

    const totalAmount = discountData
        ? discountData.reduce((discountTotal, discount) => {
            const productTotalAmount = discount.products.reduce((total, product) => {
                let productAmount = 0;
                product.productDetails.forEach((detail) => {
                    detail.itemRate.forEach((item) => {
                        productAmount += item.priceSapExcVat * item.qty;
                    });
                });
                return total + productAmount;
            }, 0);
            return discountTotal + productTotalAmount;
        }, 0)
        : 0;

    const totalQty = discountData
        ? discountData.reduce((qtyTotal, discount) => {
            const productTotalQty = discount.products.reduce((total, product) => {
                let itemQty = 0;
                product.productDetails.forEach((detail) => {
                    detail.itemRate.forEach((item) => {
                        itemQty += item.qty;
                    });
                });
                return total + itemQty;
            }, 0);
            return qtyTotal + productTotalQty;
        }, 0)
        : 0;

    const displaySummary = displaySummaryData
        ? displaySummaryData.map((discount) => {
            const discountRate = discount.discountRate;
            const totalDiscount = discount.discTotal;

            return { discountRate, totalDiscount };
        })
        : [];

    const totalTax = displaySummaryData
        ? displaySummaryData.reduce((taxTotal, obj) => {
            return taxTotal + obj.vatTotal;
        }, 0)
        : 0;

    const totalNetExcVat = displaySummaryData
        ? displaySummaryData.reduce((totalNetExcVatTotal, obj) => {
            return totalNetExcVatTotal + obj.netAmtExcTotal;
        }, 0)
        : 0;

    const totalNetIncVat = totalNetExcVat + totalTax;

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

                            <TableRow sx={{ paddingTop: 5 }}>
                                <TableCell
                                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                    colSpan={6}
                                >
                                    <Box sx={{ margin: -2 }}>
                                        <Table aria-label="simple table" sx={{ mt: 2, mb: 1 }}>
                                            <TableBody>
                                                <Box sx={{ padding: 1 }}>
                                                    <Typography sx={{ color: 'red', font: '600 14px NotoSansThai', textAlign: 'left' }}>
                                                        <span style={{ color: 'navy' }}> SO : {discount.salesNo}, </span>
                                                        ส่วนลด {discount.discountRate} %</Typography>
                                                </Box>
                                            </TableBody>
                                        </Table>
                                    </Box>
                                </TableCell>

                            </TableRow>
                            {
                                discount.products.map((product, productIdx) => {
                                    let productTotalQty = 0;
                                    let productTotalAmount = 0;

                                    product.productDetails.forEach((detail) => {
                                        detail.itemRate.forEach((item) => {
                                            productTotalQty += item.qty;
                                            productTotalAmount += item.priceSapExcVat * item.qty;
                                        });
                                    });

                                    return product.productDetails.map((details, detailsIdx) => (
                                        <TableRow key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none', paddingTop: 10, marginTop: 20 }}>
                                            {detailsIdx === product.productDetails.length - 1 && (
                                                <>
                                                    <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                                    <TableCell className="table-cell-body" align="right">{formatNumberWithThousandsSeparator(productTotalQty)}</TableCell>
                                                    <TableCell className="table-cell-body" align="right">
                                                        {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                    </TableCell>
                                                </>
                                            )}
                                        </TableRow>
                                    ));
                                })
                            }
                        </React.Fragment>
                    ))
                ) : (
                    <Alert severity="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                )}
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" sx={{ fontWeight: "600" }}>
                        <Tooltip title="Amount : Gross Price Before Discount.">Amount</Tooltip>
                    </TableCell>
                    <TableCell className="table-cell-body" align="right" sx={{ color: '#5200cc' }}>{formatNumberWithThousandsSeparator(totalQty)}</TableCell>
                    <TableCell className="table-cell-body" align="right">
                        {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                    </TableCell>
                </TableRow>
                {displaySummary.map((discount) => (
                    <TableRow className="table-row" key={discount.discountRate}>
                        <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>
                            <Tooltip title="Discount : Discount Of Rate."><span style={{ color: "red" }}>Discount {discount.discountRate}%</span></Tooltip>
                        </TableCell>
                        <TableCell className="table-cell-body" align="right">
                            <span style={{ color: "red" }}>{discount.totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span>
                        </TableCell>
                    </TableRow>
                ))}
                <TableRow className="table-row">
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>
                        <Tooltip title="Net Amt Exc : Net Amount Exclude Vat7%.">Net Amt Exc. Vat</Tooltip>
                    </TableCell>
                    <TableCell className="table-cell-body" align='right'>{totalNetExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row">
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                    <TableCell className="table-cell-body" align='right'>{totalTax.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F', paddingTop: '5px !important' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600", paddingTop: '5px !important' }}>
                        <Tooltip title="Net Amt Inc : Net Amount Include Vat7%."><span style={{ color: "green" }} >Net Amt Inc.Vat</span></Tooltip></TableCell>
                    <TableCell className="table-cell-body" align='right'> <span style={{ color: "green" }} > {totalNetIncVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                </TableRow>
            </TableBody>
        </Table>
    );
};

const OrderDetailSortByStep = ({ orderData, discountData, stepId, displaySummaryData }) => {

    const dispatch = useDispatch();

    const needsOrderData = [
        process.env.REACT_APP_STEP_PENDING,
        process.env.REACT_APP_STEP_RECEIVED,
        process.env.REACT_APP_STEP_CANCEL,
        process.env.REACT_APP_STEP_CONFIRM_ORDER,
        process.env.REACT_APP_STEP_STOCK_SHORTAGE,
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
    } else if (stepId === process.env.REACT_APP_STEP_CONFIRM_ORDER || stepId === process.env.REACT_APP_STEP_STOCK_SHORTAGE) {
        return <OrderDetailStepConfirmOrder orderData={orderData} />;
    } else if (stepId === process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE) {
        return <OrderDetailStepCalculateDiscountRate discountData={discountData} displaySummaryData={displaySummaryData} />;
    } else if (
        stepId === process.env.REACT_APP_STEP_CREATE_SALES_ORDER ||
        stepId === process.env.REACT_APP_STEP_CREATE_BILL ||
        stepId === process.env.REACT_APP_STEP_APPROVE_ORDER
    ) {
        return <OrderDetailStepCreateSalesOrder discountData={discountData} displaySummaryData={displaySummaryData} />;
    }
    return <div>ไม่พบขั้นตอนที่กำหนด</div>;
};

const TrackStatusSummary = (props) => {

    const dispatch = useDispatch();
    const [orderData, setOrderData] = useState(null);
    const [discountData, setDiscountData] = useState(null);
    const [displaySummaryData, setDisplaySummaryData] = useState(null);

    const [stepId, setStepId] = useState(null);

    useEffect(() => {
        const hasStepId = props.stepId !== undefined && props.stepId !== null;

        if (hasStepId) {
            dispatch(showLoading());

            setOrderData(props.orderData || null);
            setDiscountData(props.discountData || null);
            setDisplaySummaryData(props.displaySummaryData || null);
            setStepId(props.stepId);
            dispatch(unLoading());
        }
    }, [props.orderData, props.discountData, props.displaySummaryData, props.stepId]);

    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(53vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>
                <OrderDetailSortByStep orderData={orderData} discountData={discountData} stepId={stepId} displaySummaryData={displaySummaryData} />
            </TableContainer>
        </Grid>
    );
};


export default TrackStatusSummary;
