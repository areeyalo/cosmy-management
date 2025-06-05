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

const SalesOrderSummary = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);
    const [discountData, setDiscountData] = useState(props.discountData);

    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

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
    console.log(totalAmount)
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
            </TableContainer>
        </Grid>
    );
};

export default SalesOrderSummary;