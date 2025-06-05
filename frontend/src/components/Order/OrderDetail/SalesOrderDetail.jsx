import React, { useState, useEffect } from "react";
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
    TableCell
} from "@mui/material";

import '../../Order/TableStyles.css';
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const SalesOrderDetail = (props) => {

    const [discountData, setDiscountData] = useState(props.discountData);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

    const [collapseState, setCollapseState] = useState({});

    const handleToggleCollapse = (rowKey) => {
        setCollapseState((prevState) => ({
            ...prevState,
            [rowKey]: !prevState[rowKey]
        }));
    };

    return (
        <Grid item lg={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(100vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box"
            }}>
                <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
                    <TableHead>
                        <TableRow>
                            <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>#</TableCell>
                            <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Style</TableCell>
                            <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Color</TableCell>
                            <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'center' }}>Size</TableCell>
                            <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Qty</TableCell>
                            <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Sub Total</TableCell>
                            <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Value</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {Array.isArray(discountData) && discountData.map((discount, discountIndex) => {
                            return (
                                <React.Fragment key={discountIndex}>
                                    <TableRow>
                                        <TableCell
                                            style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                            colSpan={6}
                                        >
                                            <Box sx={{ margin: -2, mb: 1 }}>
                                                <Table aria-label="simple table" sx={{ mt: 3 }}>
                                                    <TableBody>

                                                        <Box sx={{ padding: 1 }}>
                                                            <Typography sx={{ color: '#254151', font: '600 18px NotoSansThai', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</Typography>
                                                        </Box>
                                                            <TableRow>
                                                                 <TableCell className="table-cell-cal-dis-body">SO : {discount.salesNo}</TableCell>
                                                                 <TableCell className="table-cell-cal-dis-body">DO : {discount.deliveryNo}</TableCell>
                                                                <TableCell className="table-cell-cal-dis-body">BO : {discount.billingNo}</TableCell>                  
                                                            </TableRow>
                                                    </TableBody>
                                                </Table>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                    {discount.products.map((product, productIndex) => {
                                        let productTotalReqQty = 0;
                                        let totalNetValue = 0;
                                        let totalSubTotal = 0;
                                        let totalVat = 0;

                                        product.productDetails.forEach((detail) => {
                                            detail.itemSales.forEach((item) => {
                                                productTotalReqQty += item.reqQty;
                                                totalNetValue += item.netValue;
                                                totalSubTotal += item.subTotal;
                                                totalVat += item.taxAmount;
                                            });
                                        });

                                        return (
                                            <React.Fragment key={`${productIndex}`}>
                                                {product.productDetails.map((detail, detailIndex) => (
                                                    detail.itemSales.map((item, itemIndex) => {
                                                        const totalStockItemsLength = detail.itemSales.reduce((sum, item) => sum + item.stockItem.length, 0);
                                                        const itemCount = detail.itemSales.length;
                                                        const adjustedStockItemsLength = (itemCount + totalStockItemsLength) / 2;
                                                        return (
                                                            <React.Fragment key={`${productIndex}-${detailIndex}`}>
                                                                <React.Fragment key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                                    <TableRow key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                                        {itemIndex === 0 && (
                                                                            <TableCell className="table-cell-body" rowSpan={itemCount + adjustedStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                <CardMedia
                                                                                    sx={{ width: 60, height: 60, margin: 'auto' }}
                                                                                    component="img"
                                                                                    image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
                                                                                />
                                                                            </TableCell>
                                                                        )}
                                                                        {itemIndex === 0 && (
                                                                            <>
                                                                                <TableCell className="table-cell-body" rowSpan={itemCount + adjustedStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                    {product.productName}
                                                                                </TableCell>
                                                                                <TableCell className="table-cell-body" rowSpan={itemCount + adjustedStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                                    {detail.color}
                                                                                </TableCell>
                                                                            </>
                                                                        )}
                                                                        <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})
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
                                                                        </TableCell>
                                                                        <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.reqQty}</TableCell>
                                                                        <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.subTotal.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                        <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.netValue.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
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
                                                                                                <TableCell className="table-cell-lot-head" sx={{ width: '15%', textAlign: 'right' }}>Lot</TableCell>
                                                                                                <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                                <TableCell className="table-cell-lot-head" sx={{ width: '15%', textAlign: 'center' }}>Stock</TableCell>
                                                                                                <TableCell className="table-cell-lot-head" sx={{ width: '20%', textAlign: 'right' }}></TableCell>
                                                                                                <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                                <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                            </TableRow>
                                                                                        </TableHead>
                                                                                        {item.stockItem.map((stock, stockIndex) => (
                                                                                            <TableBody sx={{ height: '15px' }}>
                                                                                                <TableCell className="table-cell-lot-body" sx={{ textAlign: 'right' }}>{stock.lot}</TableCell>
                                                                                                <TableCell className="table-cell-lot-body"></TableCell>
                                                                                                <TableCell className="table-cell-lot-body" sx={{ textAlign: 'center', color: '#ff6d2f' }}>{stock.stockQtyBgk5}</TableCell>
                                                                                                <TableCell className="table-cell-lot-body"></TableCell>
                                                                                                <TableCell className="table-cell-lot-body"></TableCell>
                                                                                                <TableCell className="table-cell-lot-body"></TableCell>
                                                                                            </TableBody>
                                                                                        ))}
                                                                                    </Table>
                                                                                </Box>
                                                                            </Collapse>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                </React.Fragment>
                                                            </React.Fragment>
                                                        )

                                                    })
                                                ))}
                                                <TableCell className="table-cell-line-body" colSpan={7} />
                                                {productIndex === product.productDetails.length - 1 && (
                                                    <>
                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                            <TableCell className="table-cell-body" colSpan={4} />
                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Req Qty</Typography>
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{productTotalReqQty}</TableCell>
                                                        </TableRow>
                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
                                                            <TableCell className="table-cell-body" colSpan={4} />
                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Sub Total</Typography>
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{totalSubTotal.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                        </TableRow>
                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                            <TableCell className="table-cell-body" colSpan={4} />
                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Net Amt Exc.Vat (฿)</Typography>
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" align='right'>{totalNetValue.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                        </TableRow>
                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                            <TableCell className="table-cell-body" colSpan={4} />
                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>VAT (7%)</Typography>
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" align='right'>{totalVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                        </TableRow>
                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                            <TableCell className="table-cell-body" colSpan={4} />
                                                            <TableCell className="table-cell-body" colSpan={4} sx={{ borderTop: '3px solid #68939F' }} />
                                                        </TableRow>
                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                            <TableCell className="table-cell-body" colSpan={4} />
                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                <Typography sx={{ color: 'green', fontSize: '14px' }} fontWeight={600}>Net Amt Inc.Vat (฿)</Typography>
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: 'green' }}>{(totalVat + totalNetValue).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                        </TableRow>
                                                        <TableCell className="table-cell-body" colSpan={9} sx={{ borderTop: '3px solid #68939F' }} />
                                                    </>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </React.Fragment>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Grid>
    );
};

export default SalesOrderDetail;
