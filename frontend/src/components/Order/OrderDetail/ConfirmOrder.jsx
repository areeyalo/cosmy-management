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
    Tooltip,
    TableCell
} from "@mui/material";

import '../../Order/TableStyles.css';
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

const BusinessRole = ({ orderData }) => {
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
                    <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'right' }}>Req Qty / Stock Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Order Reserved</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>Req Qty Over</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>Storage G</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>

                {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
                    let productTotalReqQty = 0;
                    let productTotalStockQty = 0;
                    let productTotalReqOver = 0;

                    product.productDetails.forEach((detail) => {
                        detail.items.forEach((item) => {
                            productTotalReqQty += item.reqQty;
                            productTotalStockQty += item.stockQtyBgk5;
                            productTotalReqOver += item.overReqQty;
                        });
                    });

                    return (
                        <React.Fragment key={`${productsIndex}`}>
                            {product.productDetails.map((detail, detailIndex) => {
                                const totalStockItemsLength = detail.items.reduce((sum, item) => sum + item.stockItem.length, 0);
                                const itemCount = detail.items.length;
                                const adjustedStockItemsLength = (itemCount + totalStockItemsLength) / 2;

                                return (
                                    <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                        {detail.items.map((item, itemIndex) => {
                                            return (
                                                <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}`}>

                                                    <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}}`}>
                                                        <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                                            {itemIndex === 0 && (
                                                                <TableCell className="table-cell-body" rowSpan={itemCount + adjustedStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                    <CardMedia
                                                                        sx={{ width: 60, height: 60, margin: 'auto' }}
                                                                        component="img"
                                                                        image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../../../assets/images/products/noimage.jpg"}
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

                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})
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
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}> <span style={{ color: item.reqQty > (item.stockQtyBgk5 - item.orderReserved) ? 'red' : 'green' }}>
                                                                {item.reqQty}
                                                            </span> / {""}
                                                                {item.stockQtyBgk5}
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.orderReserved}</TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: item.overReqQty > 0 ? 'red' : 'inherit' }}>{item.overReqQty}</TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: '#E6B100' }}>{item.stockQtyG}</TableCell>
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
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '5%', textAlign: 'right' }}>Lot</TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '20%', textAlign: 'right' }}>Stock</TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            {item.stockItem.map((stock) => (
                                                                                <TableBody sx={{ height: '15px' }}>
                                                                                    <TableCell className="table-cell-lot-body" sx={{ textAlign: 'right' }}>{stock.lot}</TableCell>
                                                                                    <TableCell className="table-cell-lot-body" sx={{ textAlign: 'right', color: '#cb6040' }}>{stock.stockQtyBgk5}</TableCell>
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
                                            );
                                        })}
                                        <TableCell className="table-cell-line-body" colSpan={8} />
                                        {detailIndex === product.productDetails.length - 1 && (
                                            <>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={5} />
                                                    <TableCell className="table-cell-body" colSpan={2}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Req Qty</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{productTotalReqQty}</TableCell>
                                                </TableRow>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={5} />
                                                    <TableCell className="table-cell-body" colSpan={2}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Req Over</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: 'red' }}>{productTotalReqOver}</TableCell>
                                                </TableRow>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={5} />
                                                    <TableCell className="table-cell-body" colSpan={2}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Total Qty</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" align='right'> <span style={{ color: 'green' }}>{productTotalReqQty - productTotalReqOver}</span></TableCell>
                                                </TableRow>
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
    );
};

const AdminOrCenterRole = ({ orderData }) => {
    const formatDateTime = (dateString) => {
        const date = new Date(dateString);

        const formattedDate = date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });

        const formattedTime = date.toLocaleTimeString('th-TH', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        });

        return {
            formattedDate,
            formattedTime: `${formattedTime} `
        };
    };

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
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Style</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '5%', textAlign: 'center' }}>Color</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'center' }}>Size</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '20%', textAlign: 'right' }}>Req Qty / Stock Qty</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '15%', textAlign: 'right' }}>Order Reserved</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>Req Qty Over</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'right' }}>Storage G</TableCell>
                    <TableCell className="table-cell-head" sx={{ width: '5%', textAlign: 'center' }}>Status</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>

                {orderData && orderData.products && orderData.products.map((product, productsIndex) => {
                    let productTotalReqQty = 0;
                    let productTotalStockQty = 0;
                    let productTotalReqOver = 0;

                    product.productDetails.forEach((detail) => {
                        detail.items.forEach((item) => {
                            productTotalReqQty += item.reqQty;
                            productTotalStockQty += item.stockQtyBgk5;
                            productTotalReqOver += item.overReqQty;
                        });
                    });

                    return (
                        <React.Fragment key={`${productsIndex}`}>
                            {product.productDetails.map((detail, detailIndex) => {
                                const totalStockItemsLength = detail.items.reduce((sum, item) => sum + item.stockItem.length, 0);
                                const itemCount = detail.items.length;
                                const adjustedStockItemsLength = (itemCount + totalStockItemsLength) / 2;

                                return (
                                    <React.Fragment key={`${productsIndex}-${detailIndex}`}>
                                        {detail.items.map((item, itemIndex) => {
                                            const { formattedDate, formattedTime } = formatDateTime(item.checkStockOn);

                                            return (
                                                <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}`}>

                                                    <React.Fragment key={`${productsIndex}-${detailIndex}-${itemIndex}}`}>
                                                        <TableRow key={`${productsIndex}-${detailIndex}-${itemIndex}`}>
                                                            {itemIndex === 0 && (
                                                                <TableCell className="table-cell-body" rowSpan={itemCount + adjustedStockItemsLength} sx={{ textAlign: 'center' }}>
                                                                    <CardMedia
                                                                        sx={{ width: 60, height: 60, margin: 'auto' }}
                                                                        component="img"
                                                                        image={detail.filePath && detail.filePath.trim() !== "" ? detail.filePath : "../../../assets/images/products/noimage.jpg"}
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

                                                            <TableCell className="table-cell-head" sx={{ textAlign: 'right' }}>{item.cup}{item.size}({item.cupSap}{item.sizeSap})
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
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}> <span style={{ color: item.reqQty > (item.stockQtyBgk5 - item.orderReserved) ? 'red' : 'green' }}>
                                                                {item.reqQty}
                                                            </span> / {""}
                                                                {item.stockQtyBgk5}
                                                            </TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{item.orderReserved}</TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: item.overReqQty > 0 ? 'red' : 'inherit' }}>{item.overReqQty}</TableCell>
                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: '#E6B100' }}>{item.stockQtyG}</TableCell>

                                                            <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>
                                                                {item.checkStockBy ? (
                                                                    <Tooltip
                                                                        title={
                                                                            <>
                                                                                <div align="center">ยืนยันสินค้าเรียบร้อย</div>
                                                                                <div align="center">{item.checkStockBy}</div>
                                                                                <div align="center">{formattedDate}</div>
                                                                                <div align="center">{formattedTime}</div>
                                                                            </>
                                                                        }
                                                                        placement="bottom"
                                                                    >
                                                                        <CheckCircleIcon sx={{ color: 'green' }} />
                                                                    </Tooltip>
                                                                ) : (
                                                                    <Tooltip
                                                                        title={
                                                                            <>
                                                                                <div align="center">ยังไม่ยืนยันสินค้า</div>
                                                                            </>
                                                                        }
                                                                        placement="bottom"
                                                                    >
                                                                        <ErrorIcon sx={{ color: 'warning.main' }} />
                                                                    </Tooltip>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                        <TableRow>
                                                            <TableCell
                                                                style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                                                                colSpan={7}
                                                            >
                                                                <Collapse in={collapseState[`${productsIndex}-${detailIndex}-${itemIndex}`]} timeout="auto" unmountOnExit>
                                                                    <Box sx={{ margin: -2, mb: 1 }}>
                                                                        <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                                            <TableHead>
                                                                                <TableRow sx={{ height: '15px' }}>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '5%', textAlign: 'right' }}>Lot</TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}>Stock</TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '15%', textAlign: 'right' }}></TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                    <TableCell className="table-cell-lot-head" sx={{ width: '10%', textAlign: 'right' }}></TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            {item.stockItem.map((stock, stockIndex) => (
                                                                                <TableBody sx={{ height: '15px' }}>
                                                                                    <TableCell className="table-cell-lot-body" sx={{ textAlign: 'right' }}>{stock.lot}</TableCell>
                                                                                    <TableCell className="table-cell-lot-body"></TableCell>
                                                                                    <TableCell className="table-cell-lot-body" sx={{ textAlign: 'right', color: '#cb6040' }}>{stock.stockQtyBgk5}</TableCell>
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
                                            );
                                        })}
                                        <TableCell className="table-cell-line-body" colSpan={10} />
                                        {detailIndex === product.productDetails.length - 1 && (
                                            <>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={5} />
                                                    <TableCell className="table-cell-body" colSpan={2}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Req Qty</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" sx={{ textAlign: 'right' }}>{productTotalReqQty}</TableCell>
                                                </TableRow>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderBottom: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={5} />
                                                    <TableCell className="table-cell-body" colSpan={2}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Req Over</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" sx={{ textAlign: 'right', color: 'red' }}>{productTotalReqOver}</TableCell>
                                                </TableRow>
                                                <TableRow className="table-row" sx={{ backgroundColor: '#f0f0f0', borderTop: '3px solid #68939F' }}>
                                                    <TableCell className="table-cell-body" colSpan={5} />
                                                    <TableCell className="table-cell-body" colSpan={2}>
                                                        <Typography sx={{ color: '#254151', font: '600 14px NotoSansThai' }}>Total Qty</Typography>
                                                    </TableCell>
                                                    <TableCell className="table-cell-body" align='right'> <span style={{ color: 'green' }}>{productTotalReqQty - productTotalReqOver}</span></TableCell>
                                                </TableRow>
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
    );
};

const ConfirmOrderForRoles = ({ roleId, orderData }) => {
    switch (roleId) {
        case "1":
            return <AdminOrCenterRole orderData={orderData} />;
        case "2":
            return <BusinessRole orderData={orderData} />;
        case "3":
            return <AdminOrCenterRole orderData={orderData} />;
        default:
            return <Typography sx={{ color: 'red', font: '600 32px NotoSansThai', textAlign: 'center', mt: 15 }}>คุณไม่มีสิทธิใช้งานในเมนูนี้!</Typography>;
    }
};

const ConfirmOrder = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);
    const [roleId, setRoleId] = useState(props.roleId);

    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setRoleId(props.roleId);
    }, [props.roleId]);

    return (
        <Grid item lg={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(100vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box"
            }}>
                <ConfirmOrderForRoles roleId={roleId} orderData={orderData} />
            </TableContainer>
        </Grid>
    );
};


export default ConfirmOrder;
