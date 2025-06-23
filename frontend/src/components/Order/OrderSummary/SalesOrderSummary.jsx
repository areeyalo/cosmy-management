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
    Typography
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";

const StyledTableCellDiscount = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontSize: "14px",
        fontWeight: "600",
        backgroundColor: '#8da8b0',
        color: theme.palette.common.white,
        borderBottom: 'none',
        padding: "10px"
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: "14px",
        fontWeight: "600",
        borderTop: '3px solid #68939F',
        color: 'red',
        borderBottom: 'none',
        padding: "5px"
    }
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "14px",
        fontWeight: "600",
        padding: "10px"
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: "14px",
        fontWeight: "600",
        color: '#003F51',
        padding: "5px"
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

const SalesOrderSummarry = (props) => {

    const [orderData, setOrderData] = useState(props.orderData);
    const [discountData, setDiscountData] = useState(props.discountData);
    const [discountDataSummary, setDiscountDataSummary] = useState(props.discountSummary);
    const [stepId, setStepId] = useState(props.stepId);

    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

    useEffect(() => {
        setDiscountDataSummary(props.discountSummary);
    }, [props.discountSummary]);

    useEffect(() => {
        setStepId(props.stepId);
    }, [props.stepId]);

    let productTotalAmount = 0;
    const totalAmount = (stepId == '30' || stepId == '32' || stepId == '35' || stepId == '50') && orderData?.products?.length
        ? orderData.products.reduce((total, product) => {

            product.productDetails.filter((detail) => detail.checkStock === 1).forEach((detail) => {
                detail.itemRate.filter((item) => item.checkStock == '1').forEach((item) => {
                    productTotalAmount += item.totalSap;

                });
            });
            return productTotalAmount;
        }, 0)
        : 0;

    const discountSummary = discountDataSummary
        ? discountDataSummary.map((discount) => {
            const discountRate = discount.discountRate;
            const totalDiscount = discount.discPrice;

            return { discountRate, totalDiscount };
        })
        : [];

    const totalDiscountAmount = discountSummary.reduce((sum, discount) => sum + discount.totalDiscount, 0);
    const netAmount = totalAmount - totalDiscountAmount;
    const totalTax = (totalAmount - totalDiscountAmount) * 0.07;
    const netAmountIn = netAmount + totalTax;


    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(53vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>
                {(stepId == '30' || stepId == '32' || stepId == '35' || stepId == '50') && discountData && (
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Style</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount (฿)</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {discountData?.discountData?.length > 0 ? (
                                discountData.discountData.map((discount, discountIndex) => (
                                    <React.Fragment key={discountIndex}>

                                        <StyledTableRow sx={{ paddingTop: 5 }}>
                                            <StyledTableCellDiscount colSpan={3} sx={{ fontWeight: "500" }}>
                                                <span style={{ color: 'navy' }}> SO : {discount.salesNo}, </span>
                                                ส่วนลด {discount.discountRate} %
                                            </StyledTableCellDiscount>
                                        </StyledTableRow>
                                        <StyledTableRow></StyledTableRow>
                                        {
                                            discount.products.map((product, productIdx) => {
                                                let productTotalQty = 0;
                                                let productTotalAmount = 0;

                                                product.productDetails.forEach((detail) => {
                                                    detail.itemRate.forEach((item) => {
                                                        productTotalQty += item.qty;
                                                        productTotalAmount += item.priceSap;
                                                    });
                                                });

                                                return product.productDetails.map((details, detailsIdx) => (
                                                    <StyledTableRow key={`${productIdx}-${detailsIdx}`} sx={{ borderBottom: 'none', paddingTop: 10, marginTop: 20 }}>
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
                                        }
                                    </React.Fragment>
                                ))
                            ) : (
                                <Alert severity="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                            )}
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                    <Tooltip title="Amount : Gross Price Before Discount.">Amount</Tooltip>
                                </StyledTableCell>
                                <StyledTableCell align="right">
                                    {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                </StyledTableCell>
                            </StyledTableRow>
                            {discountSummary.map((discount) => (
                                <StyledTableRow key={discount.discountRate}>
                                    <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                        <Tooltip title="Discount : Discount Of Rate."><span style={{ color: "red" }}>Discount {discount.discountRate}%</span></Tooltip>
                                    </StyledTableCell>
                                    <StyledTableCell align="right">
                                        <span style={{ color: "red" }}> - {discount.totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span>
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                    <Tooltip title="Net Amt Exc : Net Amount Exclude Vat7%.">Net Amt Exc. Vat</Tooltip>
                                </StyledTableCell>

                                <StyledTableCell align='right'>{netAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</StyledTableCell>
                                <StyledTableCell align='right'>{(totalTax).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                    <Tooltip title="Net Amt Inc : Net Amount Include Vat7%."><span style={{ color: "green" }} >Net Ant Inc.Vat</span></Tooltip></StyledTableCell>
                                <StyledTableCell align='right'> <span style={{ color: "green" }} > {(netAmountIn).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></StyledTableCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                )}
            </TableContainer>
        </Grid>
    );
};

export default SalesOrderSummarry;

