import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    TextField,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    TablePagination,
} from "@mui/material";
import AlertService from "../../services/AlertService";
import CustomerService from "../../services/CustomerService";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import AddCustomer from "./AddCustomer";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import CustomerData from "./CustomerData";
import { useLocation } from 'react-router-dom';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "16px",
        borderBottom: 'none',
    }
}));

const Customer = () => {
    const [customerData, setCustomerData] = useState([]);
    const [empId, setEmpId] = useState("");

    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [searchQuery, setSearchQuery] = useState("");

    const dispatch = useDispatch();
    const location = useLocation();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        if (location.state?.refresh) {
            getCustomerData(pageNo, rowsPerPage, searchQuery, empId);
        }
    }, [location.state]);

    useEffect(() => {
        getCustomerData(pageNo, rowsPerPage, searchQuery,empId);
    }, [pageNo, rowsPerPage, searchQuery,empId]);

    const getCustomerData = async (pageNo, rowsPerPage, searchQuery) => {
        dispatch(showLoading());
        let result = await CustomerService.getCustomerData(pageNo, rowsPerPage, searchQuery).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                dispatch(unLoading());
                return;
            }
        });

        if (result) {
            setCustomerData(result.customerList || []); 
            setTotalCount(result.total || 0);           
            console.log(result);
        }

        dispatch(unLoading());
    };

    const handleChangePage = (event, newPage) => {
        setPageNo(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPageNo(0);
    };

    const handleSearch = (event) => {
        setSearchQuery(event.target.value);
    };

    return (
        <Grid
            container
            lg={12}
            md={12}
            sm={12}
            xs={12}
            sx={{ marginTop: "2rem", backgroundColor: "#f5f5f5"}}
            alignItems="center"
            justifyContent="center"
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "primary.main", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="#">
                        Settings
                    </Link>
                    <Typography color="primary.main">Customers</Typography>
                </Breadcrumbs>
                <AddCustomer />
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ padding: "1rem", marginTop: "1rem" }}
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
                        Manage Customers
                    </Typography>
                    <Typography
                        variant="subtitle"
                        sx={{
                            marginLeft: "1rem",
                            paddingBottom: "1rem",
                            marginTop: "1rem",
                            color: "#9b9b9b",
                        }}
                    >
                        จัดการข้อมูลลูกค้า
                    </Typography>
                    <Box display="flex" justifyContent="flex-end" mb={2}>
                        <TextField
                            label="Search"
                            variant="outlined"
                            margin="normal"
                            value={searchQuery}
                            onChange={handleSearch}
                            sx={{ width: '300px' }}
                        />
                    </Box>
                    <Table aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <StyledTableCell></StyledTableCell>
                                <StyledTableCell align="center">รหัสลูกค้า</StyledTableCell>
                                <StyledTableCell align="center">ชื่อ-สกุล</StyledTableCell>
                                <StyledTableCell align="center">Email</StyledTableCell>
                                <StyledTableCell align="center">บริษัท</StyledTableCell>
                                <StyledTableCell align="center">สถานะในระบบ</StyledTableCell>
                                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                <StyledTableCell align="center">ลบ</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                        {customerData.map((row, index) => {
                                return <CustomerData data={row} index={index} 
                                getCustomerData={getCustomerData} />;
                            })}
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
                </TableContainer>
            </Grid>
        </Grid>
    );
};

export default Customer;