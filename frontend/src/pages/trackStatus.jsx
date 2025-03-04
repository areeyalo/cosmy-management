import React, { useEffect, useState } from "react";
import {
  Grid,
  Pagination,
  Table,
  TableHead,
  TableRow,
  TableBody,
  Typography,
  Breadcrumbs,
  TableContainer,
  Paper,
  IconButton,
  Checkbox,
  TableCell,
  styled,
  Alert,
  TextField,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  FormControl,
  Button,
  Tooltip,
  Box
} from "@mui/material";
import FilePresentIcon from '@mui/icons-material/FilePresent';
import { tableCellClasses } from "@mui/material/TableCell";
import TrackStatusService from "../services/TrackStatusService";
import AlertService from "../services/AlertService";
import OrderService from "../services/OrderService";
import { showLoading, unLoading } from "../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import moment from 'moment';
import Swal from "sweetalert2";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    fontWeight: "bold",
    backgroundColor: "#68939F",
    color: theme.palette.common.white,
    fontSize: "15px",
    borderBottom: "none",
    padding: "3px"
  },
}));


const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover, // สีเทาอ่อนสำหรับแถวคี่
  },
  '&:nth-of-type(even)': {
    backgroundColor: theme.palette.common.white, // สีขาวสำหรับแถวคู่
  },
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));


const TrackStatus = () => {
  const [rows, setRows] = useState([]);
  // const [searchOrderID, setSearchOrderID] = useState('');
  // const [searchSalesOrder, setSearchSalesOrder] = useState('');
  // const [customerId, setCustomerId] = useState('');
  //const customerId = localStorage.getItem("id");
 const [orderData, setOrderData] = useState([]);
  const [pageNo, setPageNo] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(20);

  const [rowsPerPage, setRowsPerPage] = useState(20);
    const [totalCount, setTotalCount] = useState(0);

    const dispatch = useDispatch();

  let today = new Date();
  let oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);
  const [startDate, setStartDate] = useState(oneMonthAgo);
  const [endDate, setEndDate] = useState(today);

  const [selectedStepId_group, setSelectedStepId_group] = useState('');
  const [filterId_group, setFilterId_group] = useState("");

  const [stepIdGroupMap, setStepIdGroupMap] = useState({});
  const [filter, setFilter] = useState('all'); //คำว่า all ต้องตรงกับปุ่ม Filter by Step
  useEffect(() => {
    const fetchStepIdGroups = async () => {
        try {
            const data = await TrackStatusService.getStepIdGroup();
          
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

const handleFilterChange = (status) => {
  setFilter(status);
  setPageNo(0);
  const newFilterIdGroup = stepIdGroupMap[status] || "";
  setFilterId_group(newFilterIdGroup);
  
};


  const handlePageChange = (event, value) => {
    setPageNo(value - 1);
  }

  const handlePageSizeChange = (event) => {
    setPageSize(event.target.value);
    setPageNo(0);
  }

  const handleSearch = (searchValue) => {
    setSearch(searchValue);
    setPageNo(0);
  };

  const totalPages = Math.ceil(total / pageSize);

  useEffect(() => {
    console.log("Fetching data with filterId_group:", filterId_group); 
    fetchTrackStatusData(pageNo, pageSize, search, startDate, endDate, filterId_group);
  }, [pageNo, pageSize, search, startDate, endDate, filterId_group]);


  const fetchTrackStatusData = async (pageNo, pageSize, search, startDate, endDate, filterId_group) => {
    console.log("Fetching Data - Step ID:", filterId_group, "Page:", pageNo);
    console.log("startDate before: ", startDate);
    console.log("endDate before: ", endDate);
    try {
      let response = await TrackStatusService.findByCustomerId(pageNo, pageSize, search, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'), filterId_group).catch((err) => {

        console.log(err);
    });
      console.log("API Response:", response);
      setRows(response?.trackStatusList || []);
      setTotal(response?.total || 0);

      console.log("total: ", response?.total);

      console.log("startDate after: ", startDate);
      console.log("endDate after: ", endDate);

    } catch (error) {
      console.error("Error fetching track status data:", error);
    }
  };


//   useEffect(() => {
//     getOrderData(pageNo, rowsPerPage);
// }, [pageNo, rowsPerPage]);

// const getOrderData = async (pageNo, rowsPerPage) => {
//     dispatch(showLoading());
//     let result = await OrderService.getOrderData(pageNo, rowsPerPage).catch((error) => {
//         if (error) {
//             AlertService.showMessageError(error.message);
//             return;
//         }
//     });
//     setOrderData(result.orderList);
//     setTotalCount(result.total);
//     dispatch(unLoading());
// };

 
  const steps = [
    { id_group: 10, text: 'Pending' },
    { id_group: 20, text: 'Received' },
    { id_group: 22, text: 'Confirm Order' },
    { id_group: 24, text: 'Caculate Order' },
    { id_group: 30, text: 'Create Billing' },
    { id_group: 50, text: 'Approved' },
    { id_group: 99, text: 'Cancel Order' },
  ];

  const isStepCompleted = (stepId_group, requiredStepId_group) => {
    if (stepId_group === 99) {
      return requiredStepId_group === 99; // ติ๊กถูกเฉพาะช่อง Cancel Order เมื่อ stepId_group = 99
    }
    return stepId_group >= requiredStepId_group;

  }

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
  }, [startDate, endDate]);

  // const filteredRows = rows.filter(row => {
  //   const stepId = stepIdGroupMap[filter]; // ดึงค่าที่แมปไว้
  //   const matchesFilter = filter === 'All' || row.stepId_group === stepId;
  //   const matchesStartDate = moment(row.orderDate).format('YYYY-MM-DD') >= moment(startDate).format('YYYY-MM-DD');
  //   const matchesEndDate = moment(row.orderDate).format('YYYY-MM-DD') <= moment(endDate).format('YYYY-MM-DD');

  //   const matchesSearchData = search.trim() === '' ||
  //     row.orderNo?.toLowerCase().includes(search.trim().toLowerCase()) ||
  //     row.so?.toLowerCase().includes(search.trim().toLowerCase()) ||
  //     row.do?.toLowerCase().includes(search.trim().toLowerCase()) ||
  //     row.bo?.toLowerCase().includes(search.trim().toLowerCase());
  //   // row.companyName?.toLowerCase().includes(search.trim().toLowerCase()) ||
  //   // row.custName?.toLowerCase().includes(search.trim().toLowerCase());
  //   const matchesStepId_group = selectedStepId_group === '' || row.stepId_group === parseInt(selectedStepId_group, 10);
  //   // const matchesSearchOrderID = searchOrderID === '' || row.orderNo.toLowerCase().includes(searchOrderID.toLowerCase());
  //   // const matchesSearchSalesOrder = searchSalesOrder === '' || row.salesOrderNO.toLowerCase().includes(searchSalesOrder.toLowerCase());
  //   if (matchesStartDate && matchesEndDate && matchesSearchData && matchesFilter) {
  //     return rows;
  //   } else return null;
  // });

  const filteredRows = rows.filter(row => {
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

  const formatCurrency = (amount) => {
    return Number(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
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
      formattedTime: `${formattedTime}`,
    };
  };

  return (
    <Grid
      container
      sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
      alignItems="center"
      justifyContent="center"
    >
      <Grid item lg={11} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Typography color="primary.main">Track Status</Typography>
        </Breadcrumbs>

        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', ml: 5 }}>
          <FormGroup>
            <InputLabel id="label-select-date" variant="subtitle1">Order Date from</InputLabel>
            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
              <DatePicker
                value={startDate}
                onChange={(newDate) => setStartDate(newDate)}
                renderInput={(params) => <TextField {...params} fullWidth />}
                sx={{ marginRight: '16px' }}
              />
            </LocalizationProvider>
          </FormGroup>
          <FormGroup>
            <InputLabel id="label-select-date" variant="subtitle1">To</InputLabel>
            <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
              <DatePicker
                value={endDate}
                onChange={(newDate) => setEndDate(newDate)}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </LocalizationProvider>
          </FormGroup>
        </Box>
        <Box p={1} sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ml: 5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 3 }}>
            <FormControl variant="outlined" size="small" sx={{ width: '120px', mr: 1 }}>
              <InputLabel>Items per page</InputLabel>
              <Select
                label="Items per page"
                value={pageSize}
                onChange={handlePageSizeChange}
              >
                <MenuItem value={20}>20</MenuItem>
                <MenuItem value={50}>50</MenuItem>
                <MenuItem value={100}>100</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center'}}>
            {/* <FormControl variant="outlined" size="small" sx={{ width: '200px', mr: 2 }}>
              <InputLabel id="stepId-select-label">Filter by Step</InputLabel>
              <Select
                labelId="stepId-select-label"
                value={selectedStepId_group !== "" ? selectedStepId_group : "all"}
                onChange={(e) => {
                  setSelectedStepId_group(e.target.value === "all" ? "" : e.target.value);
                  setPageNo(0);
                }}
                label="Filter by Step"
              >
                {/* กรณีเลือก All Steps */}
                {/*<MenuItem value="all">
                  All Steps
                </MenuItem>
                {/* ตัวเลือกอื่นๆ จาก steps */}
                {/*{steps.map((step) => (
                  <MenuItem key={step.id_group} value={step.id_group}>
                    {step.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl> */}

<FormControl variant="outlined" size="small" sx={{ width: '200px', mr: 2 }}>
  <InputLabel id="stepId-select-label">Filter by Step</InputLabel>
  <Select
    labelId="stepId-select-label"
    value={filter !== "" ? filter : "all"} 
    onChange={(e) => handleFilterChange(e.target.value === "all" ? "" : e.target.value)}
    label="Filter by Step"
  >
    <MenuItem value="all">All Steps</MenuItem>
    {/* แสดง stepId_group จากฐานข้อมูล */}
    {Object.entries(stepIdGroupMap).map(([stepName, stepId]) => (
      <MenuItem key={stepId} value={stepName}>
        {stepName}
      </MenuItem>
    ))}
  </Select>
</FormControl>

            <TextField
              label="Search Data"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              variant="outlined"
            />
            <Tooltip title='Export Excel File'>
               <Button
                        >
                          <img width="48" height="48" src="https://img.icons8.com/color/48/export-excel.png" alt="export-excel"/>
                         
                        </Button>
            </Tooltip>
           
          </Box>
        </Box>

        {/* <Box p={1} sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <TextField
            label="Search Order ID"
            value={searchOrderID}
            onChange={(e) => setSearchOrderID(e.target.value)}
            variant="outlined"
          />
          <TextField
            label="Search Sales Order"
            value={searchSalesOrder}
            onChange={(e) => setSearchSalesOrder(e.target.value)}
            variant="outlined"
          />
        </Box> */}

        <Typography sx={{
            color: "#003F51",
            font: "normal 14px NotoSansThai",
            display: 'flex', 
            flexDirection: 'row', 
            justifyContent: 'flex-end', 
            alignItems: 'center',
            mr: 3
        }}>
            Total order : {total}
            <br></br>
            <br></br>
            
        </Typography>


        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "1rem" }}
        >
          <Table aria-label="track status table">
            <TableHead>
              <TableRow>
                <StyledTableCell align="center">#</StyledTableCell>
                <StyledTableCell align="left">Order No</StyledTableCell>
                <StyledTableCell align="center">Order Date</StyledTableCell>
                <StyledTableCell align="center">Total (฿)</StyledTableCell>
                <StyledTableCell align="center">SAP DOC</StyledTableCell>
                {/* <StyledTableCell align="center">Pending</StyledTableCell>
                <StyledTableCell align="center">Recieved</StyledTableCell>
                <StyledTableCell align="center">Confirm Order</StyledTableCell>
                <StyledTableCell align="center">Calculate Order</StyledTableCell>
                <StyledTableCell align="center">Create Billing</StyledTableCell>
                <StyledTableCell align="center">Approved</StyledTableCell>
                <StyledTableCell align="center">Cancelled</StyledTableCell> */}
                {Object.entries(stepIdGroupMap).map(([stepName, stepId]) => (
                  <StyledTableCell key={stepId} align="center">
                    {stepName}
                  </StyledTableCell>
                ))}
                <StyledTableCell align="center">Detail</StyledTableCell>
                <StyledTableCell align="center">Quotation</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows.length > 0 ? (
                filteredRows.map((row, index) => {
                  const { formattedDate, formattedTime } = formatDateTime(row.orderDate);

                  return (
                    <StyledTableRow key={index}>
                      {/* <TableCell align="center" sx={{ padding: "14px",fontSize: "14px" }}>{index + 1}</TableCell> */}
                      <TableCell align="center" sx={{ padding: "14px",fontSize: "14px" }}>{(pageNo * pageSize) + (index + 1)}</TableCell>
                      <TableCell align="left" sx={{ fontWeight: "bold", padding: "2px", fontSize: "14px" }}>{row.orderNo}</TableCell>
                      <TableCell align="center" sx={{ padding: "7px", fontSize: "14px" }}>{formattedDate}<br></br>{formattedTime}</TableCell>
                      <TableCell align="right" sx={{ padding: "7px", fontSize: "14px" }}>{formatCurrency(row.amount)}</TableCell>
                      <TableCell align="left" sx={{ padding: "7px", fontSize: "14px" }}>
                                                <div>SO : {row.so || '-'}</div>
                                                <div>DO : {row.do || '-'}</div>
                                                <div>BO : {row.bo || '-'}</div>
                                              
                      </TableCell>

                      {steps.map(step => (
                        <Tooltip title={row.custName} followCursor>
                          <TableCell key={step.id_group} align="center" sx={{ padding: "7px"}}>
                            <Checkbox
                              checked={isStepCompleted(row.stepId_group, step.id_group)}
                              sx={{
                                '&.Mui-checked': {
                                  color: step.id_group === 99 ? 'red' : 'green',
                                },
                              }}
                              disabled
                            >
                              {step.text}
                            </Checkbox>
                          </TableCell>

                        </Tooltip>
                        // <TableCell key={step.id} align="center">
                        //   <Checkbox
                        //     checked={isStepCompleted(row.stepId, step.id)}
                        //     sx={{
                        //       '&.Mui-checked': {
                        //         color: step.id === 99 ? 'red' : 'green',
                        //       },
                        //     }}
                        //     disabled
                        //   >
                        //     {step.text}
                        //   </Checkbox>
                        // </TableCell>
                      ))}
                      <TableCell align="center">
                        <Button
                          sx={{
                            width: '10px',
                            height: '35px',
                            color: "white",
                            backgroundColor: "#E6B100",
                            padding: "2px"
                          }}
                        href={`trackstatus/detail/${row.orderNo}`}
                        >
                          <FilePresentIcon />
                        </Button>
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          sx={{
                            width: '10px',
                            height: '35px',
                            color: "white",
                            backgroundColor: "#A1A1A1",
                            padding: "2px"
                          }}
                        //href={`history/${row.orderNo}`}
                        >
                          <FilePresentIcon />
                        </Button>
                      </TableCell>
                    </StyledTableRow>
                  );
                })
              ) : (
                <Alert key="warning" variant="warning" className="text-center">
                  Order Not Found.
                </Alert>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, ml: 5 }}>
          <Pagination
            count={totalPages}
            page={pageNo + 1}
            onChange={handlePageChange}
            color="primary"
            sx={{ mr: 3 }}
          />
        </Box>
      </Grid>
    </Grid>
  );
};

export default TrackStatus;
