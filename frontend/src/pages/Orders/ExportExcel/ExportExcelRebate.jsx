import React, { useEffect, useState } from "react";
import {
    Grid,
    Button,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    TableContainer,
    Breadcrumbs,
    Link,
    Paper,
    Alert,
    TablePagination,
    FormGroup,
    InputLabel,
    TextField,
    InputAdornment,
    Checkbox,
    Box,
} from "@mui/material";

import { useDispatch } from "react-redux";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import SearchIcon from '@mui/icons-material/Search';
import ExportService from "../../../services/ExportService";
import moment from 'moment';
import Swal from "sweetalert2";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import FileDownloadIcon from '@mui/icons-material/FileDownload';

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
        backgroundColor: '#F',
        fontSize: "14px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
        padding: "7px 16px"
    },
}));


const ExportExcelRebate = () => {
    const dispatch = useDispatch();
    const [orderData, setOrderData] = useState([]);
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(50);
    const [totalCount, setTotalCount] = useState(0);
    const [search, setSearch] = useState("");
    const stepId = process.env.REACT_APP_STEP_CONFIRM_ORDER;
    let today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(today.getMonth() - 1);
    const [startDate, setStartDate] = useState(lastMonth);
    const [endDate, setEndDate] = useState(today);
    const [selectedOrderNos, setSelectedOrderNos] = useState([]);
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
        getAllOrderNo(startDate, endDate, search);
    }, [startDate, endDate, search, pageNo, rowsPerPage]);


    const getAllOrderNo = async () => {
        dispatch(showLoading());
        const result = await ExportService.ExportOrderNoList(
            moment(startDate).format('YYYY-MM-DD'),
            moment(endDate).format('YYYY-MM-DD'),
            search,
            pageNo,
            rowsPerPage
        );
        setOrderData(result.data);
        setTotalCount(result.totalCount);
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
        getAllOrderNo(startDate, endDate, searchValue);
    };

    const handleCheckboxChange = (orderno) => {

        setSelectedOrderNos(prev =>
            prev.includes(orderno)
                ? prev.filter(id => id !== orderno)
                : [...prev, orderno]
        );
    };

    const handleSelectAllClick = (event) => {

        if (event.target.checked) {
            const allOrderNos = orderData.map((order) => order.orderno);
            setSelectedOrderNos(allOrderNos);
        } else {
            setSelectedOrderNos([]);
        }

    };

    const handleExportToExcel = async () => {
        dispatch(showLoading());
        const shownOrderNos = new Set();
        const shownSalesNumbersByOrder = {};
        const shownBillingNoByOrder = {};
        const shownDiscountRateByOrder = {};

        let currentOrderNo = null;

        let orderTotals = {
            total_cf_qty: 0,
            total_price_excvat: 0,
            total_price_incvat: 0,
            amount_excvat: 0,
            amount_incvat: 0,
            predisc10: 0,
        };

        const grandTotals = {
            total_cf_qty: 0,
            total_price_excvat: 0,
            total_price_incvat: 0,
            amount_excvat: 0,
            amount_incvat: 0,
            predisc10: 0,
        };

        let currentDiscountRate = null;
        let discountTotals = {
            total_cf_qty: 0,
            total_price_excvat: 0,
            total_price_incvat: 0,
            amount_excvat: 0,
            amount_incvat: 0,
            predisc10: 0,
        };

        const dataToExport = orderData.filter(order =>
            selectedOrderNos.includes(order.orderno)
        );
        const worksheetData = [];

        dataToExport.forEach(order => {
            const isFirstOrder = !shownOrderNos.has(order.orderno);

            if (isFirstOrder) {
                shownOrderNos.add(order.orderno);

                if (currentOrderNo) {
                    if (currentDiscountRate !== null) {
                        worksheetData.push({
                            billing_date: "",
                            orderno: "",
                            style: `Tot.Disc ${currentDiscountRate}%`,
                            qty: "",
                            excvat: "",
                            incvat: "",
                            discount: "",
                            sales_order: "",
                            billing_no: "",
                            amount_excvat: discountTotals.amount_excvat,
                            amount_incvat: discountTotals.amount_incvat,
                            predisc10: discountTotals.predisc10
                        });

                        discountTotals = {
                            total_cf_qty: 0,
                            total_price_excvat: 0,
                            total_price_incvat: 0,
                            amount_excvat: 0,
                            amount_incvat: 0,
                            predisc10: 0,
                        };
                    }
                    worksheetData.push({
                        billing_date: "",
                        orderno: "",
                        style: "Total",
                        qty: orderTotals.total_cf_qty,
                        excvat: orderTotals.total_price_excvat,
                        incvat: orderTotals.total_price_incvat,
                        discount: "",
                        sales_order: "",
                        billing_no: "",
                        amount_excvat: orderTotals.amount_excvat,
                        amount_incvat: orderTotals.amount_incvat,
                        predisc10: orderTotals.predisc10
                    });

                    orderTotals = {
                        total_cf_qty: 0,
                        total_price_excvat: 0,
                        total_price_incvat: 0,
                        amount_excvat: 0,
                        amount_incvat: 0,
                        predisc10: 0,
                    };
                }
                currentOrderNo = order.orderno;
                currentDiscountRate = order.discount_rate;
            }

            if (currentDiscountRate !== null && order.discount_rate !== currentDiscountRate) {
                worksheetData.push({
                    billing_date: "",
                    orderno: "",
                    style: `Tot.Disc ${currentDiscountRate}%`,
                    qty: "",
                    excvat: "",
                    incvat: "",
                    discount: "",
                    sales_order: "",
                    billing_no: "",
                    amount_excvat: discountTotals.amount_excvat,
                    amount_incvat: discountTotals.amount_incvat,
                    predisc10: discountTotals.predisc10
                });

                discountTotals = {
                    total_cf_qty: 0,
                    total_price_excvat: 0,
                    total_price_incvat: 0,
                    amount_excvat: 0,
                    amount_incvat: 0,
                    predisc10: 0,
                };
                currentDiscountRate = order.discount_rate;
            }

            if (!shownSalesNumbersByOrder[order.orderno]) shownSalesNumbersByOrder[order.orderno] = new Set();
            if (!shownBillingNoByOrder[order.orderno]) shownBillingNoByOrder[order.orderno] = new Set();
            if (!shownDiscountRateByOrder[order.orderno]) shownDiscountRateByOrder[order.orderno] = new Set();

            const isFirstSalesNumber = !shownSalesNumbersByOrder[order.orderno].has(order.sales_number);
            const isFirstBillingNo = !shownBillingNoByOrder[order.orderno].has(order.billing_no);
            const isFirstDiscountRate = !shownDiscountRateByOrder[order.orderno].has(order.discount_rate);

            if (isFirstSalesNumber) shownSalesNumbersByOrder[order.orderno].add(order.sales_number);
            if (isFirstBillingNo) shownBillingNoByOrder[order.orderno].add(order.billing_no);
            if (isFirstDiscountRate) shownDiscountRateByOrder[order.orderno].add(order.discount_rate);

            discountTotals.total_cf_qty += order.total_cf_qty || 0;
            discountTotals.total_price_excvat += order.total_price_excvat || 0;
            discountTotals.total_price_incvat += order.total_price_incvat || 0;
            discountTotals.amount_excvat += order.amount_excvat || 0;
            discountTotals.amount_incvat += order.amount_incvat || 0;

            discountTotals.predisc10 += order.predisc10 || 0;
            orderTotals.total_cf_qty += order.total_cf_qty || 0;
            orderTotals.total_price_excvat += order.total_price_excvat || 0;
            orderTotals.total_price_incvat += order.total_price_incvat || 0;
            orderTotals.amount_excvat += order.amount_excvat || 0;
            orderTotals.amount_incvat += order.amount_incvat || 0;
            orderTotals.predisc10 += order.predisc10 || 0;

            grandTotals.total_cf_qty += order.total_cf_qty || 0;
            grandTotals.total_price_excvat += order.total_price_excvat || 0;
            grandTotals.total_price_incvat += order.total_price_incvat || 0;
            grandTotals.amount_excvat += order.amount_excvat || 0;
            grandTotals.amount_incvat += order.amount_incvat || 0;
            grandTotals.predisc10 += order.predisc10 || 0;

            worksheetData.push({
                billing_date: isFirstOrder ? order.billing_date : "",
                orderno: isFirstOrder ? order.orderno : "",
                style: order.style,
                qty: order.total_cf_qty,
                excvat: order.total_price_excvat,
                incvat: order.total_price_incvat,
                discount: isFirstDiscountRate && order.discount_rate != null ? `${order.discount_rate}%` : "",
                sales_order: isFirstSalesNumber ? order.sales_number : "",
                billing_no: isFirstBillingNo ? order.billing_no : "",
                amount_excvat: order.amount_excvat,
                amount_incvat: order.amount_incvat,
                predisc10: order.predisc10
            });
        });
        if (currentDiscountRate !== null) {
            worksheetData.push({
                billing_date: "",
                orderno: "",
                style: `Tot.Disc ${currentDiscountRate}%`,
                qty: "",
                excvat: "",
                incvat: "",
                discount: "",
                sales_order: "",
                billing_no: "",
                amount_excvat: discountTotals.amount_excvat,
                amount_incvat: discountTotals.amount_incvat,
                predisc10: discountTotals.predisc10
            });
        }
        if (currentOrderNo) {
            worksheetData.push({
                billing_date: "",
                orderno: "",
                style: "Total",
                qty: orderTotals.total_cf_qty,
                excvat: orderTotals.total_price_excvat,
                incvat: orderTotals.total_price_incvat,
                discount: "",
                sales_order: "",
                billing_no: "",
                amount_excvat: orderTotals.amount_excvat,
                amount_incvat: orderTotals.amount_incvat,
                predisc10: orderTotals.predisc10
            });
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Orders");
        worksheet.columns = [
            { header: "ว/ด/ป", key: "billing_date", width: 15 },
            { header: "Order No", key: "orderno", width: 15 },
            { header: "รหัสสินค้า", key: "style", width: 15 },
            { header: "QTY", key: "qty", width: 10, style: { numFmt: "#,##0" } },
            { header: "Sales Amt.(Exc.Vat)", key: "excvat", width: 20, style: { numFmt: "#,##0.00" } },
            { header: "Sales Amt.(Inc.Vat)", key: "incvat", width: 20, style: { numFmt: "#,##0.00" } },
            { header: "Discount", key: "discount", width: 15 },
            { header: "Sales Order", key: "sales_order", width: 20 },
            { header: "Billing No", key: "billing_no", width: 20 },
            { header: "ราคาปลีก(Exc.Vat)", key: "amount_excvat", width: 20, style: { numFmt: "#,##0.00" } },
            { header: "ราคาปลีก(Inc.Vat)", key: "amount_incvat", width: 20, style: { numFmt: "#,##0.00" } },
            { header: "10%", key: "predisc10", width: 15, style: { numFmt: "#,##0.00" } }
        ];


        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell) => {
            cell.alignment = { vertical: "middle", horizontal: "center" };
            cell.font = { bold: true };
        });

        worksheetData.forEach(row => {
            const addedRow = worksheet.addRow(row);

            ["billing_date", "orderno", "style", "discount", "sales_order", "billing_no"].forEach(key => {
                addedRow.getCell(key).alignment = { horizontal: "center" };
            });

            if (row.style === "Total") {
                addedRow.eachCell(cell => {
                    cell.font = { bold: true };
                    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "D1EAF5" } };
                });
            }
            if (row.style.startsWith("Tot.Disc")) {
                addedRow.eachCell(cell => {
                    cell.font = { bold: true };
                    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF7CB" } };
                });
            }

        });

        const grandRow = worksheet.addRow({
            billing_date: "",
            orderno: "",
            style: "Total",
            qty: grandTotals.total_cf_qty,
            excvat: grandTotals.total_price_excvat,
            incvat: grandTotals.total_price_incvat,
            discount: "",
            sales_order: "",
            billing_no: "",
            amount_excvat: grandTotals.amount_excvat,
            amount_incvat: grandTotals.amount_incvat,
            predisc10: grandTotals.predisc10
        });

        grandRow.eachCell((cell, colNumber) => {
            cell.font = { bold: true, size: 14 };
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "CAE3CC" } };

            if (colNumber === 3) {

                cell.alignment = { vertical: "middle", horizontal: "center" };
            } else if ([4, 5, 6, 10, 11, 12].includes(colNumber)) {

                cell.alignment = { vertical: "middle", horizontal: "right" };
            } else {

                cell.alignment = { vertical: "middle", horizontal: "center" };
            }
        });

        worksheet.eachRow(row => {
            row.eachCell(cell => {
                cell.border = {
                    top: { style: "thin" },
                    left: { style: "thin" },
                    bottom: { style: "thin" },
                    right: { style: "thin" }
                };
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `Orders_${new Date().toISOString().slice(0, 10)}.xlsx`);
        dispatch(unLoading());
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
                    <Typography color="primary.main">พิมพ์เอกสารส่วนลด</Typography>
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
                        พิมพ์เอกสารส่วนลด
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

                    <Box sx={{ overflowX: "auto" }}>
                        <Table aria-label="simple table" >
                            <TableHead>
                                <TableRow>
                                    <StyledTableCell align="center" padding="checkbox">
                                        <Checkbox

                                            checked={orderData.length > 0 && selectedOrderNos.length === orderData.length}
                                            onChange={handleSelectAllClick}
                                            inputProps={{ 'aria-label': 'select all desserts' }}
                                        />
                                    </StyledTableCell>
                                    <StyledTableCell align="center">ว/ด/ป</StyledTableCell>
                                    <StyledTableCell align="center">Order No</StyledTableCell>
                                    <StyledTableCell align="center">รหัสสินค้า</StyledTableCell>
                                    <StyledTableCell align="center">QTY</StyledTableCell>
                                    <StyledTableCell align="center">Sales Amt.(Exc.Vat)</StyledTableCell>
                                    <StyledTableCell align="center">Sales Amt.(Inc.Vat)</StyledTableCell>
                                    <StyledTableCell align="center">Discount Rate</StyledTableCell>
                                    <StyledTableCell align="center">Sales Order </StyledTableCell>
                                    <StyledTableCell align="center">Billing No</StyledTableCell>
                                    <StyledTableCell align="center">ราคาปลีก(Exc.Vat)</StyledTableCell>
                                    <StyledTableCell align="center">ราคาปลีก(Inc.Vat)</StyledTableCell>
                                    <StyledTableCell align="center">10%</StyledTableCell>

                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orderData.length > 0 ? (
                                    (() => {
                                        const shownOrderNos = new Set();
                                        const shownSalesNumbersByOrder = {};
                                        const shownBillingNoByOrder = {};
                                        const shownDiscountRateByOrder = {};

                                        let currentOrderNo = null;

                                        let orderTotals = {
                                            total_cf_qty: 0,
                                            total_price_excvat: 0,
                                            total_price_incvat: 0,
                                            amount_excvat: 0,
                                            amount_incvat: 0,
                                            predisc10: 0,
                                        };

                                        const grandTotals = {
                                            total_cf_qty: 0,
                                            total_price_excvat: 0,
                                            total_price_incvat: 0,
                                            amount_excvat: 0,
                                            amount_incvat: 0,
                                            predisc10: 0,
                                        };


                                        let currentDiscountRate = null;
                                        let discountTotals = { amount_excvat: 0, amount_incvat: 0, predisc10: 0 };

                                        const rows = [];

                                        orderData.forEach((order, index) => {
                                            const isFirstOrder = !shownOrderNos.has(order.orderno);


                                            if (isFirstOrder) {
                                                shownOrderNos.add(order.orderno);


                                                if (currentDiscountRate !== null) {
                                                    rows.push(
                                                        <TableRow key={`${currentOrderNo}-disc-${currentDiscountRate}`} sx={{ backgroundColor: "#fafafa", fontWeight: "bold" }}>
                                                            <StyledTableCell align="center" colSpan={4}>Tot. Disc {currentDiscountRate}%</StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center">{discountTotals.amount_excvat.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center">{discountTotals.amount_incvat.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center">{discountTotals.predisc10.toLocaleString()}</StyledTableCell>
                                                        </TableRow>
                                                    );
                                                    discountTotals = { amount_excvat: 0, amount_incvat: 0, predisc10: 0 };
                                                    currentDiscountRate = null;
                                                }


                                                if (currentOrderNo) {
                                                    rows.push(
                                                        <TableRow key={`${currentOrderNo}-total`} sx={{ fontWeight: "bold", backgroundColor: "#f0f0f0" }}>
                                                            <StyledTableCell align="center" colSpan={4}>Total</StyledTableCell>
                                                            <StyledTableCell align="center">{orderTotals.total_cf_qty.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center">{orderTotals.total_price_excvat.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center">{orderTotals.total_price_incvat.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center"></StyledTableCell>
                                                            <StyledTableCell align="center">{orderTotals.amount_excvat.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center">{orderTotals.amount_incvat.toLocaleString()}</StyledTableCell>
                                                            <StyledTableCell align="center">{orderTotals.predisc10.toLocaleString()}</StyledTableCell>
                                                        </TableRow>
                                                    );
                                                    orderTotals = { total_cf_qty: 0, total_price_excvat: 0, total_price_incvat: 0, amount_excvat: 0, amount_incvat: 0, predisc10: 0 };
                                                }

                                                currentOrderNo = order.orderno;
                                                currentDiscountRate = order.discount_rate;
                                            }


                                            if (currentDiscountRate !== null && order.discount_rate !== currentDiscountRate) {
                                                rows.push(
                                                    <TableRow key={`${order.orderno}-disc-${currentDiscountRate}`} sx={{ backgroundColor: "#fafafa", fontWeight: "bold" }}>
                                                        <StyledTableCell align="center" colSpan={4}>Tot. Disc {currentDiscountRate}%</StyledTableCell>
                                                        <StyledTableCell align="center"></StyledTableCell>
                                                        <StyledTableCell align="center"></StyledTableCell>
                                                        <StyledTableCell align="center"></StyledTableCell>
                                                        <StyledTableCell align="center"></StyledTableCell>
                                                        <StyledTableCell align="center"></StyledTableCell>
                                                        <StyledTableCell align="center"></StyledTableCell>
                                                        <StyledTableCell align="center">{discountTotals.amount_excvat.toLocaleString()}</StyledTableCell>
                                                        <StyledTableCell align="center">{discountTotals.amount_incvat.toLocaleString()}</StyledTableCell>
                                                        <StyledTableCell align="center">{discountTotals.predisc10.toLocaleString()}</StyledTableCell>
                                                    </TableRow>
                                                );

                                                discountTotals = { amount_excvat: 0, amount_incvat: 0, predisc10: 0 };
                                                currentDiscountRate = order.discount_rate;
                                            }
                                            if (!shownSalesNumbersByOrder[order.orderno]) shownSalesNumbersByOrder[order.orderno] = new Set();
                                            if (!shownBillingNoByOrder[order.orderno]) shownBillingNoByOrder[order.orderno] = new Set();
                                            if (!shownDiscountRateByOrder[order.orderno]) shownDiscountRateByOrder[order.orderno] = new Set();

                                            const isFirstSalesNumber = !shownSalesNumbersByOrder[order.orderno].has(order.sales_number);
                                            const isFirstBillingNo = !shownBillingNoByOrder[order.orderno].has(order.billing_no);
                                            const isFirstDiscountRate = !shownDiscountRateByOrder[order.orderno].has(order.discount_rate);

                                            if (isFirstSalesNumber) shownSalesNumbersByOrder[order.orderno].add(order.sales_number);
                                            if (isFirstBillingNo) shownBillingNoByOrder[order.orderno].add(order.billing_no);
                                            if (isFirstDiscountRate) shownDiscountRateByOrder[order.orderno].add(order.discount_rate);

                                            // รวมยอด discount 
                                            discountTotals.amount_excvat += order.amount_excvat || 0;
                                            discountTotals.amount_incvat += order.amount_incvat || 0;
                                            discountTotals.predisc10 += order.predisc10 || 0;

                                            // รวมยอดต่อ order
                                            orderTotals.total_cf_qty += order.total_cf_qty || 0;
                                            orderTotals.total_price_excvat += order.total_price_excvat || 0;
                                            orderTotals.total_price_incvat += order.total_price_incvat || 0;
                                            orderTotals.amount_excvat += order.amount_excvat || 0;
                                            orderTotals.amount_incvat += order.amount_incvat || 0;
                                            orderTotals.predisc10 += order.predisc10 || 0;

                                            // รวม grand total
                                            grandTotals.total_cf_qty += order.total_cf_qty || 0;
                                            grandTotals.total_price_excvat += order.total_price_excvat || 0;
                                            grandTotals.total_price_incvat += order.total_price_incvat || 0;
                                            grandTotals.amount_excvat += order.amount_excvat || 0;
                                            grandTotals.amount_incvat += order.amount_incvat || 0;
                                            grandTotals.predisc10 += order.predisc10 || 0;

                                            rows.push(
                                                <TableRow key={`${order.orderno}-${index}`}>
                                                    <StyledTableCell align="center">
                                                        {isFirstOrder ? (
                                                            <Checkbox
                                                                checked={selectedOrderNos.includes(order.orderno)}
                                                                onChange={() => handleCheckboxChange(order.orderno)}
                                                            />
                                                        ) : null}
                                                    </StyledTableCell>
                                                    <StyledTableCell align="center">{isFirstOrder ? order.billing_date : ""}</StyledTableCell>
                                                    <StyledTableCell align="center">{isFirstOrder ? order.orderno : ""}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.style}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.total_cf_qty?.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.total_price_excvat?.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.total_price_incvat?.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{isFirstDiscountRate && order.discount_rate != null ? `${order.discount_rate}%` : ""}</StyledTableCell>
                                                    <StyledTableCell align="center">{isFirstSalesNumber ? order.sales_number : ""}</StyledTableCell>
                                                    <StyledTableCell align="center">{isFirstBillingNo ? order.billing_no : ""}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.amount_excvat?.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.amount_incvat?.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{order.predisc10?.toLocaleString()}</StyledTableCell>
                                                </TableRow>
                                            );
                                        });

                                        // แสดง Tot.Disc ของ discount 
                                        if (currentDiscountRate !== null) {
                                            rows.push(
                                                <TableRow key={`${currentOrderNo}-disc-${currentDiscountRate}`} sx={{ backgroundColor: "#fafafa", fontWeight: "bold" }}>
                                                    <StyledTableCell align="center" colSpan={4}>Tot. Disc {currentDiscountRate}%</StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center">{discountTotals.amount_excvat.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{discountTotals.amount_incvat.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{discountTotals.predisc10.toLocaleString()}</StyledTableCell>
                                                </TableRow>
                                            );
                                        }

                                        // แสดง Total ของ orderno
                                        if (currentOrderNo) {
                                            rows.push(
                                                <TableRow key={`${currentOrderNo}-total`} sx={{ fontWeight: "bold", backgroundColor: "#f0f0f0" }}>
                                                    <StyledTableCell align="center" colSpan={4}>Total</StyledTableCell>
                                                    <StyledTableCell align="center">{orderTotals.total_cf_qty.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{orderTotals.total_price_excvat.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{orderTotals.total_price_incvat.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center"></StyledTableCell>
                                                    <StyledTableCell align="center">{orderTotals.amount_excvat.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{orderTotals.amount_incvat.toLocaleString()}</StyledTableCell>
                                                    <StyledTableCell align="center">{orderTotals.predisc10.toLocaleString()}</StyledTableCell>
                                                </TableRow>
                                            );
                                        }

                                        // Grand total
                                        rows.push(
                                            <TableRow key="grand-total" sx={{ fontWeight: "bold", fontSize: "1.2rem", backgroundColor: "#d0d0d0" }}>
                                                <StyledTableCell align="center" colSpan={4}>Total</StyledTableCell>
                                                <StyledTableCell align="center">{grandTotals.total_cf_qty.toLocaleString()}</StyledTableCell>
                                                <StyledTableCell align="center">{grandTotals.total_price_excvat.toLocaleString()}</StyledTableCell>
                                                <StyledTableCell align="center">{grandTotals.total_price_incvat.toLocaleString()}</StyledTableCell>
                                                <StyledTableCell align="center"></StyledTableCell>
                                                <StyledTableCell align="center"></StyledTableCell>
                                                <StyledTableCell align="center"></StyledTableCell>
                                                <StyledTableCell align="center">{grandTotals.amount_excvat.toLocaleString()}</StyledTableCell>
                                                <StyledTableCell align="center">{grandTotals.amount_incvat.toLocaleString()}</StyledTableCell>
                                                <StyledTableCell align="center">{grandTotals.predisc10.toLocaleString()}</StyledTableCell>
                                            </TableRow>
                                        );

                                        return rows;
                                    })()
                                ) : (
                                    <TableRow>
                                        <StyledTableCell colSpan={13}><Alert severity="warning">Order Not Found.</Alert></StyledTableCell>
                                    </TableRow>
                                )}
                            </TableBody>


                        </Table>
                    </Box>
                    <TablePagination
                        rowsPerPageOptions={[50, 100, 500, 1000]}
                        component="div"
                        count={totalCount}
                        rowsPerPage={rowsPerPage}
                        page={pageNo}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                    <br></br>
                    {orderData.length > 0 && (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <Button
                                variant="contained"
                                color="success"
                                onClick={handleExportToExcel}
                                disabled={selectedOrderNos.length === 0}
                                startIcon={<FileDownloadIcon />}
                            >
                                Export Excel
                            </Button>
                        </Box>
                    )}
                </TableContainer>
            </Grid>
        </Grid>
    )
}

export default ExportExcelRebate;