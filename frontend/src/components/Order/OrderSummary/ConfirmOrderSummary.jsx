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

const ConfirmOrderSummary = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);

    const totalQty = orderData?.products?.length
        ? orderData.products.reduce((total, product) => {
            let productTotalQty = 0;
            product.productDetails.forEach((detail) => {
                detail.items
                    .filter((item) => item.actualQty > 0)
                    .forEach((item) => {
                        productTotalQty += item.actualQty;
                    });
            });

            return total + productTotalQty;
        }, 0)
        : 0;

    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(53vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>
                <Table cellSpacing="0" cellPadding="0">
                    <TableHead>
                        <TableRow sx={{ border: 0 }}>
                            <TableCell className="table-cell-head" align="left">Style</TableCell>
                            <TableCell className="table-cell-head" align="right"></TableCell>
                            <TableCell className="table-cell-head" align="right">Total Qty</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {orderData?.products && orderData.products.length > 0 ? (
                            orderData.products.map((product, productIdx) => {
                                let productTotalQty = 0;
                                let productTotalAmount = 0;

                                product.productDetails.forEach((detail) => {
                                    detail.items
                                        .filter((item) => item.actualQty > 0)
                                        .forEach((item) => {
                                            productTotalQty += item.actualQty;
                                            productTotalAmount += item.price * item.actualQty;
                                        });
                                });

                                return product.productDetails.map((details, detailsIdx) => (
                                    <TableRow
                                        key={`${productIdx}-${detailsIdx}`}
                                        className={detailsIdx === product.productDetails.length - 1 ? "table-row-last-child" : ""}
                                    >
                                        {detailsIdx === product.productDetails.length - 1 && (
                                            <>
                                                <TableCell className="table-cell-body" align="left">{product.productName}</TableCell>
                                                <TableCell className="table-cell-body" align="right"></TableCell>
                                                <TableCell className="table-cell-body" align="right">{formatNumberWithThousandsSeparator(productTotalQty)}</TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                ));

                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} align="center">
                                    <Alert severity="warning" variant="warning">Order Not Found.</Alert>
                                </TableCell>
                            </TableRow>
                        )}
                        <br></br>
                        <TableRow className="table-row" sx={{ borderTop: '3px solid #68939F' }}>
                            <TableCell className="table-cell-body" colSpan={2} sx={{ fontWeight: "700" }}>Total Qty</TableCell>
                            <TableCell className="table-cell-body" align="right" sx={{ fontWeight: "700", color: '#5200cc' }}>{formatNumberWithThousandsSeparator(totalQty)}</TableCell>
                        </TableRow>

                    </TableBody>
                </Table>
            </TableContainer>
        </Grid>
    );
};

export default ConfirmOrderSummary;