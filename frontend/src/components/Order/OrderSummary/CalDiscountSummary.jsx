import React, { useState, useEffect } from "react";
import {
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Box,
    Alert,
    Card,
    Typography,
    TableCell
} from "@mui/material";
import '../../Order/TableStyles.css';

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

const NoCalDiscount = ({ orderData }) => {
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

    const roundVat = (priceExcVat, vatRate = 1.07) => {
        const value = priceExcVat * vatRate;
        const rounded = Math.ceil(value); 
        return rounded.toFixed(2);
    };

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
                <br></br>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" sx={{ fontWeight: "600" }}>Amt Exc. Vat (฿)</TableCell>
                    <TableCell className="table-cell-body" align="right" sx={{ fontWeight: "700", color: '#5200cc' }}>{formatNumberWithThousandsSeparator(totalQty)}</TableCell>
                    <TableCell className="table-cell-body" align='right'> {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" >
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                    <TableCell className="table-cell-body" align='right'>{(totalAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: 'green' }}>Net Amt Inc.Vat (฿)</span></TableCell>
                    <TableCell className="table-cell-body" align='right'><span style={{ color: 'green' }}>{(totalAmount * 1.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                </TableRow>
            </TableBody>
        </Table>
    );
};

const TestRunCalDiscount = ({ discountData, displaySummaryData }) => {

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
        ? discountData.discountData.reduce((qtyTotal, discount) => {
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
            const totalDiscount = discount.discPrice;

            return { discountRate, totalDiscount };
        })
        : [];

    const totalDiscountAmount = displaySummary.reduce((sum, discount) => sum + discount.totalDiscount, 0);
    const netAmount = totalAmount - totalDiscountAmount;

    const roundVat = (priceExcVat, vatRate = 1.07) => {
        const value = priceExcVat * vatRate;
        return Math.ceil(value);  
    };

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
                                                    <Typography sx={{ color: 'red', font: '600 14px NotoSansThai', textAlign: 'left' }}>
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
                <br></br>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" sx={{ fontWeight: "600" }}>Amt Exc.Vat (฿)</TableCell>
                    <TableCell className="table-cell-body" align="right" sx={{ color: '#5200cc' }}>{formatNumberWithThousandsSeparator(totalQty)}</TableCell>
                    <TableCell className="table-cell-body" align="right">
                        {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                    </TableCell>
                </TableRow>
                {displaySummaryData.map((discount) => (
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
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc.Vat (฿)</TableCell>

                    <TableCell className="table-cell-body" align='right'>{netAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                    <TableCell className="table-cell-body" align='right'>{(netAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                </TableRow>
                <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                    <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: "green" }} >Net Amt Inc.Vat (฿)</span></TableCell>
                    <TableCell className="table-cell-body" align='right'> <span style={{ color: "green" }}>{(netAmount * 1.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                </TableRow>
            </TableBody>
        </Table>
    );
};

const OrderCalDisplaySummary = ({ orderData, discountData, displaySummaryData }) => {
    if (orderData && !discountData) {
        return <NoCalDiscount orderData={orderData} />;
    }
    else if (discountData && displaySummaryData) {
        return <TestRunCalDiscount discountData={discountData} displaySummaryData={displaySummaryData} />;
    }
};

const CalDisplaySummary = (props) => {

    const [orderData, setOrderData] = useState(props.orderData);
    const [discountData, setDiscountData] = useState(props.discountData);
    const [displaySummaryData, setDisplaySummaryData] = useState(props.displaySummaryData);

    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);
    useEffect(() => {
        setDisplaySummaryData(props.displaySummaryData);
    }, [props.displaySummary]);

    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(53vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>
                <OrderCalDisplaySummary orderData={orderData} discountData={discountData} displaySummaryData={displaySummaryData} />
            </TableContainer>
        </Grid>
    );
};

export default CalDisplaySummary;