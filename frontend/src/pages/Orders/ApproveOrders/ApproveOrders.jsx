//version ดูจาก quantity-chec
import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    Alert,
    TablePagination,
    Tooltip
} from "@mui/material";
import FilePresentIcon from '@mui/icons-material/FilePresent';
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import moment from 'moment';
import AlertService from "../../../services/AlertService";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import OrderService from "../../../services/OrderService";
import ApproveOrdersService from "../../../services/ApproveOrdersService";


const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "14px",
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: theme.palette.action.hover,
        fontSize: "12px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));
const StyledTableCellSales = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#68939F',
        color: theme.palette.common.white,
        fontSize: "14px",
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: theme.palette.action.hover,
        fontSize: "12px",
        borderBottom: 'none',
    },
}));


const ApproveOrders = () => {
    const [rows, setRows] = useState([]);
    const [pageNo, setPageNo] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);

    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState("");
    const [pageSize, setPageSize] = useState(20);

    const [filterId_group, setFilterId_group] = useState("");
    
    const [stepIdGroupMap, setStepIdGroupMap] = useState({});
    //const [filter, setFilter] = useState('all'); //คำว่า all ต้องตรงกับปุ่ม Filter by Step

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [empId, setEmpId] = useState("");
    const [orderData, setOrderData] = useState([]);
    const [listBusName, setListBusName] = useState([]);
    const [role, setRole] = useState("");
  
        const stepId = 50;

    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
        const storedListBusName = localStorage.getItem("listBusName");
        if (storedListBusName) {
            setListBusName(JSON.parse(storedListBusName));
        }
        setRole(localStorage.getItem("role"));
    }, []);

    console.log(role)
    useEffect(() => {
        if (listBusName.length > 0 && role == 'Business') {
        getOrderByBusNameData();
        }else{
        getOrderData()
        }
    }, [pageNo, rowsPerPage, listBusName]);

    const getOrderByBusNameData = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderByBusNameData(pageNo, rowsPerPage, stepId, listBusName).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result)
        setOrderData(result.orderList);
        setTotalCount(result.total);
        dispatch(unLoading());
    };

    const getOrderData = async () => {
        dispatch(showLoading());
        let result = await OrderService.getOrderData(stepId, pageNo, rowsPerPage).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        setOrderData(result.orderList);
        setTotalCount(result.total);
        dispatch(unLoading());
    };


    useEffect(() => {
        const fetchStepIdGroups = async () => {
            try {
                const data = await ApproveOrdersService.getStepIdGroup();
              
                const newStepIdGroupMap = data.reduce((acc, item) => {
                  acc[item.stepId_group_name] = item.stepId_group; // เก็บค่าทั้งหมด
                  return acc;
              }, {});
                setStepIdGroupMap(newStepIdGroupMap);
                console.log("Step ID Group Map:", newStepIdGroupMap);
            } catch (error) {
                console.error("Failed to fetch step ID groups", error);
            }
        };
    
        fetchStepIdGroups();
    }, []);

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

    const [filter, setFilter] = useState('ยังไม่อนุมัติ');

    

    const handleFilterChange = (status) => {
        setFilter(status);
        setPageNo(0);
        const newFilterIdGroup = stepIdGroupMap[status] || "";
        setFilterId_group(newFilterIdGroup);
        
      };

    const filteredRows = rows.filter(row => {
        console.log("Start Date:", moment(startDate).format('YYYY-MM-DD'));
        console.log("End Date:", moment(endDate).format('YYYY-MM-DD'));
        console.log("Row stepId_group:", row.stepId_group, "Filter ID:", filterId_group); 
        const matchesFilter = filterId_group === "" || row.stepId_group === parseInt(filterId_group, 10);
        const matchesStartDate = moment(row.orderDate).format('YYYY-MM-DD') >= moment(startDate).format('YYYY-MM-DD');
        const matchesEndDate = moment(row.orderDate).format('YYYY-MM-DD') <= moment(endDate).format('YYYY-MM-DD');
      
        const matchesSearchData = search.trim() === '' ||
          row.orderNo?.toLowerCase().includes(search.trim().toLowerCase()) ||
          row.so?.toLowerCase().includes(search.trim().toLowerCase()) ||
          row.do?.toLowerCase().includes(search.trim().toLowerCase()) ||
          row.bo?.toLowerCase().includes(search.trim().toLowerCase());
      
        return matchesStartDate && matchesEndDate && matchesSearchData && matchesFilter;
    });


    const getStatusProps = (stepId) => {
        switch (stepId) {
            case 35:
                return {
                    statusText: "ยังไม่อนุมัติ",
                    color: "#E6B100",
                };

        }
    };

    

    return (
        <Grid
            container
            lg={12}
            md={12}
            sm={12}
            xs={12}
            sx={{ marginTop: "2rem", backgroundColor: "#f5f5f5" }}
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
                    <Typography color="primary.main">อนุมัติออเดอร์</Typography>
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
                        หน้าจอเมนูสร้างใบรายการขาย
                    </Typography>
                    <br></br>
                   
                    <Table aria-label="simple table" >
                        <TableHead>
                            <TableRow>
                                <StyledTableCell align="left">#</StyledTableCell>
                                <StyledTableCell align="left">รหัสออเดอร์</StyledTableCell>
                                <StyledTableCell align="right">Req Qty</StyledTableCell>
                                <StyledTableCell align="right">Total Price (฿)</StyledTableCell>
                                <StyledTableCell align="center">Sale Order No.</StyledTableCell>
                                <StyledTableCell align="center">วันที่สร้างรายการ</StyledTableCell>
                                <StyledTableCell align="center">สถานะออเดอร์</StyledTableCell>
                                <StyledTableCell align="center">รายละเอียด</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            
                            {orderData.length > 0 ? (
                                orderData.map((order, index) => {
                                    const { formattedDate, formattedTime } = formatDateTime(order.orderDate);
    
                                    return (
                                        <TableRow
                                            key={order.orderNo}
                                            sx={{
                                                backgroundColor: index % 2 === 0 ? '#F5F5F5' : '#FFFFFF',
                                                "&:last-child td, &:last-child th": { border: 0 }
                                            }}
                                        >
                                            <StyledTableCell align="left">{index + 1}</StyledTableCell>
                                            <StyledTableCell align="left">{order.orderNo}</StyledTableCell>
                                            <StyledTableCell align="right">{order.reqQty}</StyledTableCell>
                                            <StyledTableCell align="right">{order.totalPrice.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}</StyledTableCell>
                                            
                                            <StyledTableCell align="center">
                                                No Data
                                            </StyledTableCell>
                                            <StyledTableCell align="center">
                                                <div>{formattedDate}</div>
                                                <div>{formattedTime}</div>
                                            </StyledTableCell>
                                            <StyledTableCell align="center">
                                                No Data
                                            </StyledTableCell>
                                            
                                            <StyledTableCell align="center">
                                                <Button
                                                    sx={{
                                                        color: "#E6B100",
                                                        '&:hover': {
                                                            color: "#FFC300"
                                                        }
                                                    }}
                                                    href={`approve-order/detail/${order.orderNo}`}
                                                >
                                                    <FilePresentIcon />
                                                </Button>
                                            </StyledTableCell>
                                        </TableRow>

                                    );
                                })
                            ) : (
                                <TableRow>
                                    <StyledTableCell colSpan={7}>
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
                </TableContainer>
            </Grid>
        </Grid>
    )
}

export default ApproveOrders;