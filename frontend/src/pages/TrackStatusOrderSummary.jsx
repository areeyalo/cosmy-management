import React, { useState, useEffect } from "react";
import {
    Grid,
    Typography,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Box,
    Alert,
    Card,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import { useDispatch } from "react-redux";
import { showLoading, unLoading } from "../redux/action/loadingAction";
const StyledTableCellDiscount = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 14px NotoSansThai",
        backgroundColor: '#8da8b0',
        color: theme.palette.common.white,
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "600 14px NotoSansThai",
        borderTop: '3px solid #68939F',
        color: 'red',
        borderBottom: 'none',
    }
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontFamily: "NotoSansThai",
        fontSize: "14px",
    },
    [`&.${tableCellClasses.body}`]: {
        font: "bold 14px NotoSansThai",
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

const TrackStatusOrderSummary = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);
    const [discountData, setDiscountData] = useState(props.discountData);
    // const [stepId, setStepId] = useState(props.stepId);
    const [stepId_group, setStepId_group] = useState('');
    const dispatch = useDispatch();
    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

    useEffect(() => {
        setStepId_group(props.stepId_group);
    }, [props.stepId_group]);

    const roundVatTo00 = (price, vatRate = 1.07) => {
        const value = price * vatRate;
        return (Math.round(value)).toFixed(2);
      }


    const totalAmount = (stepId_group == '22' || stepId_group == '24' || stepId_group == '35') && orderData?.products?.length
        ? orderData.products.reduce((total, product) => {
            dispatch(showLoading());
            let productTotalAmount = 0;
            product.productDetails.forEach((detail) => {
                detail.itemRate.forEach((item) => {
                    productTotalAmount += (roundVatTo00(item.price)) * item.qty;
                });
            });
            dispatch(unLoading());
            return total + productTotalAmount;
            
        }, 0)
        : 0;

    const discountSummary = discountData
        ? discountData.discountData.map((discount) => {
            dispatch(showLoading());
            const discountRate = discount.discountRate;
            const totalDiscount = discount.products.reduce((sum, product) => {
                return sum + product.productDetails.reduce((detailSum, detail) => {
                    return detailSum + detail.itemRate.reduce((itemSum, item) => {
                        // return itemSum + (item.price * discountRate / 100) * item.qty;
                        return itemSum + ((roundVatTo00(item.price)) * discountRate / 100) * item.qty;
                    }, 0);
                }, 0);
            }, 0);
            dispatch(unLoading());
            return { discountRate, totalDiscount };
        })
        : [];

    const totalDiscountAmount = discountSummary.reduce((sum, discount) => sum + discount.totalDiscount, 0);
    const netAmount = totalAmount - totalDiscountAmount;

    return (
        <Grid item xs={12} md={12} lg={12} xl={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(55vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box", marginTop: "1rem"
            }}>

                {stepId_group == '10' && (
                    <Box>
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount</StyledTableCell>
                                <StyledTableCell >Tes'10'</StyledTableCell>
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
                                            productTotalAmount += (roundVatTo00(item.price)) * item.reqQty;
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
                                {/* Display total amount */}
                                {orderData?.products
                                    ? Math.round(
                                    orderData.products
                                        .reduce((total, product) => total + product.productDetails.reduce((subTotal, detail) =>
                                            subTotal + detail.items.reduce((itemTotal, item) => itemTotal + ((roundVatTo00(item.price)) * item.reqQty), 0)
                                            , 0)
                                            , 0)
                                              ).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
                                    : '0.00'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
                </Box>
                )}
                {stepId_group == '20' && (
                    <Box>
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount</StyledTableCell>
                                <StyledTableCell >Tes'20'</StyledTableCell>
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
                                            productTotalAmount += (roundVatTo00(item.price)) * item.reqQty;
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
                                {/* Display total amount */}
                                {orderData?.products
                                    ? Math.round(
                                    orderData.products
                                        .reduce((total, product) => total + product.productDetails.reduce((subTotal, detail) =>
                                            subTotal + detail.items.reduce((itemTotal, item) => itemTotal + ((roundVatTo00(item.price)) * item.reqQty), 0)
                                            , 0)
                                            , 0)
                                              ).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
                                    : '0.00'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
                </Box>
                )}
                {stepId_group == '22' && !discountData && (
                    <Box>
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount (฿)</StyledTableCell>
                                <StyledTableCell >Tes'22'</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orderData?.products && orderData.products.length > 0 ? (
                                orderData.products.map((product, productIdx) => {
                                    let productTotalQty = 0;
                                    let productTotalAmount = 0;

                                    product.productDetails.forEach((detail) => {
                                        detail.itemRate.forEach((item) => {
                                            productTotalQty += item.qty;
                                            productTotalAmount += (roundVatTo00(item.price)) * item.qty;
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
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Amount</StyledTableCell>
                                <StyledTableCell align="right">
                                    {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                </StyledTableCell>
                            </StyledTableRow><StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Discount</StyledTableCell>
                                <StyledTableCell align='right'> - </StyledTableCell>
                            </StyledTableRow><StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat</StyledTableCell>

                                <StyledTableCell align='right'> {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</StyledTableCell>

                                <StyledTableCell align='right'>{(totalAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow><StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Net Ant Inc.Vat</StyledTableCell>
                                <StyledTableCell align='right'> {(totalAmount + (totalAmount * 0.07)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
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
                                {/* Display total amount */}
                                {orderData?.products
                                    ? Math.round(
                                    orderData.products
                                        .reduce((total, product) => total + product.productDetails.reduce((subTotal, detail) =>
                                            subTotal + detail.items.reduce((itemTotal, item) => itemTotal + ((roundVatTo00(item.price)) * item.reqQty), 0)
                                            , 0)
                                            , 0)
                                              ).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
                                    : '0.00'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
                </Box>
                )}
                {(stepId_group == '24') && discountData && (
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount (฿)</StyledTableCell>
                                <StyledTableCell >Tes'24'</StyledTableCell>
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
                                                    <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                        <TableBody>
                                                            <StyledTableCellDiscount sx={{ width: '25%', textAlign: 'left' }}>
                                                                ส่วนลด {discount.discountRate} %
                                                            </StyledTableCellDiscount>
                                                        </TableBody>
                                                    </Table>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                        {discount.products.map((product, productIdx) => {
                                            let productTotalQty = 0;
                                            let productTotalAmount = 0;

                                            // Calculate total quantity and amount for the product
                                            product.productDetails.forEach((detail) => {
                                                detail.itemRate.forEach((item) => {
                                                    productTotalQty += item.qty;
                                                    productTotalAmount += (roundVatTo00(item.price)) * item.qty;
                                                });
                                            });

                                            // Render rows with totals only once at the end of each product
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
                                        })}
                                    </React.Fragment>
                                ))
                            ) : (
                                <Alert key="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                            )}
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Amount</StyledTableCell>
                                <StyledTableCell align="right">
                                    {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                </StyledTableCell>
                            </StyledTableRow>
                            {discountSummary.map((discount) => (
                                <StyledTableRow key={discount.discountRate}>
                                    <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                        <span style={{ color: "red" }}>Discount {discount.discountRate}%</span>
                                    </StyledTableCell>
                                    <StyledTableCell align="right">
                                        <span style={{ color: "red" }}> - {discount.totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span>
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat</StyledTableCell>

                                <StyledTableCell align='right'>{netAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</StyledTableCell>
                                <StyledTableCell align='right'>{(netAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: "green" }} >Net Ant Inc.Vat</span></StyledTableCell>
                                <StyledTableCell align='right'> <span style={{ color: "green" }} > {(netAmount + (netAmount * 0.07)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></StyledTableCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                )}
                {(stepId_group == '35') && discountData && (
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount (฿)</StyledTableCell>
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
                                                    <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                        <TableBody>
                                                            <StyledTableCellDiscount sx={{ width: '25%', textAlign: 'left' }}>
                                                                ส่วนลด {discount.discountRate} %
                                                            </StyledTableCellDiscount>
                                                        </TableBody>
                                                    </Table>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                        {discount.products.map((product, productIdx) => {
                                            let productTotalQty = 0;
                                            let productTotalAmount = 0;

                                            // Calculate total quantity and amount for the product
                                            product.productDetails.forEach((detail) => {
                                                detail.itemRate.forEach((item) => {
                                                    productTotalQty += item.qty;
                                                    productTotalAmount += (roundVatTo00(item.price)) * item.qty;
                                                });
                                            });

                                            // Render rows with totals only once at the end of each product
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
                                        })}
                                    </React.Fragment>
                                ))
                            ) : (
                                <Alert key="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                            )}
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Amount</StyledTableCell>
                                <StyledTableCell align="right">
                                    {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                </StyledTableCell>
                            </StyledTableRow>
                            {discountSummary.map((discount) => (
                                <StyledTableRow key={discount.discountRate}>
                                    <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                        <span style={{ color: "red" }}>Discount {discount.discountRate}%</span>
                                    </StyledTableCell>
                                    <StyledTableCell align="right">
                                        <span style={{ color: "red" }}> - {discount.totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span>
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat</StyledTableCell>

                                <StyledTableCell align='right'>{netAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</StyledTableCell>
                                <StyledTableCell align='right'>{(netAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: "green" }} >Net Ant Inc.Vat</span></StyledTableCell>
                                <StyledTableCell align='right'> <span style={{ color: "green" }} > {(netAmount + (netAmount * 0.07)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></StyledTableCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                )}


                {(stepId_group == '50') && discountData && (
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount (฿)</StyledTableCell>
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
                                                    <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                        <TableBody>
                                                            <StyledTableCellDiscount sx={{ width: '25%', textAlign: 'left' }}>
                                                                ส่วนลด {discount.discountRate} %
                                                            </StyledTableCellDiscount>
                                                        </TableBody>
                                                    </Table>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                        {discount.products.map((product, productIdx) => {
                                            let productTotalQty = 0;
                                            let productTotalAmount = 0;

                                            // Calculate total quantity and amount for the product
                                            product.productDetails.forEach((detail) => {
                                                detail.itemRate.forEach((item) => {
                                                    productTotalQty += item.qty;
                                                    productTotalAmount += (roundVatTo00(item.price)) * item.qty;
                                                });
                                            });

                                            // Render rows with totals only once at the end of each product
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
                                        })}
                                    </React.Fragment>
                                ))
                            ) : (
                                <Alert key="warning" variant="warning" className="text-center">Order Not Found.</Alert>
                            )}
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Amount</StyledTableCell>
                                <StyledTableCell align="right">
                                    {totalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                </StyledTableCell>
                            </StyledTableRow>
                            {discountSummary.map((discount) => (
                                <StyledTableRow key={discount.discountRate}>
                                    <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>
                                        <span style={{ color: "red" }}>Discount {discount.discountRate}%</span>
                                    </StyledTableCell>
                                    <StyledTableCell align="right">
                                        <span style={{ color: "red" }}> - {discount.totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span>
                                    </StyledTableCell>
                                </StyledTableRow>
                            ))}
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Net Amt Exc. Vat</StyledTableCell>

                                <StyledTableCell align='right'>{netAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}>Vat (7%)</StyledTableCell>
                                <StyledTableCell align='right'>{(netAmount * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                            </StyledTableRow>
                            <StyledTableRow sx={{ borderTop: '3px solid #68939F' }}>
                                <StyledTableCell colSpan={2} sx={{ fontWeight: "600" }}><span style={{ color: "green" }} >Net Ant Inc.Vat</span></StyledTableCell>
                                <StyledTableCell align='right'> <span style={{ color: "green" }} > {(netAmount + (netAmount * 0.07)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></StyledTableCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                )}


                {stepId_group == '99' && (
                    <Box>
                    <Table cellSpacing="0" cellPadding="0">
                        <TableHead>
                            <TableRow sx={{ border: 0 }}>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="left">Product ID</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "500" }} align="right">Qty</StyledTableCell>
                                <StyledTableCell sx={{ fontWeight: "600" }} align="right">Amount</StyledTableCell>
                                <StyledTableCell >Tes'99'</StyledTableCell>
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
                                            productTotalAmount += (roundVatTo00(item.price)) * item.reqQty;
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
                                {/* Display total amount */}
                                {orderData?.products
                                    ? Math.round(
                                    orderData.products
                                        .reduce((total, product) => total + product.productDetails.reduce((subTotal, detail) =>
                                            subTotal + detail.items.reduce((itemTotal, item) => itemTotal + ((roundVatTo00(item.price)) * item.reqQty), 0)
                                            , 0)
                                            , 0)
                                              ).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')
                                    : '0.00'}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
                </Box>
                )}

            </TableContainer>


        </Grid>

    );
};

export default TrackStatusOrderSummary;

