import React, { useState, useEffect } from "react";
import {
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Tooltip,
    Alert,
    Card,
    Typography,
    Box
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

const SalesOrderSummarry = (props) => {

    const [discountData, setDiscountData] = useState(props.discountData);
    const [displaySummaryData, setDisplaySummaryData] = useState(props.displaySummaryData);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

    useEffect(() => {
        setDisplaySummaryData(props.displaySummaryData);
    }, [props.displaySummaryData]);

    const totalAmount = discountData?.discountData
        ? discountData.discountData.reduce((discountTotal, discount) => {
            const productTotalAmount = discount.products.reduce((total, product) => {
                let productAmount = 0;
                product.productDetails.forEach((detail) => {
                    detail.itemRate.forEach((item) => {
                        //productAmount += item.priceSapExcVat * item.qty;
                        productAmount += item.totalSap;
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

    const discountSummary = displaySummaryData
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
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(53vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>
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
                                                                ส่วนลด {discount.discountRate} %
                                                            </Typography>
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
                                                <TableRow key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none', paddingTop: '3px', marginTop: 20 }}>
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

                        {discountSummary.map((discount) => (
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
                            <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</TableCell>
                            <TableCell className="table-cell-body" align='right'>{totalTax.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                        </TableRow>

                        <TableRow className="table-row">
                            <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600" }}>
                                <Tooltip title="Net Amt Exc : Net Amount Exclude Vat7%.">Net Amt Exc. Vat</Tooltip>
                            </TableCell>
                            <TableCell className="table-cell-body" align='right'>{totalNetExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                        </TableRow>

                        <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F', paddingTop: '5px !important' }}>
                            <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "600", paddingTop: '5px !important' }}>
                                <Tooltip title="Net Amt Inc : Net Amount Include Vat7%."><span style={{ color: "green" }} >Net Amt Inc.Vat</span></Tooltip></TableCell>
                            <TableCell className="table-cell-body" align='right'> <span style={{ color: "green" }} > {totalNetIncVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                        </TableRow>

                    </TableBody>
                </Table>
            </TableContainer>
        </Grid>
    );
};

export default SalesOrderSummarry;

