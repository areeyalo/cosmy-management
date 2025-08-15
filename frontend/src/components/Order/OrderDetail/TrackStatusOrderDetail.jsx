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
import { useDispatch } from "react-redux";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";

function formatNumberWithThousandsSeparator(number) {
    return new Intl.NumberFormat('en-US').format(number);
}

const OrderDetail = ({ orderData }) => {
    return (
        <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
            <TableHead>
                <TableRow>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>#</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Color</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Price(฿)</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>QTY</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>

                {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
                    let productTotalQty = 0;
                    let productTotalAmount = 0;

                    product.productDetails.forEach((detail) => {
                        detail.items.forEach((item) => {
                            productTotalQty += item.reqQty;
                            productTotalAmount += item.price * item.reqQty;
                        });
                    });

                    return (
                        <React.Fragment key={`${productsIndex}`}>
                            {product.productDetails.map((detail, detailIndex) => {
                                return (
                                    <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                        {detail.items.map((item, itemIndex) => {
                                            return (
                                                <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}`}>

                                                    <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}}`}>
                                                        <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                                            {itemIndex === 0 && (
                                                                <TableCell className="table-cell-body" rowSpan={detail.items.length} sx={{ textAlign: 'center' }}>
                                                                    <CardMedia
                                                                        sx={{ width: 60, height: 60, margin: 'auto' }}
                                                                        component="img"
                                                                        image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../../../assets/images/products/noimage.jpg"}
                                                                    />
                                                                </TableCell>
                                                            )}
                                                            {itemIndex === 0 && (
                                                                <>
                                                                    <TableCell className="table-cell-body" rowSpan={detail.items.length} sx={{ textAlign: 'center' }}>
                                                                        {product.productName}
                                                                    </TableCell>
                                                                    <TableCell className="table-cell-body" rowSpan={detail.items.length} sx={{ textAlign: 'center' }}>
                                                                        {detail.color}
                                                                    </TableCell>
                                                                </>
                                                            )}
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.price}</TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{formatNumberWithThousandsSeparator(item.reqQty)}</TableCell>
                                                        </TableRow>
                                                    </React.Fragment>
                                                </React.Fragment>
                                            );
                                        })}
                                        <TableCell className="table-cell-line-body" colSpan={6} />
                                        {detailIndex === product.productDetails.length - 1 && (
                                            <>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={4} />
                                                    <TableCell className="table-cell-body" colSpan={1}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>QTY</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{formatNumberWithThousandsSeparator(productTotalQty)}</TableCell>
                                                </TableRow>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={4} />
                                                    <TableCell className="table-cell-body" colSpan={1}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Amount(฿)</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>฿ {Math.round(productTotalAmount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                </TableRow>
                                            </>
                                        )}
                                    </React.Fragment>
                                )
                            }
                            )}
                        </React.Fragment>
                    );
                    // } 

                })
                }
            </TableBody>
        </Table>
    );
}

const OrderDetailStepConfirmOrder = ({ orderData }) => {
    return (
        <><Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
            <TableHead>
                <TableRow>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>#</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Color</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>Price (Exc.Vat)(฿)</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>Qty</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
                    let productTotalReqQty = 0;
                    let productTotalAmount = 0;


                    const filteredDetails = product.productDetails.filter((detail) => detail.checkStock === 1);

                    filteredDetails.forEach((detail) => {
                        detail.itemRate.forEach((item) => {
                            productTotalReqQty += item.qty;
                            productTotalAmount += item.priceExcVat * item.qty;
                        });
                    });

                    return (
                        <React.Fragment key={productsIndex}>
                            {filteredDetails.map((detail, detailIndex) => (
                                <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                    {detail.itemRate.map((item, itemIndex) => (
                                        <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                            {itemIndex === 0 && (
                                                <TableCell className="table-cell-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                    <CardMedia
                                                        sx={{ width: 60, height: 60, margin: 'auto' }}
                                                        component="img"
                                                        image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"} />
                                                </TableCell>
                                            )}
                                            {itemIndex === 0 && (
                                                <>
                                                    <TableCell className="table-cell-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                        {product.productName}
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                        {detail.color}
                                                    </TableCell>
                                                </>
                                            )}
                                            <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</TableCell>
                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.priceExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{formatNumberWithThousandsSeparator(item.qty)}</TableCell>
                                        </TableRow>
                                    ))}

                                    {detailIndex === filteredDetails.length - 1 && (
                                        <>
                                            <TableCell className="table-cell-line-body" colSpan={6} />
                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                <TableCell className="table-cell-body" colSpan={6} />
                                            </TableRow>
                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                <TableCell className="table-cell-body" colSpan={4} />
                                                <TableCell className="table-cell-body">
                                                    <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Qty </Typography>
                                                </TableCell>
                                                <TableCell className="table-cell-body" align='right'>{formatNumberWithThousandsSeparator(productTotalReqQty)}</TableCell>
                                            </TableRow>
                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                <TableCell className="table-cell-body" colSpan={4} />
                                                <TableCell className="table-cell-body">
                                                    <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Amt Exc. Vat (฿)</Typography>
                                                </TableCell>
                                                <TableCell className="table-cell-body" align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                            </TableRow>
                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                <TableCell className="table-cell-body" colSpan={6} />
                                            </TableRow>
                                        </>
                                    )}
                                </React.Fragment>
                            ))}
                        </React.Fragment>
                    );
                })}
            </TableBody>
        </Table>
            {orderData?.products?.some(
                (product) => product.productDetails?.some((detail) => detail.checkStock === -1)) && (
                    <><Box mt={2} sx={{ padding: 3 }}>
                        <Typography sx={{color: 'red', font: '600 18px NotoSansThai' }}>Stock Shortage</Typography>
                    </Box><Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'center' }}>#</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'center' }}>Style</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'center' }}>Color</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'right' }}>Price (Exc.Vat)(฿)</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'right' }}>Qty</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
                                    let productTotalReqQty = 0;
                                    let productTotalAmount = 0;

                                    const filteredDetails = product.productDetails.filter((detail) => detail.checkStock === -1);

                                    filteredDetails.forEach((detail) => {
                                        detail.itemRate.forEach((item) => {
                                            productTotalReqQty += item.qty;
                                            productTotalAmount += item.priceExcVat * item.qty;
                                        });
                                    });

                                    return (
                                        <React.Fragment key={productsIndex}>
                                            {filteredDetails.map((detail, detailIndex) => (
                                                <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                                    {detail.itemRate.map((item, itemIndex) => (
                                                        <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                                            {itemIndex === 0 && (
                                                                <TableCell className="table-cell-no-stock-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                                    <CardMedia
                                                                        sx={{ width: 60, height: 60, margin: 'auto' }}
                                                                        component="img"
                                                                        image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"} />
                                                                </TableCell>
                                                            )}
                                                            {itemIndex === 0 && (
                                                                <>
                                                                    <TableCell className="table-cell-no-stock-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                                        {product.productName}
                                                                    </TableCell>
                                                                    <TableCell className="table-cell-no-stock-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                                        {detail.color}
                                                                    </TableCell>
                                                                </>
                                                            )}
                                                            <TableCell className="table-cell-no-stock-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</TableCell>
                                                            <TableCell className="table-cell-no-stock-body" sx={{ textAlign: 'right' }}>{item.priceExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                            <TableCell className="table-cell-no-stock-body" sx={{ textAlign: 'right', color: 'red' }}>{formatNumberWithThousandsSeparator(item.qty)}</TableCell>
                                                        </TableRow>
                                                    ))}

                                                    {detailIndex === filteredDetails.length - 1 && (
                                                        <>
                                                            <TableCell className="table-cell-line-no-stock-body" colSpan={6} />
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={4} />
                                                                <TableCell className="table-cell-body">
                                                                    <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Qty </Typography>
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: 'red' }}>{formatNumberWithThousandsSeparator(productTotalReqQty)}</TableCell>
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={4} />
                                                                <TableCell className="table-cell-body">
                                                                    <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Amt Exc. Vat (฿)</Typography>
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                            </TableRow>
                                                        </>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </React.Fragment>
                                    );
                                })}
                            </TableBody>
                        </Table></>
                )}
        </>
    );
}

const OrderDetailStepCalculateDiscountRate = ({ discountData }) => {
    const [collapseState, setCollapseState] = useState({});

    const handleToggleCollapse = (rowKey) => {
        setCollapseState((prevState) => ({
            ...prevState,
            [rowKey]: !prevState[rowKey]
        }));
    };

    return (
        <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
            <TableHead>
                <TableRow>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>#</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Color</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '5%', textAlign: 'center' }}>Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'right' }}>Price Exc.Vat(฿)/ Unit</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Disc(฿)/ Unit</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Price(฿)/ Unit</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Amt.(฿)</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {discountData?.discountData?.map((discount, discountIndex) => {
                    return (
                        <React.Fragment key={discountIndex}>
                            <TableRow>
                                <TableCell
                                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                    colSpan={9}
                                >
                                    <Box sx={{ margin: -2, mb: 1 }}>
                                        <Table aria-label="simple table" sx={{ mt: 3 }}>
                                            <TableBody>
                                                <Box sx={{ padding: 1 }}>
                                                    <Typography sx={{ color: '#254151', font: '600 18px NotoSansThai', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</Typography>
                                                </Box>
                                                <Box sx={{ margin: -2, mb: 1 }}>
                                                    <Table aria-label="simple table" sx={{ width: '100%', mt: 2 }}>
                                                        <TableBody>
                                                            <TableRow sx={{ backgroundColor: '#eff4f5', borderBottom: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-show-sap-track" sx={{ textAlign: 'left', paddingLeft: '8px' }}>
                                                                    PO: {discount.refId}
                                                                </TableCell>
                                                                <TableCell className="table-cell-show-sap-no-body" sx={{ textAlign: 'left' }}>
                                                                </TableCell>
                                                            </TableRow>
                                                        </TableBody>
                                                    </Table>
                                                </Box>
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
                                        productTotalAmount += item.priceExcVat * item.qty;

                                        const discountAmount = (item.priceExcVat * discount.discountRate / 100) * item.qty;
                                        totalDiscount += discountAmount;
                                    });
                                });

                                return (
                                    <React.Fragment key={`${productIndex}`}>
                                        {product.productDetails.map((detail, detailIndex) => {
                                            const itemCount = detail.itemRate.length;
                                            return (
                                                <React.Fragment key={`${productIndex}-${detailIndex}`}>
                                                    {detail.itemRate.map((item, itemIndex) => (
                                                        <React.Fragment key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                            <TableRow key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                                {itemIndex === 0 && (
                                                                    <TableCell className="table-cell-body" rowSpan={itemCount} sx={{ textAlign: 'center' }}>
                                                                        <CardMedia
                                                                            sx={{ width: 70, height: 70, margin: 'auto' }}
                                                                            component="img"
                                                                            image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
                                                                        />
                                                                    </TableCell>
                                                                )}
                                                                {itemIndex === 0 && (
                                                                    <>
                                                                        <TableCell className="table-cell-body" rowSpan={itemCount} sx={{ textAlign: 'center' }}>
                                                                            {product.productName}
                                                                        </TableCell>
                                                                        <TableCell className="table-cell-body" rowSpan={itemCount} sx={{ textAlign: 'center' }}>
                                                                            {detail.color}
                                                                        </TableCell>
                                                                    </>
                                                                )}
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})
                                                                    {/* <IconButton
                                                                        aria-label="expand row"
                                                                        size="small"
                                                                        onClick={() => handleToggleCollapse(`${discountIndex}-${productIndex}-${detailIndex}-${itemIndex}`)}
                                                                    >
                                                                        {collapseState[`${productIndex}-${detailIndex}-${itemIndex}`] ? (
                                                                            <KeyboardArrowDownIcon color="secondary" />
                                                                        ) : (
                                                                            <ChevronRightIcon color="secondary" />
                                                                        )}
                                                                    </IconButton> */}
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: '#cb6040' }}>{formatNumberWithThousandsSeparator(item.qty)}</TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.priceExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}> <span style={{ color: "red" }}>{((item.priceExcVat * discount.discountRate) / 100).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')} </span></TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}> {(item.priceExcVat - ((item.priceExcVat * discount.discountRate) / 100)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                    <span style={{ color: "green" }}>
                                                                        {(item.qty * (item.priceExcVat - ((item.priceExcVat * discount.discountRate) / 100))).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                    </span>
                                                                </TableCell>
                                                            </TableRow>

                                                            {/* <TableRow >
                                                                <TableCell
                                                                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                                                    colSpan={8}
                                                                >
                                                                    <Collapse in={collapseState[`${discountIndex}-${productIndex}-${detailIndex}-${itemIndex}`]} timeout="auto" unmountOnExit>
                                                                        <Box sx={{ margin: -2, mb: 1 }}>
                                                                            <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                                                <TableHead>
                                                                                    <TableRow sx={{ height: '15px' }}>
                                                                                        <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}>Lot</TableCell>
                                                                                        <TableCell className="table-cell-lot-head" sx={{ width: '20%', textAlign: 'center' }}>Stock</TableCell>
                                                                                        <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                        <TableCell className="table-cell-lot-head" sx={{ width: '15%', textAlign: 'right' }}></TableCell>
                                                                                        <TableCell className="table-cell-lot-head" sx={{ width: '15%', textAlign: 'right' }}></TableCell>
                                                                                        <TableCell className="table-cell-lot-head" sx={{ width: '15%', textAlign: 'right' }}></TableCell>
                                                                                    </TableRow>
                                                                                </TableHead>
                                                                                {item.stockItem.map((stock, stockIndex) => (
                                                                                    <TableBody sx={{ height: '15px' }}>
                                                                                        <TableCell className="table-cell-lot-body" sx={{ textAlign: 'right' }}>{stock.lot}</TableCell>
                                                                                        <TableCell className="table-cell-lot-body" sx={{ textAlign: 'center', color: '#ff6d2f' }}>{stock.stockQtyBgk5}</TableCell>
                                                                                        <TableCell className="table-cell-lot-body"></TableCell>
                                                                                        <TableCell className="table-cell-lot-body"></TableCell>
                                                                                        <TableCell className="table-cell-lot-body"></TableCell>
                                                                                        <TableCell className="table-cell-lot-body"></TableCell>
                                                                                    </TableBody>
                                                                                ))}
                                                                            </Table>
                                                                        </Box>
                                                                    </Collapse>
                                                                </TableCell>
                                                            </TableRow> */}
                                                        </React.Fragment>
                                                    )
                                                    )}
                                                    <TableCell className="table-cell-line-body" colSpan={9} />
                                                    {detailIndex === product.productDetails.length - 1 && (
                                                        <>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                                <TableCell className="table-cell-body" colSpan={2}>
                                                                    <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Qty</Typography>
                                                                </TableCell>

                                                                <TableCell className="table-cell-body" align='right' sx={{ color: '#cb6040' }}>{formatNumberWithThousandsSeparator(productTotalReqQty)}</TableCell>
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                                <TableCell className="table-cell-body" colSpan={2}>
                                                                    <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Amount (฿)</Typography>
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                            </TableRow>
                                                            <TableCell className="table-cell-body" colSpan={9} sx={{ borderTop: '3px solid #68939F' }} />
                                                        </>
                                                    )}
                                                </React.Fragment>
                                            )
                                        }
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </React.Fragment>

                    );
                })}
            </TableBody>
        </Table>
    );
};

const OrderDetailStepCreateSalesOrder = ({ discountData }) => {

    return (
        <Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
            <TableHead>
                <TableRow>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>#</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Color</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '5%', textAlign: 'right' }}>Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'right' }}>Price Exc.Vat (฿)/ Unit</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Disc (฿)/ Unit</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Price (฿)/ Unit</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Amt.(฿)</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {discountData?.map((discount, discountIndex) => {
                    return (
                        <React.Fragment key={discountIndex}>
                            <TableRow>
                                <TableCell
                                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                    colSpan={10}
                                >
                                    <Box sx={{ margin: -2, mb: 1 }}>
                                        <Table aria-label="simple table" sx={{ width: '100%', mt: 2 }}>
                                            <TableBody>
                                                <Box sx={{ padding: 1 }}>
                                                    <Typography sx={{ paddingLeft: '12px', color: '#254151', font: '600 16px NotoSansThai', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</Typography>
                                                </Box>
                                                <TableRow sx={{ backgroundColor: '#eff4f5', borderBottom: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-show-sap-no-body" sx={{ textAlign: 'left' }}>
                                                        PO: {discount.refId}
                                                    </TableCell>
                                                    <TableCell className="table-cell-show-sap-no-body" sx={{ textAlign: 'left' }}>
                                                        SO: {discount.salesNo}
                                                    </TableCell>
                                                    <TableCell className="table-cell-show-sap-no-body" sx={{ textAlign: 'left' }}>
                                                        DO: {discount.deliveryNo}
                                                    </TableCell>
                                                    <TableCell className="table-cell-show-sap-no-body" sx={{ textAlign: 'left' }}>
                                                        BO: {discount.billingNo}
                                                    </TableCell>
                                                    <TableCell className="table-cell-show-sap-no-body" sx={{ textAlign: 'left' }}>
                                                    </TableCell>
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </Box>
                                </TableCell>
                            </TableRow>
                            {discount.products.map((product, productIndex) => {
                                let productTotalReqQty = 0;
                                let productTotalAmount = 0;
                                let totalAmount = 0;
                                let totalDiscount = 0;
                                let totalTax = 0;

                                product.productDetails.forEach((detail) => {
                                    detail.itemRate.forEach((item) => {

                                        productTotalReqQty += item.qty;
                                        productTotalAmount += item.totalSap;
                                        totalAmount += item.priceSap;

                                        const discountAmount = (item.totalSap * discount.discountRate / 100);
                                        totalDiscount += discountAmount;
                                    });
                                });

                                totalTax = totalAmount * 0.07;

                                return (
                                    <React.Fragment key={`${discountIndex}-${productIndex}`}>
                                        {product.productDetails.map((detail, detailIndex) => {

                                            const itemCount = detail.itemRate.length;

                                            return (
                                                <React.Fragment key={`${productIndex}-${detailIndex}`}>
                                                    {detail.itemRate.map((item, itemIndex) => (

                                                        <React.Fragment key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                            <TableRow key={`${productIndex}-${detailIndex}-${itemIndex}`}>
                                                                {itemIndex === 0 && (
                                                                    <TableCell className="table-cell-body" rowSpan={itemCount} sx={{ textAlign: 'center' }}>
                                                                        <CardMedia
                                                                            sx={{ width: 70, height: 70, margin: 'auto' }}
                                                                            component="img"
                                                                            image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"}
                                                                        />
                                                                    </TableCell>
                                                                )}
                                                                {itemIndex === 0 && (
                                                                    <>
                                                                        <TableCell className="table-cell-body" rowSpan={itemCount} sx={{ textAlign: 'center' }}>
                                                                            {product.productName}
                                                                        </TableCell>
                                                                        <TableCell className="table-cell-body" rowSpan={itemCount} sx={{ textAlign: 'center' }}>
                                                                            {detail.color}
                                                                        </TableCell>
                                                                    </>
                                                                )}
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>
                                                                    {item.cup}{item.size}({item.cupSap}{item.sizeSap})
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: '#cb6040' }}>
                                                                    {formatNumberWithThousandsSeparator(item.qty)}
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                    {item.priceSapExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                    <span style={{ color: "red" }}>
                                                                        {(item.discountPrice).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                    </span>
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                    {(item.netPrice).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                    <span style={{ color: "green" }}>
                                                                        {(item.priceSap).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                    </span>
                                                                </TableCell>
                                                            </TableRow>

                                                        </React.Fragment>
                                                    ))}
                                                    <TableCell className="table-cell-line-body" colSpan={9} />
                                                    {detailIndex === product.productDetails.length - 1 && (
                                                        <>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                                <TableCell className="table-cell-body" colSpan={2}>
                                                                    <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Qty</Typography>
                                                                </TableCell>

                                                                <TableCell className="table-cell-body" colSpan={2} align='right' sx={{ color: '#cb6040' }}>{formatNumberWithThousandsSeparator(productTotalReqQty)}</TableCell>
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                                <TableCell className="table-cell-body" colSpan={2}>
                                                                    <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}> Amt Exc. Vat (฿)</Typography>
                                                                </TableCell>

                                                                <TableCell className="table-cell-body" colSpan={2} align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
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
                        </React.Fragment>
                    );
                })}
            </TableBody>
        </Table>
    );
};

const OrderDetailStepStockShortage = ({ orderData }) => {
    return (
        <>
            {orderData?.products?.some(
                (product) => product.productDetails?.some((detail) => detail.checkStock === -1)) && (
                    <><Box mt={2} sx={{ padding: 3 }}>
                        <Typography sx={{color: 'red', font: '600 18px NotoSansThai' }}>Stock Shortage</Typography>
                    </Box><Table stickyHeader aria-label="sticky table" sx={{ width: '100%', tableLayout: 'fixed' }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'center' }}>#</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'center' }}>Style</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'center' }}>Color</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'right' }}>Price (Exc.Vat)(฿)</TableCell>
                                    <TableCell className="table-cell-no-stock-head" sx={{ width: '10%', textAlign: 'right' }}>Qty</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
                                    let productTotalReqQty = 0;
                                    let productTotalAmount = 0;

                                    const filteredDetails = product.productDetails.filter((detail) => detail.checkStock === -1);

                                    filteredDetails.forEach((detail) => {
                                        detail.itemRate.forEach((item) => {
                                            productTotalReqQty += item.qty;
                                            productTotalAmount += item.priceExcVat * item.qty;
                                        });
                                    });

                                    return (
                                        <React.Fragment key={productsIndex}>
                                            {filteredDetails.map((detail, detailIndex) => (
                                                <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                                    {detail.itemRate.map((item, itemIndex) => (
                                                        <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                                            {itemIndex === 0 && (
                                                                <TableCell className="table-cell-no-stock-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                                    <CardMedia
                                                                        sx={{ width: 60, height: 60, margin: 'auto' }}
                                                                        component="img"
                                                                        image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../assets/images/products/noimage.jpg"} />
                                                                </TableCell>
                                                            )}
                                                            {itemIndex === 0 && (
                                                                <>
                                                                    <TableCell className="table-cell-no-stock-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                                        {product.productName}
                                                                    </TableCell>
                                                                    <TableCell className="table-cell-no-stock-body" rowSpan={detail.itemRate.length} sx={{ textAlign: 'center' }}>
                                                                        {detail.color}
                                                                    </TableCell>
                                                                </>
                                                            )}
                                                            <TableCell className="table-cell-no-stock-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})</TableCell>
                                                            <TableCell className="table-cell-no-stock-body" sx={{ textAlign: 'right' }}>{item.priceExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                            <TableCell className="table-cell-no-stock-body" sx={{ textAlign: 'right', color: 'red' }}>{formatNumberWithThousandsSeparator(item.qty)}</TableCell>
                                                        </TableRow>
                                                    ))}

                                                    {detailIndex === filteredDetails.length - 1 && (
                                                        <>
                                                            <TableCell className="table-cell-line-no-stock-body" colSpan={6} />
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={4} />
                                                                <TableCell className="table-cell-body">
                                                                    <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Qty </Typography>
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: 'red' }}>{formatNumberWithThousandsSeparator(productTotalReqQty)}</TableCell>
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={4} />
                                                                <TableCell className="table-cell-body">
                                                                    <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Amt Exc. Vat (฿)</Typography>
                                                                </TableCell>
                                                                <TableCell className="table-cell-body" align='right'>{productTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                            </TableRow>
                                                            <TableRow className="table-row" sx={{ backgroundColor: '#ffffff', borderTop: '3px solid #68939F' }}>
                                                                <TableCell className="table-cell-body" colSpan={6} />
                                                            </TableRow>
                                                        </>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </React.Fragment>
                                    );
                                })}
                            </TableBody>
                        </Table></>
                )}
        </>
    );
}


const OrderDetailSortByStep = ({ orderData, discountData, stepId }) => {

    const dispatch = useDispatch();

    const needsOrderData = [
        process.env.REACT_APP_STEP_PENDING,
        process.env.REACT_APP_STEP_RECEIVED,
        process.env.REACT_APP_STEP_CANCEL,
        process.env.REACT_APP_STEP_CONFIRM_ORDER,
        process.env.REACT_APP_STEP_STOCK_SHORTAGE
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
    } else if (stepId === process.env.REACT_APP_STEP_CONFIRM_ORDER) {
        return <OrderDetailStepConfirmOrder orderData={orderData} />;
    }else if (stepId === process.env.REACT_APP_STEP_STOCK_SHORTAGE) {
        return <OrderDetailStepStockShortage orderData={orderData}/>;
    }else if (stepId === process.env.REACT_APP_STEP_CALCULATE_DISCOUNT_RATE) {
        return <OrderDetailStepCalculateDiscountRate discountData={discountData} />;
    } else if (
        stepId === process.env.REACT_APP_STEP_CREATE_SALES_ORDER ||
        stepId === process.env.REACT_APP_STEP_CREATE_BILL ||
        stepId === process.env.REACT_APP_STEP_APPROVE_ORDER
    ) {
        return <OrderDetailStepCreateSalesOrder discountData={discountData} />;
    }
    return <div>ไม่พบขั้นตอนที่กำหนด</div>;
};

const TrackStatusOrderDetail = (props) => {

    const dispatch = useDispatch();
    const [orderData, setOrderData] = useState(null);
    const [discountData, setDiscountData] = useState(null);
    const [stepId, setStepId] = useState(null);

    useEffect(() => {
        const hasStepId = props.stepId !== undefined && props.stepId !== null;

        if (hasStepId) {
            dispatch(showLoading());

            setOrderData(props.orderData || null);
            setDiscountData(props.discountData || null);
            setStepId(props.stepId);
            dispatch(unLoading());
        }
    }, [props.orderData, props.discountData, props.stepId]);

    return (
        <Grid item lg={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(100vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box"
            }}>
                <OrderDetailSortByStep orderData={orderData} discountData={discountData} stepId={stepId} />
            </TableContainer>
        </Grid>
    );
};

export default TrackStatusOrderDetail;
