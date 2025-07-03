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
    Box,
    Card,
    TableCell
} from "@mui/material";

function formatNumberWithThousandsSeparator(number) {
  return new Intl.NumberFormat('en-US').format(number); 
}

const SalesOrderDetail = (props) => {
    const [discountData, setDiscountData] = useState(props.discountData);

    useEffect(() => {
        setDiscountData(props.discountData);
    }, [props.discountData]);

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
                                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Style</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Color</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '5%', textAlign: 'right' }}>Qty</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'right' }}>Price Exc.Vat (฿)/ Unit</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Disc (฿)/ Unit</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Price (฿)/ Unit</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Amt.(฿)</TableCell>
                                <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Net Amt.(SAP)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {discountData?.discountData?.map((discount, discountIndex) => {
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
                                                                 <Typography sx={{  paddingLeft: '12px', color: '#254151', font: '600 18px NotoSansThai', textAlign: 'left' }}>ส่วนลด {discount.discountRate} %</Typography>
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
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'center' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})

                                                                            </TableCell>
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: '#cb6040' }}>{formatNumberWithThousandsSeparator(item.qty)}</TableCell>
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.priceSapExcVat.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                            </TableCell>
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}> <span style={{ color: "red" }}>{((item.priceSapExcVat * discount.discountRate) / 100).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')} </span></TableCell>
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}> {(item.priceSapExcVat - ((item.priceSapExcVat * discount.discountRate) / 100)).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                                <span style={{ color: "green" }}>
                                                                                    {(item.qty * (item.priceSapExcVat - ((item.priceSapExcVat * discount.discountRate) / 100))).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                                </span>
                                                                            </TableCell>
                                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                                <span style={{ color: "navy" }}>
                                                                                    {(item.priceSap).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                                                                </span>
                                                                            </TableCell>
                                                                        </TableRow>

                                                                    </React.Fragment>
                                                                ))}
                                                                <TableCell className="table-cell-line-body" colSpan={10} />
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
                                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <TableCell className="table-cell-body" colSpan={6} />
                                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                                <Typography sx={{ color: 'red', fontSize: '12px' }} fontWeight={600}>Discount {discount.discountRate} %</Typography>
                                                                            </TableCell>

                                                                            <TableCell className="table-cell-body" colSpan={2} align='right' sx={{ color: 'red', fontSize: '12px', whiteSpace: 'nowrap' }}> -{totalDiscount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                        </TableRow>
                                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <TableCell className="table-cell-body" colSpan={6} />
                                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                                <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Net Amt Exc.Vat (฿)</Typography>
                                                                            </TableCell>

                                                                            <TableCell className="table-cell-body" colSpan={2} align='right'>{(productTotalAmount - totalDiscount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                        </TableRow>
                                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <TableCell className="table-cell-body" colSpan={6} />
                                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                                <Typography sx={{ color: '#254151', fontSize: '12px' }} fontWeight={600}>Vat (7%)</Typography>
                                                                            </TableCell>

                                                                            <TableCell className="table-cell-body" colSpan={2} align='right'>{(totalTax).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                                                        </TableRow>
                                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <TableCell className="table-cell-body" colSpan={6} />
                                                                            <TableCell className="table-cell-body" colSpan={4} sx={{ borderTop: '3px solid #68939F' }} />
                                                                        </TableRow>
                                                                        <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                                            <TableCell className="table-cell-body" colSpan={6} />
                                                                            <TableCell className="table-cell-body" colSpan={2}>
                                                                                <Typography sx={{ color: 'green', fontSize: '12px' }} fontWeight={600}>Net Amt Inc.Vat (฿)</Typography>
                                                                            </TableCell>
                                                                            <TableCell className="table-cell-body" colSpan={2} align='right'><span style={{ color: 'green' }}>{(productTotalAmount - totalDiscount + totalTax).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</span></TableCell>
                                                                        </TableRow>
                                                                        <TableCell className="table-cell-body" colSpan={10} sx={{ borderTop: '3px solid #68939F' }} />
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
            </TableContainer>
        </Grid>
    );
};

export default SalesOrderDetail;
