import React, { useEffect, useState } from "react";
import axios from 'axios';
import {
    Grid,
    Button,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Breadcrumbs,
    Link,
    IconButton,
    TableContainer,
    Paper,
    Alert,
    TablePagination,
    FormGroup,
    InputLabel,
    TextField,
    InputAdornment,
    Dialog,
    DialogTitle,
    DialogContent
} from "@mui/material";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import { styled } from "@mui/material/styles";
import { Visibility, VisibilityOff } from '@mui/icons-material';
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import SearchIcon from '@mui/icons-material/Search';
import OrderService from "../../../services/OrderService";
import moment from 'moment';
import Swal from "sweetalert2";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';
import CloseIcon from '@mui/icons-material/Close';



const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "14px",
        padding: "14px 16px"
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: '#f7f7f7',
        fontSize: "14px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
        padding: "7px 16px"
    },
}));


const PrintPackingList = () => {
    const dispatch = useDispatch();
    const [orderData, setOrderData] = useState([]);
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(20);
    const [search, setSearch] = useState("");
    const stepId = process.env.REACT_APP_STEP_CONFIRM_ORDER;

    let today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(today.getMonth() - 1);
    const [startDate, setStartDate] = useState(lastMonth);
    const [endDate, setEndDate] = useState(today);
    const [openRow, setOpenRow] = useState(null);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);


    const formatDate = (date) =>
        date.toLocaleDateString('en-GB').split('/').map((v, i) => i === 2 ? v : v.padStart(2, '0')).join('/');

    const formattedStartDate = startDate ? moment(startDate).format('YYYY-MM-DD') : null;
    const formattedEndDate = endDate ? moment(endDate).format('YYYY-MM-DD') : null;

    useEffect(() => {
        if (formattedStartDate && formattedEndDate) {
            const startDate = new Date(formattedStartDate);
            const endDate = new Date(formattedEndDate);

            if (startDate > endDate) {
                Swal.fire({
                    title: "Warning!",
                    text: "Start date must not be greater than end date!",
                    icon: "error"
                });

            }
        }
        getOrderPrintPacking(startDate, endDate, search);
    }, [startDate, endDate, search, pageNo, rowsPerPage]);



    const getOrderPrintPacking = async () => {
        dispatch(showLoading());

        try {
            const result = await OrderService.PrintPackingList(
                moment(startDate).format('YYYY-MM-DD'),
                moment(endDate).format('YYYY-MM-DD'),
                search,
                pageNo,
                rowsPerPage
            );

            setOrderData(result.data);
            setTotalCount(result.totalCount);

        } catch (error) {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        }

        dispatch(unLoading());
    };

    const handleDownloadPrintPacking = async (orderno) => {
        dispatch(showLoading());
        try {
            const response = await OrderService.downloadPackingReport(orderno);
            const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `PackingReport_${orderno}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Download failed:", error);
            alert("ไม่สามารถดาวน์โหลดเอกสารได้");
        }

        dispatch(unLoading());
    };


    const handlePreview = async (orderno) => {
        dispatch(showLoading());
        try {
            const response = await OrderService.previewPackingReport(orderno);
            const pdfBlob = new Blob([response.data], { type: "application/pdf" });
            const pdfUrl = URL.createObjectURL(pdfBlob);
            setPdfPreviewUrl(pdfUrl);
            setIsPreviewOpen(true);
        } catch (error) {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        }
        dispatch(unLoading());
    };
    const handleDownloadSummaryReport = async (orderno) => {
        dispatch(showLoading());
        try {
            const response = await OrderService.downloadSummaryReport(orderno);
            const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `SummaryReport_${orderno}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {

            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError("ไม่สามารถดาวน์โหลดเอกสารได้");
                return null;
            }
        }
        dispatch(unLoading());
    };
    const handleChangePage = (event, newPage) => {
        dispatch(showLoading());
        setPageNo(newPage);
        dispatch(unLoading());
    };

    const handleChangeRowsPerPage = (event) => {
        dispatch(showLoading());
        setRowsPerPage(parseInt(event.target.value, 10));
        setPageNo(0);
        dispatch(unLoading());
    };
    const handleSearch = (searchValue) => {
        setSearch(searchValue);
        setPageNo(0);
        getOrderPrintPacking(startDate, endDate, searchValue);
    };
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

    return (
        <Grid
            container
            sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
            alignItems="center"
            justifyContent="center"
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="#">
                        Manage Orders
                    </Link>
                    <Typography color="primary.main">พิมพ์เอกสารใบจัดสินค้า</Typography>
                </Breadcrumbs>



                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ padding: "1rem", marginTop: "4rem", minHeight: "70vh" }}
                >
                    <Typography
                        color="#2A3547"
                        fontWeight={600}
                        sx={{
                            fontSize: "18px",
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                        }}
                    >
                        พิมพ์เอกสารใบจัดสินค้า
                    </Typography>
                    <br></br>

                    <Grid container spacing={2} sx={{ marginBottom: 2, alignItems: 'flex-end' }}>
                        <Grid item xs={12} md={4}>
                            <FormGroup>
                                <InputLabel variant="subtitle1" sx={{ mb: 1 }}>Billing Date from</InputLabel>
                                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                    <DatePicker
                                        value={startDate}
                                        onChange={(newDate) => setStartDate(newDate)}
                                        renderInput={(params) => (
                                            <TextField {...params} size="small" fullWidth />
                                        )}
                                    />
                                </LocalizationProvider>
                            </FormGroup>
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <FormGroup>
                                <InputLabel variant="subtitle1" sx={{ mb: 1 }}>To</InputLabel>
                                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                    <DatePicker
                                        value={endDate}
                                        onChange={(newDate) => setEndDate(newDate)}
                                        renderInput={(params) => (
                                            <TextField {...params} size="small" fullWidth />
                                        )}
                                    />
                                </LocalizationProvider>
                            </FormGroup>
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <FormGroup>
                                <InputLabel variant="subtitle1" sx={{ mb: 1 }}>Search Data</InputLabel>
                                <TextField
                                    value={search}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    variant="outlined"

                                    fullWidth
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SearchIcon />
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </FormGroup>
                        </Grid>
                    </Grid>
                    <br></br>


                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="left">
                                    Preview
                                </StyledTableCell>
                                <StyledTableCell align="left">#</StyledTableCell>
                                <StyledTableCell align="center">Order No</StyledTableCell>
                                <StyledTableCell align="center">Sales Order</StyledTableCell>
                                <StyledTableCell align="right">Qty</StyledTableCell>

                                <StyledTableCell align="center">Billing Date</StyledTableCell>
                                <StyledTableCell align="center">SummaryReport</StyledTableCell>
                                <StyledTableCell align="center">PackingReport</StyledTableCell>

                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {orderData.length > 0 ? (
                                orderData.map((order, index) => {
                                    const sizeColorList = order.sizecolors?.split(',').map(item => item.trim());
                                    const isOpen = openRow === index;

                                    return (
                                        <React.Fragment key={order.orderNo}>
                                            <TableRow
                                                key={order.orderNo}
                                                sx={{
                                                    backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                                                    "&:last-child td, &:last-child th": { border: 0 }
                                                }}
                                            >
                                                <StyledTableCell>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => {
                                                            handlePreview(order.orderno);
                                                        }}
                                                        sx={{ color: '#68939F' }}
                                                    >
                                                        {isOpen ? <VisibilityOff /> : <Visibility />}
                                                    </IconButton>

                                                </StyledTableCell>


                                                <StyledTableCell align="left">{index + 1}</StyledTableCell>
                                                <StyledTableCell align="center">{order.orderno}</StyledTableCell>
                                                <StyledTableCell align="center">{order.salesorderno}</StyledTableCell>
                                                <StyledTableCell align="right">
                                                    {order.qty != null ? order.qty.toLocaleString() : ''}
                                                </StyledTableCell>

                                                <StyledTableCell align="center">
                                                    {formatDateTime(order.billingdate).formattedDate} {formatDateTime(order.billingdate).formattedTime}
                                                </StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => {

                                                            handleDownloadSummaryReport(order.orderno);
                                                        }}
                                                        sx={{
                                                            border: '2px solid #003F51',
                                                            color: '#003F51',
                                                            whiteSpace: 'nowrap',
                                                            boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
                                                            '&:hover': {
                                                                backgroundColor: '#003F51',
                                                                color: 'white',
                                                                boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.3)',
                                                            },
                                                        }}
                                                    >
                                                        พิมพ์ใบสรุป
                                                    </Button>
                                                </StyledTableCell>

                                                <StyledTableCell align="center">
                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        onClick={() => {

                                                            handleDownloadPrintPacking(order.orderno);
                                                        }}

                                                        sx={{
                                                            backgroundColor: '#003F51',
                                                            color: 'white',
                                                            whiteSpace: 'nowrap'
                                                        }}
                                                    >
                                                        พิมพ์ใบจัดสินค้า
                                                    </Button>
                                                </StyledTableCell>

                                            </TableRow>

                                        </React.Fragment>
                                    );
                                })
                            ) : (
                                <TableRow>
                                    <StyledTableCell colSpan={9}>
                                        <Alert severity="warning">Order Not Found.</Alert>
                                    </StyledTableCell>
                                </TableRow>
                            )}

                        </TableBody>
                    </Table>


                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={totalCount}
                        rowsPerPage={rowsPerPage}
                        page={pageNo}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                    <Dialog
                        open={isPreviewOpen}
                        onClose={() => setIsPreviewOpen(false)}
                        maxWidth="lg"
                        fullWidth
                    >
                        <DialogTitle sx={{ m: 0, p: 2 }}>

                            <IconButton
                                aria-label="close"
                                onClick={() => setIsPreviewOpen(false)}
                                sx={{
                                    position: 'absolute',
                                    right: 8,
                                    top: 8,
                                    color: (theme) => theme.palette.grey[500],
                                }}
                            >
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent dividers>
                            {pdfPreviewUrl ? (
                                <iframe
                                    title="Packing Preview"
                                    src={pdfPreviewUrl}
                                    width="100%"
                                    height="600px"
                                    style={{ border: 'none' }}
                                />
                            ) : (
                                <Typography>ไม่พบข้อมูล PDF</Typography>
                            )}
                        </DialogContent>
                    </Dialog>

                </TableContainer>
            </Grid>
        </Grid>
    )
}

export default PrintPackingList;