import {
    Grid,
    Box,
    Button,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    TextField,
    Breadcrumbs,
    TableContainer,
    Paper,
    FormGroup,
    InputLabel,
    Card,
    CardContent,
    CardMedia
} from "@mui/material";
import React, { useEffect, useState } from "react";
import DashboardService from "../../services/DashboardService";
import AlertService from "../../services/AlertService";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';
import { Search } from "@mui/icons-material";
import moment from 'moment';
import { PieChart } from '@mui/x-charts/PieChart';
import { styled } from '@mui/system';
import TableCell, { tableCellClasses } from "@mui/material/TableCell";

const colorMap = {
    10: "#68939F",
    20: "#E6B100",
    50: "#00A548",
    99: "#C60000",
};

const colorMapDiscount = {
    1: "#A1A1A1",
    2: "#A1A1A1",
    3: "#A1A1A1",
};

const stepTextMap = {
    10: "Total Order",
    20: "Received Order",
    50: "Completed",
    99: "Cancelled",
};

const stepTextMapDiscount = {
    1: "Discount 50%",
    2: "Discount 40%",
    3: "No Discount",
};

const ScrollContainer = styled('div')({
    display: 'flex',
    overflowX: 'auto',
    padding: '16px',
    gap: '16px',
});

const CardItem = styled(Card)({
    minWidth: '200px',
    maxWidth: '300px',
});

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#A1A1A1',
        color: theme.palette.common.white,
        fontSize: "16px",
        borderBottom: 'none',
    }
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState([]);
    const [orderDate, setOrderDate] = useState(null);
    const [orderEndDate, setOrderEndDate] = useState(null);
    const [product, setProduct] = useState([]);
    const [style, setStyle] = useState([]);
    const [sku, setSku] = useState([]);
    const [productType, setProductType] = useState([]);

    const discountData = [
        { id: 1, totalPrice: 35500, totalReqQty: 30 },
        { id: 2, totalPrice: 325000, totalReqQty: 200 },
        { id: 3, totalPrice: 4500, totalReqQty: 20 }
    ];

    const getDashboardData = async (orderDate, orderEndDate) => {
        const formattedOrderDate = orderDate ? moment(orderDate).format('YYYY-MM-DD') : null;
        const formattedOrderEndDate = orderEndDate ? moment(orderEndDate).format('YYYY-MM-DD') : null;

        try {
            const result = await DashboardService.getDashboard(formattedOrderDate, formattedOrderEndDate);
            console.log(result);
            setDashboardData(result);
        } catch (error) {
            if (error) {
                AlertService.showMessageError(error.message);
            }
        }
    };

    const getTotalProductType = async (orderDate, orderEndDate) => {
        const formattedOrderDate = orderDate ? moment(orderDate).format('YYYY-MM-DD') : null;
        const formattedOrderEndDate = orderEndDate ? moment(orderEndDate).format('YYYY-MM-DD') : null;

        try {
            const result = await DashboardService.getTotalProductType(formattedOrderDate, formattedOrderEndDate);
            console.log(result);
            const sortedProducts = result.sort((a, b) => b.totalPrice - a.totalPrice);
            setProductType(sortedProducts);
        } catch (error) {
            if (error) {
                AlertService.showMessageError(error.message);
            }
        }
    };

    const getTopProduct = async (orderDate, orderEndDate) => {
        const formattedOrderDate = orderDate ? moment(orderDate).format('YYYY-MM-DD') : null;
        const formattedOrderEndDate = orderEndDate ? moment(orderEndDate).format('YYYY-MM-DD') : null;

        try {
            const result = await DashboardService.getTopProduct(formattedOrderDate, formattedOrderEndDate);
            console.log(result);
            setProduct(result);
        } catch (error) {
            if (error) {
                AlertService.showMessageError(error.message);
            }
        }
    };

    const getTopStyle = async (orderDate, orderEndDate) => {
        const formattedOrderDate = orderDate ? moment(orderDate).format('YYYY-MM-DD') : null;
        const formattedOrderEndDate = orderEndDate ? moment(orderEndDate).format('YYYY-MM-DD') : null;

        try {
            const result = await DashboardService.getTopStyle(formattedOrderDate, formattedOrderEndDate);
            console.log(result);
            setStyle(result);
        } catch (error) {
            if (error) {
                AlertService.showMessageError(error.message);
            }
        }
    };

    const getTopSku = async (orderDate, orderEndDate) => {
        const formattedOrderDate = orderDate ? moment(orderDate).format('YYYY-MM-DD') : null;
        const formattedOrderEndDate = orderEndDate ? moment(orderEndDate).format('YYYY-MM-DD') : null;

        try {
            const result = await DashboardService.getTopSku(formattedOrderDate, formattedOrderEndDate);
            console.log(result);
            setSku(result);
        } catch (error) {
            if (error) {
                AlertService.showMessageError(error.message);
            }
        }
    };

    useEffect(() => {
        getDashboardData();
        getTopProduct();
        getTopStyle();
        getTopSku();
        getTotalProductType();
    }, [orderDate, orderEndDate]);

    const searchDate = () => {
        getTopProduct(orderDate, orderEndDate);
        getDashboardData(orderDate, orderEndDate);
        getTopStyle(orderDate, orderEndDate);
        getTopSku(orderDate, orderEndDate);
        getTotalProductType(orderDate, orderEndDate);
    };

    const calculateTotals = () => {
        let totalPrice = 0;
        let totalOrder = 0;
        let totalReqQty = 0;

        dashboardData.forEach(item => {
            if (item.stepId === 20 || item.stepId === 50) {
                totalPrice += item.totalPrice;
                totalOrder += item.totalOrder;
                totalReqQty += item.totalReqQty;
            }
        });

        return { totalPrice, totalOrder, totalReqQty };
    };

    const totals = calculateTotals();

    const enhancedDashboardData = [
        { stepId: 10, ...totals },
        ...dashboardData.filter(item => item.stepId !== 10)
    ];

    return (
        <Grid
            container
            lg={12}
            md={12}
            sm={12}
            xs={12}
            sx={{ marginTop: "2rem", backgroundColor:"#f5f5f5" }}
            alignItems="center"
            justifyContent="center"
        >
            <Grid item lg={10} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Typography color="primary.main">Dashboard</Typography>
                </Breadcrumbs>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ padding: "1rem", marginTop: "1rem" }}
                >
                    <Grid container spacing={2} mt={3}>
                        <Grid item xs={2} md={2}>
                            <Box p={2} component="form">
                                <FormGroup>
                                    <InputLabel id="label-select-date" variant="subtitle1">วันที่เริ่มต้น</InputLabel>
                                    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                        <DatePicker
                                            value={orderDate}
                                            onChange={(newValue) => setOrderDate(newValue)}
                                            renderInput={(params) => <TextField {...params} fullWidth />}
                                            maxDate={orderEndDate}
                                        />
                                    </LocalizationProvider>
                                </FormGroup>
                            </Box>
                        </Grid>

                        <Grid item xs={2} md={2}>
                            <Box p={2} component="form">
                                <FormGroup>
                                    <InputLabel id="label-select-date" variant="subtitle1">วันที่สิ้นสุด</InputLabel>
                                    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                                        <DatePicker
                                            value={orderEndDate}
                                            onChange={(newValue) => setOrderEndDate(newValue)}
                                            renderInput={(params) => <TextField {...params} fullWidth />}
                                            minDate={orderDate}
                                        />
                                    </LocalizationProvider>
                                </FormGroup>
                            </Box>
                        </Grid>
                        <Grid item xs={1} md={1}>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
                                <Button variant="contained" sx={{ width: '200px', height: '50px', borderRadius: "8px" }} onClick={searchDate}>
                                    <Search /> Search
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                    <Typography
                        color="#2A3547"
                        fontWeight={600}
                        sx={{
                            fontSize: "22px",
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                        }}
                    >
                        ภาพรวมทั้งหมด
                    </Typography>
                    <Grid container spacing={2}>
                        {enhancedDashboardData.map((item) => (
                            <Grid item xs={12} sm={6} md={3} key={item.stepId}>
                                <Box
                                    sx={{
                                        backgroundColor: colorMap[item.stepId],
                                        padding: "1rem",
                                        borderRadius: "8px",
                                        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                        color: "#FFFFFF",
                                    }}
                                >
                                    <Typography variant="h6" fontWeight={600}>
                                        {stepTextMap[item.stepId]}
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'right', alignItems: 'center', mt: 1 }}>
                                        <Typography variant="h3" sx={{ display: 'inline' }}>
                                            {item.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                        </Typography>
                                        <Typography variant="h7" sx={{ display: 'inline', ml: 1 }}>
                                            บาท
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                                        <Grid item xs={6}>
                                            <Typography variant="h4" fontWeight={600} sx={{ display: 'inline' }}>
                                                {item.totalOrder}
                                            </Typography>
                                            <Typography variant="h7" sx={{ display: 'inline', ml: 1 }}>
                                                Orders
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6} sx={{ textAlign: 'right', mt: 1 }}>
                                            <Typography variant="h4" fontWeight={600} sx={{ display: 'inline' }}>
                                                {item.totalReqQty}
                                            </Typography>
                                            <Typography variant="h7" sx={{ display: 'inline', ml: 1 }}>
                                                ชิ้น
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                    <br></br>
                    <Grid container spacing={2}>
                        {discountData.map((item) => (
                            <Grid item xs={12} sm={6} md={3} key={item.id}>
                                <Box
                                    sx={{
                                        backgroundColor: colorMapDiscount[item.id],
                                        padding: "1rem",
                                        borderRadius: "8px",
                                        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                        color: "#FFFFFF",
                                    }}
                                >
                                    <Typography variant="h6" fontWeight={600} >
                                        {stepTextMapDiscount[item.id]}
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'right', alignItems: 'center', mt: 1 }}>
                                        <Typography variant="h3" sx={{ display: 'inline' }}>
                                            {item.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                                        </Typography>
                                        <Typography variant="h7" sx={{ display: 'inline', ml: 1 }}>
                                            บาท
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={2} sx={{ alignItems: 'center', mt: 1 }}>
                                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Typography variant="h4" fontWeight={600} sx={{ display: 'inline' }}>
                                                {item.totalReqQty}
                                            </Typography>
                                            <Typography variant="h7" sx={{ display: 'inline', ml: 1 }}>
                                                ชิ้น
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                    <br></br>
                    <Typography
                        color="#2A3547"
                        fontWeight={600}
                        sx={{
                            fontSize: "22px",
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                        }}
                    >
                        ภาพรวมแยกตามผลิตภัณฑ์
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6} sm={6} md={6}>
                            <Box sx={{
                                backgroundColor: "#F5F5F5",
                                borderRadius: "8px",
                                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                color: "#FFFFFF",
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'flex-start',
                            }}>
                                <PieChart
                                    series={[
                                        {
                                            data: productType.map((item, index) => ({
                                                id: index,
                                                value: item.totalReqQty || 0,
                                                label: item.productTypeName,
                                            })),
                                            innerRadius: 100,
                                            outerRadius: 70,
                                        },
                                    ]}
                                    width={600}
                                    height={350}
                                    sx={{ margin: 0 }}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={6} sm={6} md={6}>
                            {productType.map((item, index) => (
                                <Box key={index} sx={{
                                    backgroundColor: "#F5F5F5",
                                    padding: "1rem",
                                    borderRadius: "8px",
                                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                    height: "50px",
                                    mb: 1,
                                    display: 'flex',
                                    alignItems: 'center'
                                }}>
                                    <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                                        <Grid item xs={4}>
                                            <Typography variant="h6" fontWeight={600} color="primary" sx={{ display: 'inline' }}>
                                                {item.productTypeName}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={4} sx={{ textAlign: 'center', mt: 1 }}>
                                            <Typography variant="h6" fontWeight={600} color="primary" sx={{ display: 'inline' }}>
                                                {item.totalReqQty || 0} ชิ้น
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={4} sx={{ textAlign: 'right', mt: 1 }}>
                                            <Typography variant="h6" fontWeight={600} color="primary" sx={{ display: 'inline' }}>
                                                {item.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')} บาท
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </Box>
                            ))}
                        </Grid>
                    </Grid>
                    <br></br>
                    <Typography
                        color="#2A3547"
                        fontWeight={600}
                        sx={{
                            fontSize: "22px",
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                        }}
                    >
                        Top 10 ผลิตภัณฑ์ขายดี
                    </Typography>
                    <ScrollContainer>
                        {product.map((pd, index) => (
                            <Box key={pd.no} sx={{
                                marginBottom: '2rem',
                                marginRight: '1rem',
                                textAlign: 'center',
                            }}>
                                <Box sx={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : '#68939F', // Gold, Silver, Bronze, Default
                                    color: '#fff',
                                    fontWeight: 'bold',
                                    marginBottom: '0.5rem'
                                }}>
                                    {pd.no}
                                </Box>
                                <CardItem sx={{
                                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                                    width: '250px'
                                }}>
                                    <CardMedia
                                        component="img"
                                        image={pd.filePath}
                                        alt={pd.style}
                                        sx={{
                                            objectFit: "scale-down",
                                            maxHeight: "200px",
                                            width: "100%"
                                        }}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "../assets/images/products/noimage.jpg";
                                        }}
                                    />
                                    <CardContent>
                                        <Typography variant="h6" fontWeight={600} color="primary">
                                            {pd.style} ({pd.colorCode})
                                        </Typography>
                                    </CardContent>
                                </CardItem>
                            </Box>
                        ))}
                    </ScrollContainer>

                    <Typography
                        color="#2A3547"
                        fontWeight={600}
                        sx={{
                            fontSize: "22px",
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                        }}
                    >
                        ภาพรวมแยกตาม Style และ SKU
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6} sm={6} md={6}>
                            <Box sx={{
                                backgroundColor: "#F5F5F5",
                                padding: "2rem",
                                borderRadius: "8px",
                                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                color: "#FFFFFF",
                            }}>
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
                                    Top 10 by Style
                                </Typography>
                                <Table aria-label="simple table">
                                    <TableHead>
                                        <TableRow>
                                            <StyledTableCell align="center">Rank</StyledTableCell>
                                            <StyledTableCell align="center">Style</StyledTableCell>
                                            <StyledTableCell align="right">Qty</StyledTableCell>
                                            <StyledTableCell align="right">Total</StyledTableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {style.map((st) => (
                                            <StyledTableRow key={st.no}>
                                                <TableCell align="center">{st.no}</TableCell>
                                                <TableCell align="center">
                                                    {st.style}
                                                </TableCell>
                                                <TableCell align="right">{st.totalReqQty}</TableCell>
                                                <TableCell align="right">{st.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                            </StyledTableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </Grid>
                        <Grid item xs={6} sm={6} md={6}>
                            <Box sx={{
                                backgroundColor: "#F5F5F5",
                                padding: "2rem",
                                borderRadius: "8px",
                                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                                color: "#FFFFFF",
                            }}>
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
                                    Top 10 by Sku
                                </Typography>
                                <Table aria-label="simple table">
                                    <TableHead>
                                        <TableRow>
                                            <StyledTableCell align="center">Rank</StyledTableCell>
                                            <StyledTableCell align="center">Style</StyledTableCell>
                                            <StyledTableCell align="center">Size</StyledTableCell>
                                            <StyledTableCell align="center">Color</StyledTableCell>
                                            <StyledTableCell align="right">Qty</StyledTableCell>
                                            <StyledTableCell align="right">Total</StyledTableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {sku.map((sku) => (
                                            <StyledTableRow key={sku.no}>
                                                <TableCell align="center">{sku.no}</TableCell>
                                                <TableCell align="center">
                                                    {sku.style}
                                                </TableCell>
                                                <TableCell align="center">{sku.cup}{sku.sizeSap}</TableCell>
                                                <TableCell align="center"> <div
                                                    style={{
                                                        display: "inline-block",
                                                        width: "12px",
                                                        height: "12px",
                                                        borderRadius: "50%",
                                                        backgroundColor: sku.hexColorCode,
                                                        marginRight: "8px",
                                                    }}
                                                ></div>({sku.color})</TableCell>
                                                <TableCell align="right">{sku.totalReqQty}</TableCell>
                                                <TableCell align="right">{sku.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</TableCell>
                                            </StyledTableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </Grid>
                    </Grid>
                </TableContainer>
            </Grid>
        </Grid>
    );
};

export default Dashboard;
