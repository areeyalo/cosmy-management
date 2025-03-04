import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
    Grid,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    CardMedia,
    Collapse,
    IconButton,
    Box,
    Card,
    Tooltip
} from "@mui/material";

import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import { showLoading, unLoading } from "../redux/action/loadingAction";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 10px NotoSansThai",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        borderBottom: 'none',
        paddingLeft: '16px',
        paddingRight: '16px',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "600 10px NotoSansThai",
        borderBottom: 'none',
        padding: "6px 16px"
    }
}));

const StyledTableCell2 = styled(TableCell)(() => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 10px NotoSansThai",
        borderBottom: 'none',
        padding: "6px 16px"
    },
    [`&.${tableCellClasses.body}`]: {
        borderBottom: '3px solid #68939F',
    },
}));

const StyledTableCellDiscount = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 10px NotoSansThai",
        backgroundColor: '#8da8b0',
        color: theme.palette.common.white,
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "600 14px NotoSansThai",
        borderBottom: 'none',
        color: '#003F51',
    }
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

const StyledTableCellLot = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 10px NotoSansThai",
        backgroundColor: '#8da8b0',
        color: theme.palette.common.white,
        borderBottom: 'none',
        padding: '10px',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "bold 10px NotoSansThai",
        backgroundColor: '#EEEEEE',
        padding: '10px',
    }
}));
const TrackStatusOrderDetail = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);
    const [discountData, setDiscountData] = useState(props.discountData);
    //const [stepId, setStepId] = useState(props.stepId);
    const [stepId_group, setStepId_group] = useState('');
    const [collapseState, setCollapseState] = useState({});
    const [role, setRole] = useState("");
    console.log("props: ", props);

    console.log(orderData)
    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

    // useEffect(() => {
    //     setStepId(props.stepId);
    // }, [props.stepId]);

    useEffect(() => {
        setStepId_group(props.stepId_group);
    }, [props.stepId_group]);

    useEffect(() => {
        setRole(localStorage.getItem("role"));
    }, []);


    const handleToggleCollapse = (rowKey) => {
        setCollapseState((prevState) => ({
            ...prevState,
            [rowKey]: !prevState[rowKey]
        }));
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

    return (
        <Grid item lg={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(110vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box"
            }}>
                {/* อันนี้ใช้ items */}
                {/* {(stepId_group == '10'||stepId_group == '20' || stepId_group == '22') && ( */}
                {(stepId_group >= '10' && stepId_group <= '22') && (
                    // <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
                    //             <TableHead>
                    //                 <TableRow>
                    //                     <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>#</StyledTableCell>
                    //                     <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Product ID</StyledTableCell>
                    //                     <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Color</StyledTableCell>
                    //                     <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Size</StyledTableCell>
                    //                     <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Price(฿)</StyledTableCell>
                    //                     <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Quantity</StyledTableCell>
                    //                 </TableRow>
                    //             </TableHead>
                    //             <TableBody>
                    //                 {orderData && orderData.products && orderData.products.map((product, productsIndex) => {

                    //                     let productTotalQty = 0;
                    //                     let productTotalAmount = 0;

                    //                     product.productDetails.forEach((detail) => {
                    //                         detail.items.forEach((item) => {
                    //                             productTotalQty += item.reqQty;
                    //                             productTotalAmount += item.price * item.reqQty;
                    //                         });
                    //                     });

                    //                     return (
                    //                         <React.Fragment key={`${productsIndex}`}>
                    //                             {product.productDetails.map((detail, detailIndex) => (
                    //                                 <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                    //                                     {detail.items.map((item, itemIndex) => (
                    //                                         <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`} sx={{ borderBottom: 'none' }}>
                    //                                             {itemIndex === 0 && (
                    //                                                 <StyledTableCell rowSpan={detail.items.length} sx={{ width: '15%', textAlign: 'center' }}>
                    //                                                     <CardMedia
                    //                                                         sx={{ width: 100, height: 100, margin: 'auto' }}
                    //                                                         component="img"
                    //                                                         image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
                    //                                                     />
                    //                                                 </StyledTableCell>
                    //                                             )}
                    //                                             {itemIndex === 0 && (
                    //                                                 <>
                    //                                                     <StyledTableCell rowSpan={detail.items.length} sx={{ width: '15%', textAlign: 'center' }}>
                    //                                                         {product.productName}
                    //                                                     </StyledTableCell>
                    //                                                     <StyledTableCell rowSpan={detail.items.length} sx={{ width: '10%', textAlign: 'center' }}>
                    //                                                         {detail.color}
                    //                                                     </StyledTableCell>
                    //                                                 </>
                    //                                             )}
                    //                                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</StyledTableCell>
                    //                                             <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>{item.price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                    //                                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>{item.reqQty}</StyledTableCell>
                    //                                         </TableRow>
                    //                                     ))}
                    //                                     <StyledTableCell2 colSpan={10} />
                    //                                     {detailIndex === product.productDetails.length - 1 && (
                    //                                         <>
                    //                                             <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                    //                                                 <StyledTableCell colSpan={4} />
                    //                                                 <StyledTableCell>
                    //                                                     <Typography align='right' sx={{ color: '#254151', font: 'bold 14px NotoSansThai' }}>QTY</Typography>
                    //                                                 </StyledTableCell>
                    //                                                 <StyledTableCell align='center'>{productTotalQty}</StyledTableCell>
                    //                                             </StyledTableRow>
                    //                                             <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
                    //                                                 <StyledTableCell colSpan={4} />
                    //                                                 <StyledTableCell>
                    //                                                     <Typography align='right' sx={{ color: '#254151', font: 'bold 14px NotoSansThai' }}>Amount</Typography>
                    //                                                 </StyledTableCell>
                    //                                                 <StyledTableCell align='center'>฿ {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                    //                                             </StyledTableRow>
                    //                                         </>
                    //                                     )}
                    //                                 </React.Fragment>
                    //                             ))}
                    //                         </React.Fragment>
                    //                     );
                    //                 })
                    //                 }
                    //             </TableBody>
                    //         </Table>

                    <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
                        <TableHead>
                            <TableRow>
                                <StyledTableCell sx={{ width: '5%', textAlign: 'center' }}>#</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Product ID</StyledTableCell>
                                <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Color</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Size</StyledTableCell>
                                <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>Price(฿)</StyledTableCell>
                                <StyledTableCell sx={{ width: '20%', textAlign: 'right' }}>Req Qty / Stock Qty</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Qty Req Over</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Storage G</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>

                            {orderData && orderData.products && orderData.products.map((product, productsIndex) => {

                                let productTotalReqQty = 0;
                                let productTotalStockQty = 0;
                                let productTotalAmount = 0;
                                let productTotalReqOver = 0;

                                product.productDetails.forEach((detail) => {
                                    detail.items.forEach((item) => {
                                        productTotalReqQty += item.reqQty;
                                        productTotalStockQty += item.stockQtyBgk5;
                                        productTotalAmount += item.price * item.reqQty;
                                        productTotalReqOver += item.overReqQty;
                                    });
                                });

                                return (
                                    <React.Fragment key={`${productsIndex}`}>
                                        {product.productDetails.map((detail, detailIndex) => {
                                            const totalStockItemsLength = detail.items.reduce((sum, item) => sum + item.stockItem.length, 0);
                                            const itemCount = detail.items.length;
                                            return (
                                                <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                                    {detail.items.map((item, itemIndex) => (
                                                        <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                                            {item.stockItem.map((stock, stockIndex) => (
                                                                <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}-${stockIndex}`}>
                                                                    <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}-${stockIndex}`}>
                                                                        {itemIndex === 0 && (
                                                                            <StyledTableCell rowSpan={itemCount + totalStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                <CardMedia
                                                                                    sx={{ width: 70, height: 70, margin: 'auto' }}
                                                                                    component="img"
                                                                                    image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
                                                                                />
                                                                            </StyledTableCell>
                                                                        )}
                                                                        {itemIndex === 0 && (
                                                                            <>
                                                                                <StyledTableCell rowSpan={itemCount + totalStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                    {product.productName}
                                                                                </StyledTableCell>
                                                                                <StyledTableCell rowSpan={itemCount + totalStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                    {detail.color}
                                                                                </StyledTableCell>
                                                                            </>
                                                                        )}

                                                                        <StyledTableCell sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})
                                                                            <IconButton
                                                                                aria-label="expand row"
                                                                                size="small"
                                                                                onClick={() => handleToggleCollapse(`${productsIndex}-${detailIndex}-${itemIndex}`)}
                                                                            >
                                                                                {collapseState[`${productsIndex}-${detailIndex}-${itemIndex}`] ? (
                                                                                    <KeyboardArrowDownIcon color="secondary" />
                                                                                ) : (
                                                                                    <ChevronRightIcon color="secondary" />
                                                                                )}
                                                                            </IconButton>
                                                                        </StyledTableCell>
                                                                        <StyledTableCell sx={{ textAlign: 'right' }}>{item.price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                        <StyledTableCell sx={{ textAlign: 'right' }}> <span style={{ color: item.reqQty > item.stockQtyBgk5 ? 'red' : 'green' }}>
                                                                            {item.reqQty}
                                                                        </span> / {""}
                                                                            {item.stockQtyBgk5}
                                                                        </StyledTableCell>
                                                                        <StyledTableCell sx={{ textAlign: 'right', color: item.overReqQty > 0 ? 'red' : 'inherit' }}>{item.overReqQty}</StyledTableCell>
                                                                        <StyledTableCell sx={{ textAlign: 'right', color: '#E6B100' }}>{item.stockQtyG}</StyledTableCell>
                                                                    </TableRow>
                                                                    <TableRow>
                                                                        <TableCell
                                                                            style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                                                            colSpan={6}
                                                                        >
                                                                            <Collapse in={collapseState[`${productsIndex}-${detailIndex}-${itemIndex}`]} timeout="auto" unmountOnExit>
                                                                                <Box sx={{ margin: -2, mb: 1 }}>
                                                                                    <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                                                        <TableHead>
                                                                                            <TableRow sx={{ height: '15px' }}>
                                                                                                <StyledTableCellLot sx={{ width: '10%', textAlign: 'right' }}>Lot</StyledTableCellLot>
                                                                                                <StyledTableCellLot sx={{ width: '25%', textAlign: 'center' }}></StyledTableCellLot>
                                                                                                <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}>Stock</StyledTableCellLot>
                                                                                                <StyledTableCellLot sx={{ width: '20%', textAlign: 'right' }}></StyledTableCellLot>
                                                                                                <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}></StyledTableCellLot>
                                                                                            </TableRow>
                                                                                        </TableHead>
                                                                                        <TableBody sx={{ height: '15px' }}>
                                                                                            <StyledTableCellLot sx={{ textAlign: 'right' }}>{stock.lot}</StyledTableCellLot>
                                                                                            <StyledTableCellLot></StyledTableCellLot>
                                                                                            <StyledTableCellLot sx={{ textAlign: 'right', color: '#cb6040' }}>{stock.stockQtyBgk5}</StyledTableCellLot>
                                                                                            <StyledTableCellLot></StyledTableCellLot>
                                                                                            <StyledTableCellLot></StyledTableCellLot>
                                                                                        </TableBody>
                                                                                    </Table>
                                                                                </Box>
                                                                            </Collapse>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                </React.Fragment>
                                                            ))}
                                                        </React.Fragment>
                                                    ))}
                                                    <StyledTableCell2 colSpan={8} />
                                                    {detailIndex === product.productDetails.length - 1 && (
                                                        <>
                                                            <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <StyledTableCell colSpan={5} />
                                                                <StyledTableCell>
                                                                    <Typography sx={{ color: '#254151', font: 'bold 12px NotoSansThai' }}>Qty Req / Qty Active</Typography>
                                                                </StyledTableCell>
                                                                <StyledTableCell colSpan={1} />
                                                                <StyledTableCell sx={{ textAlign: 'right' }}> <span style={{ color: productTotalReqQty > productTotalStockQty ? 'red' : 'green' }}>
                                                                    {productTotalReqQty}
                                                                </span> / {""}
                                                                    {productTotalStockQty}
                                                                </StyledTableCell>
                                                            </StyledTableRow>
                                                            <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
                                                                <StyledTableCell colSpan={5} />
                                                                <StyledTableCell>
                                                                    <Typography sx={{ color: '#254151', font: 'bold 12px NotoSansThai' }}>Qty Req over</Typography>
                                                                </StyledTableCell>
                                                                <StyledTableCell colSpan={1} />
                                                                <StyledTableCell align='right'>{productTotalReqOver}</StyledTableCell>
                                                            </StyledTableRow>
                                                            <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <StyledTableCell colSpan={5} />
                                                                <StyledTableCell>
                                                                    <Typography sx={{ color: '#254151', font: 'bold 12px NotoSansThai' }}>Qty Amount</Typography>
                                                                </StyledTableCell>
                                                                <StyledTableCell colSpan={1} />
                                                                <StyledTableCell align='right'>{productTotalReqQty}</StyledTableCell>
                                                            </StyledTableRow>
                                                            <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <StyledTableCell colSpan={5} />
                                                                <StyledTableCell>
                                                                    <Typography sx={{ color: '#254151', font: 'bold 12px NotoSansThai' }}>Amount (฿)</Typography>
                                                                </StyledTableCell>
                                                                <StyledTableCell colSpan={1} />
                                                                <StyledTableCell align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                            </StyledTableRow>
                                                        </>
                                                    )}
                                                </React.Fragment>
                                            )
                                        }
                                        )}
                                    </React.Fragment>
                                );
                            })
                            }
                        </TableBody>
                    </Table>
                )}

                {/* อันนี้ใช้ itemRate */}
                {/* {(stepId_group == '24'|| stepId_group == '30' || stepId_group == '50') && discountData && ( */}
                {(stepId_group >= '24' && stepId_group <= '50') && discountData && (
                    <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
                        <TableHead>
                            <TableRow>
                                <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>#</StyledTableCell>
                                <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Product ID</StyledTableCell>
                                <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Color</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Size</StyledTableCell>
                                <StyledTableCell sx={{ width: '5%', textAlign: 'right' }}>Qty</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Price / Unit</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Disc / Unit</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Net Price / Unit</StyledTableCell>
                                <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Net Amt.(฿)</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {discountData.discountData.map((discount, discountIndex) => {
                                return (
                                    <React.Fragment key={discountIndex}>
                                        <TableRow>
                                            <TableCell
                                                style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                                colSpan={6}
                                            >
                                                <Box sx={{ margin: -2, mb: 1 }}>
                                                    <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                        <TableBody>
                                                            <StyledTableCellDiscount sx={{ width: '25%', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</StyledTableCellDiscount>

                                                        </TableBody>
                                                    </Table>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                        {discount.products.map((product, productIndex) => {
                                            let productTotalReqQty = 0;
                                            let productTotalAmount = 0;
                                            let totalDiscount = 0;

                                            product.productDetails.forEach((detail) => {
                                                detail.itemRate.forEach((item) => {
                                                    productTotalReqQty += item.qty;
                                                    productTotalAmount += item.price * item.qty;

                                                    const discountAmount = (item.price * discount.discountRate / 100) * item.qty;
                                                    totalDiscount += discountAmount;
                                                });
                                            });

                                            return (
                                                <React.Fragment key={`${discountIndex}-${productIndex}`}>
                                                    {product.productDetails.map((detail, detailIndex) => {
                                                        const totalStockItemsLength = detail.itemRate.reduce((sum, item) => sum + item.stockItem.length, 0);
                                                        const itemCount = detail.itemRate.length;
                                                        return (
                                                            <React.Fragment key={`${productIndex}-${detailIndex}`}>
                                                                {detail.itemRate.map((item, itemIndex) => (
                                                                    <React.Fragment key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                                        {item.stockItem.map((stock, stockIndex) => (
                                                                            <React.Fragment key={`${productIndex}-${detailIndex}-${itemIndex}-${stockIndex}`}>
                                                                                <TableRow key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                                                    {itemIndex === 0 && (
                                                                                        <StyledTableCell rowSpan={itemCount + totalStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                            <CardMedia
                                                                                                sx={{ width: 70, height: 70, margin: 'auto' }}
                                                                                                component="img"
                                                                                                image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
                                                                                            />
                                                                                        </StyledTableCell>
                                                                                    )}
                                                                                    {itemIndex === 0 && (
                                                                                        <>
                                                                                            <StyledTableCell rowSpan={itemCount + totalStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                                {product.productName}
                                                                                            </StyledTableCell>
                                                                                            <StyledTableCell rowSpan={itemCount + totalStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                                {detail.color}
                                                                                            </StyledTableCell>
                                                                                        </>
                                                                                    )}
                                                                                    <StyledTableCell sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})
                                                                                        <IconButton
                                                                                            aria-label="expand row"
                                                                                            size="small"
                                                                                            onClick={() => handleToggleCollapse(`${discountIndex}-${productIndex}-${detailIndex}-${itemIndex}`)}
                                                                                        >
                                                                                            {collapseState[`${productIndex}-${detailIndex}-${itemIndex}`] ? (
                                                                                                <KeyboardArrowDownIcon color="secondary" />
                                                                                            ) : (
                                                                                                <ChevronRightIcon color="secondary" />
                                                                                            )}
                                                                                        </IconButton>
                                                                                    </StyledTableCell>
                                                                                    <StyledTableCell sx={{ textAlign: 'right', color: '#cb6040' }}>{item.qty}</StyledTableCell>
                                                                                    <StyledTableCell sx={{ textAlign: 'right' }}>{item.price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                                    <StyledTableCell sx={{ textAlign: 'right' }}> <span style={{ color: "red" }}>{((item.price * discount.discountRate) / 100).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')} </span></StyledTableCell>
                                                                                    <StyledTableCell sx={{ textAlign: 'right' }}> {(item.price - ((item.price * discount.discountRate) / 100)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                                    <StyledTableCell sx={{ textAlign: 'right' }}> <span style={{ color: "green" }}>
                                                                                        {(item.qty * (item.price - ((item.price * discount.discountRate) / 100))).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                                    </span></StyledTableCell>
                                                                                </TableRow>

                                                                                <TableRow >
                                                                                    <TableCell
                                                                                        style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                                                                        colSpan={8}
                                                                                    >
                                                                                        <Collapse in={collapseState[`${discountIndex}-${productIndex}-${detailIndex}-${itemIndex}`]} timeout="auto" unmountOnExit>
                                                                                            <Box sx={{ margin: -2, mb: 1 }}>
                                                                                                <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                                                                    <TableHead>
                                                                                                        <TableRow sx={{ height: '15px' }}>
                                                                                                            <StyledTableCellLot sx={{ width: '10%', textAlign: 'right' }}>Lot</StyledTableCellLot>
                                                                                                            <StyledTableCellLot sx={{ width: '20%', textAlign: 'center' }}>Stock</StyledTableCellLot>
                                                                                                            <StyledTableCellLot sx={{ width: '10%', textAlign: 'right' }}></StyledTableCellLot>
                                                                                                            <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}></StyledTableCellLot>
                                                                                                            <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}></StyledTableCellLot>
                                                                                                            <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}></StyledTableCellLot>
                                                                                                        </TableRow>
                                                                                                    </TableHead>
                                                                                                    <TableBody sx={{ height: '15px' }}>
                                                                                                        <StyledTableCellLot sx={{ textAlign: 'right' }}>{stock.lot}</StyledTableCellLot>
                                                                                                        <StyledTableCellLot sx={{ textAlign: 'center', color: '#cb6040' }}>{stock.stockQtyBgk5}</StyledTableCellLot>
                                                                                                        <StyledTableCellLot></StyledTableCellLot>
                                                                                                        <StyledTableCellLot></StyledTableCellLot>
                                                                                                        <StyledTableCellLot></StyledTableCellLot>
                                                                                                        <StyledTableCellLot></StyledTableCellLot>
                                                                                                    </TableBody>
                                                                                                </Table>
                                                                                            </Box>
                                                                                        </Collapse>
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            </React.Fragment>
                                                                        ))}
                                                                    </React.Fragment>
                                                                ))}
                                                                <StyledTableCell2 colSpan={9} />
                                                                {detailIndex === product.productDetails.length - 1 && (
                                                                    <>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={2}>
                                                                                <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Qty</Typography>
                                                                            </StyledTableCell>

                                                                            <StyledTableCell align='right' sx={{ color: '#cb6040' }}>{productTotalReqQty}</StyledTableCell>
                                                                        </StyledTableRow>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={2}>
                                                                                <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Amount (฿)</Typography>
                                                                            </StyledTableCell>

                                                                            <StyledTableCell align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                        </StyledTableRow>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={2}>
                                                                                <Typography sx={{ color: 'red', fontSize: '12px' }} fontWeight={600}>Discount {discount.discountRate} %</Typography>
                                                                            </StyledTableCell>

                                                                            <StyledTableCell align='right' sx={{ color: 'red', fontSize: '12px' }}> - {totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                        </StyledTableRow>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={2}>
                                                                                <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Net Amt Exc.Vat (฿)</Typography>
                                                                            </StyledTableCell>

                                                                            <StyledTableCell align='right'>{(productTotalAmount - totalDiscount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                        </StyledTableRow>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={2}>
                                                                                <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>VAT (7%)</Typography>
                                                                            </StyledTableCell>

                                                                            <StyledTableCell align='right'>{((productTotalAmount - totalDiscount) * 0.07).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                                                        </StyledTableRow>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={4} sx={{ borderTop: '3px solid #68939F' }} />
                                                                        </StyledTableRow>
                                                                        <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <StyledTableCell colSpan={6} />
                                                                            <StyledTableCell colSpan={2}>
                                                                                <Typography sx={{ color: 'green', fontSize: '12px' }} fontWeight={600}>Net Amt Inc.Vat (฿)</Typography>
                                                                            </StyledTableCell>
                                                                            <StyledTableCell align='right'><span style={{ color: 'green' }}>{(productTotalAmount - totalDiscount + ((productTotalAmount - totalDiscount) * 0.07)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></StyledTableCell>
                                                                        </StyledTableRow>
                                                                        <StyledTableCell colSpan={9} sx={{ borderTop: '3px solid #68939F' }} />
                                                                    </>
                                                                )}
                                                            </React.Fragment>
                                                        );
                                                    })}
                                                </React.Fragment>
                                            );
                                        })}
                                    </React.Fragment>
                                );
                            })}
                        </TableBody>
                    </Table>
                )}
    
               
            </TableContainer>
        </Grid>
    );
};


export default TrackStatusOrderDetail;

// import React, { useState, useEffect } from "react";
// import { useDispatch } from "react-redux";
// import { useParams } from "react-router-dom";
// import {
//     Grid,
//     TableContainer,
//     Table,
//     TableHead,
//     TableRow,
//     TableBody,
//     Typography,
//     CardMedia,
//     Button,
//     IconButton,
//     Card,
// } from "@mui/material";

// import { styled } from "@mui/material/styles";
// import TableCell, { tableCellClasses } from "@mui/material/TableCell";
// //import ButtonQty from "../ButtonQty/ButtonQty";
// import DeleteIcon from '@mui/icons-material/Delete';
// // import CartsService from "../../services/CartsService";
// import OrderService from "../services/OrderService";
// import Swal from "sweetalert2";
// import { showLoading, unLoading } from "../redux/action/loadingAction";

// const StyledTableCell = styled(TableCell)(({ theme }) => ({
//     [`&.${tableCellClasses.head}`]: {
//         fontWeight: "500",
//         backgroundColor: '#68939F',
//         color: theme.palette.common.white,
//         fontSize: "14px",
//         borderBottom: 'none',
//     },
//     [`&.${tableCellClasses.body}`]: {
//         font: "600 14px NotoSansThai",
//         color: '#003F51',
//         borderBottom: 'none',
//         padding:"6px"
//     },
// }));

// const StyledTableCell2 = styled(TableCell)(({ theme }) => ({
//     [`&.${tableCellClasses.head}`]: {
//         fontWeight: "500",
//         backgroundColor: '#68939F',
//         color: theme.palette.common.white,
//         fontSize: "14px",
//         borderBottom: 'none',
//     },
//     [`&.${tableCellClasses.body}`]: {
//         font: "bold 14px NotoSansThai",
//         color: '#003F51',
//         borderBottom: '3px solid #68939F',
//     },
// }));

// const StyledTableRow = styled(TableRow)(({ theme }) => ({
//     '&:nth-of-type(odd)': {
//     },
//     '& td, & th': {
//         borderBottom: 'none',
//     },
//     '&:last-child td, &:last-child th': {
//         borderBottom: 'none',
//     },
// }));

// const TrackStatusDetailNocal = (props) => {
//     const [orderData, setOrderData] = useState(props.orderData);
//     const [carts, setCarts] = useState(props.carts);
//     const [cartEdit, setCartEdit] = useState([]);
//     const [customerId, setCustomerId] = useState("");
//     const dispatch = useDispatch();

//     // useEffect(() => {
//     //     setCarts(props.carts);
//     // }, [props.carts]);

//     useEffect(() => {
//         setOrderData(props.orderData);
//     }, [props.orderData]);

//     useEffect(() => {
//         setCustomerId(localStorage.getItem("id"));
//       });

//     // const removeProduct = async (productIndex, detailIndex, itemIndex) => {
//     //     try {
//     //         const result = await Swal.fire({
//     //             title: "Do you want to delete item?",
//     //             showDenyButton: true,
//     //             showCancelButton: true,
//     //             confirmButtonText: "Delete",
//     //             denyButtonText: `Don't Delete`
//     //         });
//     //         if (result.isConfirmed) {
//     //             dispatch(showLoading());
//     //             setCarts(prevOrder => {
//     //                 const updatedOrder = { ...prevOrder };
//     //                 const product = updatedOrder.products;
    
//     //                 if (product[productIndex] && product[productIndex].productDetails[detailIndex]) {
//     //                     const productDetails = product[productIndex].productDetails;
//     //                     const items = productDetails[detailIndex].items;
//     //                     if (items[itemIndex]) {
//     //                         // CartsService.delItem(
//     //                         //     customerId,
//     //                         //     product[productIndex].productId,
//     //                         //     productDetails[detailIndex].color,
//     //                         //     items[itemIndex].cup,
//     //                         //     items[itemIndex].size
//     //                         //);
    
//     //                         items.splice(itemIndex, 1);
//     //                         if (items.length === 0) {
//     //                             productDetails.splice(detailIndex, 1);
//     //                         }
//     //                         if (productDetails.length === 0) {
//     //                             updatedOrder.products.splice(productIndex, 1);
//     //                         }
    
//     //                         Swal.fire("Saved!", "", "success");
//     //                         window.location.reload();
//     //                     } else {
//     //                         Swal.fire("Item not found", "", "error");
//     //                         window.location.reload();
//     //                     }
//     //                 } else {
//     //                     Swal.fire("Product details not found", "", "error");
//     //                     window.location.reload();
//     //                 }
    
//     //                 return updatedOrder;       
//     //             });
//     //             dispatch(unLoading());
//     //         } else if (result.isDenied) {
//     //             Swal.fire("Changes are not saved", "", "info");
//     //         }
//     //     } catch (error) {
//     //         console.error('Error Delete item:', error);
//     //         Swal.fire('Failed to Delete item', '', 'error');
//     //     }
//     // };
    
//     // const handleEdit = (productIndex, detailIndex, itemIndex, newQty) => {
//     //     if (newQty === 0) {
//     //         removeProduct(productIndex, detailIndex, itemIndex);
//     //     } else {
//     //         const updatedCartData = {...carts};
//     //         updatedCartData.products[productIndex].productDetails[detailIndex].items[itemIndex].reqQty = newQty;
//     //         console.log(updatedCartData.products[productIndex].productDetails[detailIndex].items[itemIndex].reqQty);
    
//     //         setCarts(updatedCartData);
    
//     //         const response = updatedCartData.products.flatMap((product, prodIdx) =>
//     //             product.productDetails.map((detail, detIdx) => ({
//     //                 productId: product.productId,
//     //                 color: detail.color,
//     //                 items: detail.items
//     //                     .filter((item, itmIdx) => detIdx === detailIndex && itmIdx === itemIndex)
//     //                     .map(item => ({
//     //                         cup: item.cup,
//     //                         size: item.size,
//     //                         reqQty: item.reqQty
//     //                     }))
//     //             })).filter(detail => detail.items.length > 0)
//     //         );
    
//     //         setCartEdit(response);
//     //     }
//     // };

//     // const handleSubmitEdit = async () => {
//     //     try {
//     //         const result = await Swal.fire({
//     //             title: "Do you want to save the changes?",
//     //             showDenyButton: true,
//     //             showCancelButton: true,
//     //             confirmButtonText: "Save",
//     //             denyButtonText: `Don't save`
//     //         });

//     //         if (result.isConfirmed) {
//     //             dispatch(showLoading());
//     //             //const updatePromises = cartEdit.map(detail =>
//     //                 // CartsService.updateReqQty(
//     //                 //     customerId,
//     //                 //     detail.productId,
//     //                 //     detail.color,
//     //                 //     detail.items
//     //                 // )
//     //             //);
//     //             dispatch(unLoading());
//     //             //await Promise.all(updatePromises);
//     //             Swal.fire("Saved!", "", "success");
//     //             window.location.reload();
//     //         } else if (result.isDenied) {
//     //             Swal.fire("Changes are not saved", "", "info");
//     //         }
//     //     } catch (error) {
//     //         console.error('Error updating reqQty:', error);
//     //         Swal.fire('Failed to update', '', 'error');
//     //     }
//     // };

//     return (
//         <Grid item lg={12}>
//             <TableContainer component={Card} sx={{
//                             border: "1rem solid transparent", height: 'calc(110vh)', overflowY: 'auto', position: "relative",
//                             boxSizing: "border-box"
//                         }}>
//                 <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
//                     <TableHead>
//                         <TableRow>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>#</StyledTableCell>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Product ID</StyledTableCell>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Color</StyledTableCell>
//                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Size</StyledTableCell>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>Price(฿)</StyledTableCell>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>Qty</StyledTableCell>
//                         </TableRow>
//                     </TableHead>
//                 </Table> 
//             </TableContainer>
//             <TableBody>
//                                                 {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
            
//                                                     let productTotalQty = 0;
//                                                     let productTotalAmount = 0;
            
//                                                     product.productDetails.forEach((detail) => {
//                                                         detail.items.forEach((item) => {
//                                                             productTotalQty += item.reqQty;
//                                                             productTotalAmount += item.price * item.reqQty;
//                                                         });
//                                                     });
            
//                                                     return (
//                                                         <React.Fragment key={`${productsIndex}`}>
//                                                             {product.productDetails.map((detail, detailIndex) => (
//                                                                 <React.Fragment key={`${productsIndex}-${detailIndex}`}>
//                                                                     {detail.items.map((item, itemIndex) => (
//                                                                         <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`} sx={{ borderBottom: 'none' }}>
//                                                                             {itemIndex === 0 && (
//                                                                                 <StyledTableCell rowSpan={detail.items.length} sx={{ width: '15%', textAlign: 'center' }}>
//                                                                                     <CardMedia
//                                                                                         sx={{ width: 100, height: 100, margin: 'auto' }}
//                                                                                         component="img"
//                                                                                         image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
//                                                                                     />
//                                                                                 </StyledTableCell>
//                                                                             )}
//                                                                             {itemIndex === 0 && (
//                                                                                 <>
//                                                                                     <StyledTableCell rowSpan={detail.items.length} sx={{ width: '15%', textAlign: 'center' }}>
//                                                                                         {product.productName}
//                                                                                     </StyledTableCell>
//                                                                                     <StyledTableCell rowSpan={detail.items.length} sx={{ width: '10%', textAlign: 'center' }}>
//                                                                                         {detail.color}
//                                                                                     </StyledTableCell>
//                                                                                 </>
//                                                                             )}
//                                                                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</StyledTableCell>
//                                                                             <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>{item.price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
//                                                                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>{item.reqQty}</StyledTableCell>
//                                                                         </TableRow>
//                                                                     ))}
//                                                                     <StyledTableCell2 colSpan={10} />
//                                                                     {detailIndex === product.productDetails.length - 1 && (
//                                                                         <>
//                                                                             <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
//                                                                                 <StyledTableCell colSpan={4} />
//                                                                                 <StyledTableCell>
//                                                                                     <Typography align='right' sx={{ color: '#254151', font: 'bold 14px NotoSansThai' }}>QTY</Typography>
//                                                                                 </StyledTableCell>
//                                                                                 <StyledTableCell align='center'>{productTotalQty}</StyledTableCell>
//                                                                             </StyledTableRow>
//                                                                             <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
//                                                                                 <StyledTableCell colSpan={4} />
//                                                                                 <StyledTableCell>
//                                                                                     <Typography align='right' sx={{ color: '#254151', font: 'bold 14px NotoSansThai' }}>Amount</Typography>
//                                                                                 </StyledTableCell>
//                                                                                 <StyledTableCell align='center'>฿ {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
//                                                                             </StyledTableRow>
//                                                                         </>
//                                                                     )}
//                                                                 </React.Fragment>
//                                                             ))}
//                                                         </React.Fragment>
//                                                     );
//                                                 })
//                                                 }
//                                             </TableBody>


//             {/* <TableContainer component={Card} sx={{ height: 'calc(100vh - 150px)', overflowY: 'auto', position: "relative" }}>
//                 <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
//                     <TableHead>
//                         <TableRow>
//                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>#</StyledTableCell>
//                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Style</StyledTableCell>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'center' }}>Color</StyledTableCell>
//                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Size</StyledTableCell>
//                             <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>Price(฿)</StyledTableCell>
//                             <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>Quantity</StyledTableCell>
//                             <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>Actions</StyledTableCell>
//                         </TableRow>
//                     </TableHead>
//                     <TableBody>

//                     {carts && carts.products && carts.products.map((product, productsIndex) => {

//                                 let productTotalQty = 0;
//                                 let productTotalAmount = 0;

//                                 product.productDetails.forEach((detail) => {
//                                     detail.items.forEach((item) => {
//                                         productTotalQty += item.reqQty;
//                                         productTotalAmount += item.price * item.reqQty;
//                                     });
//                                 });

//                                 return (
//                                     <React.Fragment key={`${productsIndex}`}>
//                                         {product.productDetails.map((detail, detailIndex) => (
//                                             <React.Fragment key={`${productsIndex}-${detailIndex}`}>
//                                                 {detail.items.map((item, itemIndex) => (
//                                                     <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`} sx={{ borderBottom: 'none' }}>
//                                                         {itemIndex === 0 && (
//                                                             <StyledTableCell rowSpan={detail.items.length} sx={{ width: '15%', textAlign: 'center' }}>
//                                                                 <CardMedia
//                                                                     sx={{ width: 100, height: 100, margin: 'auto' }}
//                                                                     component="img"
//                                                                     image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
//                                                                 />
//                                                             </StyledTableCell>
//                                                         )}
//                                                         {itemIndex === 0 && (
//                                                             <>
//                                                                 <StyledTableCell rowSpan={detail.items.length} sx={{ width: '15%', textAlign: 'center' }}>
//                                                                     {product.productName}
//                                                                 </StyledTableCell>
//                                                                 <StyledTableCell rowSpan={detail.items.length} sx={{ width: '10%', textAlign: 'center' }}>
//                                                                     {detail.color}
//                                                                 </StyledTableCell>
//                                                             </>
//                                                         )}
//                                                         <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</StyledTableCell>
//                                                         <StyledTableCell sx={{ width: '10%', textAlign: 'right' }}>{item.price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
//                                                         <StyledTableCell sx={{ width: '15%', textAlign: 'right' }}>
//                                                             {/*<ButtonQty product={item.reqQty} onQtyChange={(newQty) => handleEdit(productsIndex, detailIndex, itemIndex, newQty)} />*/}
//                                                         {/* </StyledTableCell> 
//                                                          <StyledTableCell sx={{ width: '15%', textAlign: 'center' }}>
//                                                             <IconButton
//                                                                 className="font-01-14"
//                                                                 aria-label="remove"
//                                                                 size="small"
//                                                                 onClick={() => removeProduct(productsIndex, detailIndex, itemIndex)}
//                                                                 color="error"
//                                                             >
//                                                                 <DeleteIcon />
//                                                             </IconButton>
//                                                         </StyledTableCell>
//                                                     </TableRow>
//                                                 ))}
//                                                 <StyledTableRow align='center'>
//                                                     <StyledTableCell colSpan={6} />
//                                                     <Button
//                                                         variant="contained"
//                                                         sx={{
//                                                             backgroundColor: '#254151',
//                                                             color: '#FFFFFF',
//                                                             '&:hover': {
//                                                                 backgroundColor: '#4F7D8C',
//                                                             },
//                                                             minWidth: '100px',
//                                                             height: '30px',
//                                                             font: 'bold 16px NotoSansThai',
//                                                         }}
//                                                         onClick={handleSubmitEdit}
//                                                     >
//                                                         Edit
//                                                     </Button>
//                                                 </StyledTableRow>
//                                                 <StyledTableCell2 colSpan={7} />
//                                                 {detailIndex === product.productDetails.length - 1 && (
//                                                     <>
//                                                         <StyledTableCell colSpan={5} />
//                                                         <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
//                                                             <StyledTableCell colSpan={5} />
//                                                             <StyledTableCell>
//                                                                 <Typography sx={{ color: '#254151', font: 'bold 14px NotoSansThai' }}>QTY</Typography>
//                                                             </StyledTableCell>
//                                                             <StyledTableCell align='right'>{productTotalQty}</StyledTableCell>
//                                                         </StyledTableRow>
//                                                         <StyledTableRow sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
//                                                             <StyledTableCell colSpan={5} />
//                                                             <StyledTableCell>
//                                                                 <Typography sx={{ color: '#254151', font: 'bold 14px NotoSansThai' }}>Amount</Typography>
//                                                             </StyledTableCell>
//                                                             <StyledTableCell align='right'>฿ {productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
//                                                         </StyledTableRow>
//                                                     </>
//                                                 )}
//                                             </React.Fragment>
//                                         ))}
//                                     </React.Fragment>
//                                 );
//                             })
//                         } 
//                     </TableBody>
//                 </Table>
//             </TableContainer> */} 
//         </Grid>
//     );
// };


// export default TrackStatusDetailNocal;

