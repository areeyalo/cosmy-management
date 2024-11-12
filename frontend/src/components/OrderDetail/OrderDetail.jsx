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
    Card
} from "@mui/material";

import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import DeleteIcon from '@mui/icons-material/Delete';
import Swal from "sweetalert2";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 12px NotoSansThai",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        borderBottom: 'none',
        paddingLeft: '16px',
        paddingRight: '16px',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "600 12px NotoSansThai",
        borderBottom: 'none',
        padding: "6px 16px"
    }
}));

const StyledTableCell2 = styled(TableCell)(() => ({
    [`&.${tableCellClasses.body}`]: {
        borderBottom: '3px solid #68939F',
    },
}));

const StyledTableCellLot = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        font: "600 12px NotoSansThai",
        backgroundColor: '#8da8b0',
        color: theme.palette.common.white,
        borderBottom: 'none',
        padding: '10px',
    },
    [`&.${tableCellClasses.body}`]: {
        font: "bold 12px NotoSansThai",
        backgroundColor: '#EEEEEE',
        padding: '10px',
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

const OrderDetail = (props) => {
    const [orderData, setOrderData] = useState(props.orderData);
    const [cartEdit, setCartEdit] = useState([]);
    const [customerId, setCustomerId] = useState("");
    const dispatch = useDispatch();
    const [collapseState, setCollapseState] = useState({});
    useEffect(() => {
        setOrderData(props.orderData);
    }, [props.orderData]);

    useEffect(() => {
        setCustomerId(localStorage.getItem("id"));
    });

    const handleToggleCollapse = (rowKey) => {
        setCollapseState((prevState) => ({
            ...prevState,
            [rowKey]: !prevState[rowKey]
        }));
    };
    return (
        <Grid item lg={12}>
            <TableContainer component={Card} sx={{
                border: "1rem solid transparent", height: 'calc(90vh)', overflowY: 'auto', position: "relative",
                boxSizing: "border-box"
            }}>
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
                                                                        colSpan={8}
                                                                    >
                                                                        <Collapse in={collapseState[`${productsIndex}-${detailIndex}-${itemIndex}`]} timeout="auto" unmountOnExit>
                                                                            <Box sx={{ margin: -2, mb: 1 }}>
                                                                                <Table aria-label="simple table" sx={{ mt: 2 }}>
                                                                                    <TableHead>
                                                                                        <TableRow sx={{ height: '15px' }}>
                                                                                            <StyledTableCellLot sx={{ width: '10%', textAlign: 'right' }}>Lot</StyledTableCellLot>
                                                                                            <StyledTableCellLot sx={{ width: '25%', textAlign: 'center' }}></StyledTableCellLot>
                                                                                            <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}>Stock</StyledTableCellLot>
                                                                                            <StyledTableCellLot sx={{ width: '15%', textAlign: 'right' }}></StyledTableCellLot>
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
            </TableContainer>
        </Grid>
    );
};


export default OrderDetail;
