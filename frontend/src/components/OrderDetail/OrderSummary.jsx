import React, { useState, useEffect } from "react";
import {
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Box,
    Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
const OrderSummary = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);

    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    const StyledTableCell = styled(TableCell)(({ theme }) => ({
        [`&.${tableCellClasses.head}`]: {
            backgroundColor: '#68939F',
            color: theme.palette.common.white,
            fontFamily: "NotoSansThai",
            fontSize: "14px",
        },
        [`&.${tableCellClasses.body}`]: {
            font: "bold 16px NotoSansThai",
            color: '#003F51'
        },
    }));

    const StyledTableRow = styled(TableRow)(({ theme }) => ({
        '&:nth-of-type(odd)': {
        },
        '& td, & th': {
            borderBottom: 'none',
        },
        '&:last-child td, &:last-child th': {
            borderBottom: 'none',
        },
    }));

    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <Table cellSpacing="0" cellPadding="0">
                <TableHead>
                    <TableRow sx={{ border: 0 }}>
                        <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                        <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                        <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount</StyledTableCell>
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
                                <StyledTableRow key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none' }}>
                                    {detailsIdx === product.productDetails.length - 1 && (
                                        <>
                                            <StyledTableCell align="left">{product.productName}</StyledTableCell>
                                            <StyledTableCell align="right">{productTotalQty}</StyledTableCell>
                                            <StyledTableCell align="right">
                                                {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                            </StyledTableCell>
                                        </>
                                    )}
                                </StyledTableRow>
                            ));
                        })
                    ) : (
                        <Alert key="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                    )}
                </TableBody>
            </Table>
    </Grid>
    
    );
};

export default OrderSummary;

