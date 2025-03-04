//25-02-2568
// import React, { useEffect, useState } from "react";
// import {
//   Grid,
//   Pagination,
//   Table,
//   TableHead,
//   TableRow,
//   TableBody,
//   Typography,
//   Breadcrumbs,
//   TableContainer,
//   Paper,
//   IconButton,
//   Checkbox,
//   TableCell,
//   styled,
//   Alert,
//   TextField,
//   FormGroup,
//   InputLabel,
//   MenuItem,
//   Select,
//   FormControl,
//   Button,
//   Tooltip,
//   Box
// } from "@mui/material";
// import FilePresentIcon from '@mui/icons-material/FilePresent';
// import { tableCellClasses } from "@mui/material/TableCell";
// import TrackStatusService from "../services/TrackStatusService";
// import AlertService from "../services/AlertService";
// import OrderService from "../services/OrderService";
// import { showLoading, unLoading } from "../redux/action/loadingAction";
// import { useDispatch } from "react-redux";
// import moment from 'moment';
// import Swal from "sweetalert2";
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { enGB } from 'date-fns/locale';

// const StyledTableCell = styled(TableCell)(({ theme }) => ({
//   [`&.${tableCellClasses.head}`]: {
//     fontWeight: "bold",
//     backgroundColor: "#68939F",
//     color: theme.palette.common.white,
//     fontSize: "15px",
//     borderBottom: "none",
//     padding: "3px"
//   },
// }));


// const StyledTableRow = styled(TableRow)(({ theme }) => ({
//   '&:nth-of-type(odd)': {
//     backgroundColor: theme.palette.action.hover, // สีเทาอ่อนสำหรับแถวคี่
//   },
//   '&:nth-of-type(even)': {
//     backgroundColor: theme.palette.common.white, // สีขาวสำหรับแถวคู่
//   },
//   '&:last-child td, &:last-child th': {
//     border: 0,
//   },
// }));


// const TrackStatus = () => {
//   const [filter, setFilter] = useState('All');
//   const [rows, setRows] = useState([]);
//   // const [searchOrderID, setSearchOrderID] = useState('');
//   // const [searchSalesOrder, setSearchSalesOrder] = useState('');
//   // const [customerId, setCustomerId] = useState('');
//   //const customerId = localStorage.getItem("id");
//  const [orderData, setOrderData] = useState([]);
//   const [pageNo, setPageNo] = useState(0);
//   const [total, setTotal] = useState(0);
//   const [search, setSearch] = useState("");
//   const [pageSize, setPageSize] = useState(20);

//   const [rowsPerPage, setRowsPerPage] = useState(20);
//     const [totalCount, setTotalCount] = useState(0);

//     const dispatch = useDispatch();

//   let today = new Date();
//   let oneMonthAgo = new Date();
//   oneMonthAgo.setMonth(today.getMonth() - 1);
//   const [startDate, setStartDate] = useState(oneMonthAgo);
//   const [endDate, setEndDate] = useState(today);

//   const [selectedStepId_group, setSelectedStepId_group] = useState('');

//   console.log("Date++++++++ ", startDate);
//   console.log("Date-------- ", endDate);

//   console.log("Start Date (API):", moment(startDate).format("YYYY-MM-DD"));
//   console.log("End Date (API):", moment(endDate).format("YYYY-MM-DD"));

//   const handlePageChange = (event, value) => {
//     setPageNo(value - 1);
//   }

//   const handlePageSizeChange = (event) => {
//     setPageSize(event.target.value);
//     setPageNo(0);
//   }

//   const handleSearch = (searchValue) => {
//     setSearch(searchValue);
//     setPageNo(0);
//   };

//   const totalPages = Math.ceil(total / pageSize);

//   const [filterId_group, setFilterId_group] = useState("");

//   const [stepIdGroupMap, setStepIdGroupMap] = useState({});
//   useEffect(() => {
//     const fetchStepIdGroups = async () => {
//         try {
//             const data = await TrackStatusService.getStepIdGroup();
          
//             const newStepIdGroupMap = data.reduce((acc, item) => {
//                 if (item.show_stepId_group === 1) {  // ถ้าต้องการแสดง
//                     acc[item.stepId_group_name] = item.stepId_group;
//                 }
//                 return acc;
//             }, {});

//             setStepIdGroupMap(newStepIdGroupMap);
//         } catch (error) {
//             console.error("Failed to fetch step ID groups", error);
//         }
//     };

//     fetchStepIdGroups();
// }, []);

// const handleFilterChange = (status) => {
//   setPageNo(0);
//   const newFilterIdGroup = status === "all" ? "" : status; // ใช้ค่า stepId_group โดยตรง
//   setFilterId_group(newFilterIdGroup);
// };
// // const handleFilterChange = (status) => {
// //   setPageNo(0);
// //   const newFilterIdGroup = status === 'all' ? '' : stepIdGroupMap[status] || "";
// //   setFilterId_group(newFilterIdGroup);
// // };

//   useEffect(() => {
//     fetchTrackStatusData(pageNo, pageSize, search, startDate, endDate, filterId_group);
//   }, [pageNo, pageSize, search, startDate, endDate, filterId_group]);


//   const fetchTrackStatusData = async (pageNo, pageSize, search, startDate, endDate, filterId_group) => {
//     console.log("startDate before: ", startDate);
//     console.log("endDate before: ", endDate);
//     try {
//       let response = await TrackStatusService.findByCustomerId(pageNo, pageSize, search, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'), filterId_group).catch((err) => {

//         console.log(err);
//     });
//       console.log("API Response:", response);
//       setRows(response?.trackStatusList || []);
//       setTotal(response?.total || 0);

//       console.log("total: ", response?.total);

//       console.log("startDate after: ", startDate);
//       console.log("endDate after: ", endDate);

//     } catch (error) {
//       console.error("Error fetching track status data:", error);
//     }
//   };


// //   useEffect(() => {
// //     getOrderData(pageNo, rowsPerPage);
// // }, [pageNo, rowsPerPage]);

// // const getOrderData = async (pageNo, rowsPerPage) => {
// //     dispatch(showLoading());
// //     let result = await OrderService.getOrderData(pageNo, rowsPerPage).catch((error) => {
// //         if (error) {
// //             AlertService.showMessageError(error.message);
// //             return;
// //         }
// //     });
// //     setOrderData(result.orderList);
// //     setTotalCount(result.total);
// //     dispatch(unLoading());
// // };

  

//   // useEffect(() => {
//   //   setPageNo(0);
//   // }, [search, startDate, endDate]);

//   const steps = [
//     { id_group: 10, text: 'Pending' },
//     { id_group: 20, text: 'Received' },
//     { id_group: 22, text: 'Confirm Order' },
//     { id_group: 24, text: 'Caculate Order' },
//     { id_group: 30, text: 'Create Billing' },
//     { id_group: 50, text: 'Approved' },
//     { id_group: 99, text: 'Cancel Order' },
//   ];

//   // const steps = [
//   //   { id: 10, text: 'Pending' },
//   //   { id: 20, text: 'Received' },
//   //   { id: 22, text: 'Confirm Order' },
//   //   { id: 24, text: 'Caculate Order' },
//   //   { id: 30, text: 'Create Sales Order' },
//   //   { id: 32, text: 'Create Delivery' },
//   //   { id: 35, text: 'Create Billing' },
//   //   { id: 38, text: 'Get Document Flow' },
//   //   { id: 50, text: 'Approved' },
//   //   { id: 99, text: 'Cancel Order' },
//   // ];

//   const isStepCompleted = (stepId_group, requiredStepId_group) => {
//     if (stepId_group === 99) {
//       return requiredStepId_group === 99; // ติ๊กถูกเฉพาะช่อง Cancel Order เมื่อ stepId_group = 99
//     }
//     return stepId_group >= requiredStepId_group;

//   }

//   const formattedStartDate = startDate ? moment(startDate).format('YYYY-MM-DD') : null;
//   const formattedEndDate = endDate ? moment(endDate).format('YYYY-MM-DD') : null;

//   useEffect(() => {
//     if (formattedStartDate && formattedEndDate) {
//       const startDate = new Date(formattedStartDate);
//       const endDate = new Date(formattedEndDate);

//       if (startDate > endDate) {
//         Swal.fire({
//           title: "Warning!",
//           text: "Start date must not be greater than end date!",
//           icon: "error"
//         });

//       }
//     }
//   }, [startDate, endDate]);

//   const filteredRows = rows.filter(row => {
//     //const stepId = stepIdGroupMap[filter]; // ดึงค่าที่แมปไว้
//     const stepId = filterId_group;
//     const matchesFilter = filterId_group === "" || row.stepId_group === stepId;
//     // const matchesFilter = filter === 'All' || row.stepId_group === stepId;
//     const matchesStartDate = moment(row.orderDate).format('YYYY-MM-DD') >= moment(startDate).format('YYYY-MM-DD');
//     const matchesEndDate = moment(row.orderDate).format('YYYY-MM-DD') <= moment(endDate).format('YYYY-MM-DD');

//     const matchesSearchData = search.trim() === '' ||
//       row.orderNo?.toLowerCase().includes(search.trim().toLowerCase()) ||
//       row.so?.toLowerCase().includes(search.trim().toLowerCase()) ||
//       row.do?.toLowerCase().includes(search.trim().toLowerCase()) ||
//       row.bo?.toLowerCase().includes(search.trim().toLowerCase());
//     // row.companyName?.toLowerCase().includes(search.trim().toLowerCase()) ||
//     // row.custName?.toLowerCase().includes(search.trim().toLowerCase());
//     //const matchesStepId_group = selectedStepId_group === '' || row.stepId_group === parseInt(selectedStepId_group, 10);
    
//     // const matchesSearchOrderID = searchOrderID === '' || row.orderNo.toLowerCase().includes(searchOrderID.toLowerCase());
//     // const matchesSearchSalesOrder = searchSalesOrder === '' || row.salesOrderNO.toLowerCase().includes(searchSalesOrder.toLowerCase());
//     if (matchesStartDate && matchesEndDate && matchesSearchData && matchesFilter) {
//       return rows;
//     } else return null;
//   });

//   const formatCurrency = (amount) => {
//     return Number(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
//   };

//   const formatDateTime = (dateString) => {
//     const date = new Date(dateString);

//     const formattedDate = date.toLocaleDateString('en-GB', {
//       day: '2-digit',
//       month: '2-digit',
//       year: 'numeric',
//     });

//     const formattedTime = date.toLocaleTimeString('th-TH', {
//       hour: '2-digit',
//       minute: '2-digit',
//       second: '2-digit',
//       hour12: false,
//     });

//     return {
//       formattedDate,
//       formattedTime: `${formattedTime}`,
//     };
//   };

//   return (
//     <Grid
//       container
//       sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
//       alignItems="center"
//       justifyContent="center"
//     >
//       <Grid item lg={11} md={12} sm={12} xs={12} p={1}>
//         <Breadcrumbs
//           aria-label="breadcrumb"
//           sx={{ color: "primary.main", padding: "1rem" }}
//         >
//           <Typography color="primary.main">Track Status</Typography>
//         </Breadcrumbs>

//         <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', ml: 5 }}>
//           <FormGroup>
//             <InputLabel id="label-select-date" variant="subtitle1">Order Date from</InputLabel>
//             <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
//               <DatePicker
//                 value={startDate}
//                 onChange={(newDate) => setStartDate(newDate)}
//                 renderInput={(params) => <TextField {...params} fullWidth />}
//                 sx={{ marginRight: '16px' }}
//               />
//             </LocalizationProvider>
//           </FormGroup>
//           <FormGroup>
//             <InputLabel id="label-select-date" variant="subtitle1">To</InputLabel>
//             <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
//               <DatePicker
//                 value={endDate}
//                 onChange={(newDate) => setEndDate(newDate)}
//                 renderInput={(params) => <TextField {...params} fullWidth />}
//               />
//             </LocalizationProvider>
//           </FormGroup>
//         </Box>
//         <Box p={1} sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ml: 5 }}>
//           <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 3 }}>
//             <FormControl variant="outlined" size="small" sx={{ width: '120px', mr: 1 }}>
//               <InputLabel>Items per page</InputLabel>
//               <Select
//                 label="Items per page"
//                 value={pageSize}
//                 onChange={handlePageSizeChange}
//               >
//                 <MenuItem value={20}>20</MenuItem>
//                 <MenuItem value={50}>50</MenuItem>
//                 <MenuItem value={100}>100</MenuItem>
//               </Select>
//             </FormControl>
//           </Box>
//           <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center'}}>
//             <FormControl variant="outlined" size="small" sx={{ width: '200px', mr: 2 }}>
//               <InputLabel id="stepId-select-label">Filter by Step</InputLabel>
//               {/*<Select
//                 labelId="stepId-select-label"
//                 value={filterId_group !== "" ? filterId_group : "all"}
//                 onChange={(e) => {
//                   handleFilterChange(e.target.value === "all" ? "" : e.target.value);
//                   setPageNo(0);
//                 }}
//                 label="Filter by Step"
//               >
//                 {/* กรณีเลือก All Steps */}
//                 {/*<MenuItem value="all">
//                   All Steps
//                 </MenuItem>
//                 {/* ตัวเลือกอื่นๆ จาก steps */}
//                 {/*{steps.map((step) => (
//                   <MenuItem key={step.id_group} value={step.id_group}>
//                     {step.text}
//                   </MenuItem>
//                 ))}
//               </Select>*/}
//               <Select
//   labelId="stepId-select-label"
//   value={filterId_group !== "" ? filterId_group : "all"}
//   onChange={(e) => {
//     handleFilterChange(e.target.value);
//   }}
//   label="Filter by Step"
// >
//   <MenuItem value="all">All Steps</MenuItem>
//   {steps.map((step) => (
//     <MenuItem key={step.id_group} value={step.id_group}>
//       {step.text}
//     </MenuItem>
//   ))}
// </Select>

//             </FormControl>
//             <TextField
//               label="Search Data"
//               value={search}
//               onChange={(e) => handleSearch(e.target.value)}
//               variant="outlined"
//             />
//             <Tooltip title='Export Excel File'>
//                <Button
//                         >
//                           <img width="48" height="48" src="https://img.icons8.com/color/48/export-excel.png" alt="export-excel"/>
                         
//                         </Button>
//             </Tooltip>
           
//           </Box>
//         </Box>

//         {/* <Box p={1} sx={{ display: 'flex', justifyContent: 'space-between' }}>
//           <TextField
//             label="Search Order ID"
//             value={searchOrderID}
//             onChange={(e) => setSearchOrderID(e.target.value)}
//             variant="outlined"
//           />
//           <TextField
//             label="Search Sales Order"
//             value={searchSalesOrder}
//             onChange={(e) => setSearchSalesOrder(e.target.value)}
//             variant="outlined"
//           />
//         </Box> */}

//         <Typography sx={{
//             color: "#003F51",
//             font: "normal 14px NotoSansThai",
//             display: 'flex', 
//             flexDirection: 'row', 
//             justifyContent: 'flex-end', 
//             alignItems: 'center',
//             mr: 3
//         }}>
//             Total order : {total}
//             <br></br>
//             <br></br>
            
//         </Typography>


//         <TableContainer
//           component={Paper}
//           elevation={1}
//           sx={{ padding: "1rem", marginTop: "1rem" }}
//         >
//           <Table aria-label="track status table">
//             <TableHead>
//               <TableRow>
//                 <StyledTableCell align="center">#</StyledTableCell>
//                 <StyledTableCell align="left">Order No</StyledTableCell>
//                 <StyledTableCell align="center">Order Date</StyledTableCell>
//                 <StyledTableCell align="center">Total (฿)</StyledTableCell>
//                 <StyledTableCell align="center">SAP DOC</StyledTableCell>
//                 <StyledTableCell align="center">Pending</StyledTableCell>
//                 <StyledTableCell align="center">Recieved</StyledTableCell>
//                 <StyledTableCell align="center">Confirm Order</StyledTableCell>
//                 <StyledTableCell align="center">Calculate Order</StyledTableCell>
//                 {/* <StyledTableCell align="center">Create Sales Order</StyledTableCell>
//                 <StyledTableCell align="center">Create Delivery</StyledTableCell> */}
//                 <StyledTableCell align="center">Create Billing</StyledTableCell>
//                 {/* <StyledTableCell align="center">Get Document Flow</StyledTableCell> */}
//                 <StyledTableCell align="center">Approved</StyledTableCell>
//                 <StyledTableCell align="center">Cancelled</StyledTableCell>
//                 <StyledTableCell align="center">Detail</StyledTableCell>
//                 <StyledTableCell align="center">Quotation</StyledTableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {filteredRows.length > 0 ? (
//                 filteredRows.map((row, index) => {
//                   const { formattedDate, formattedTime } = formatDateTime(row.orderDate);

//                   return (
//                     <StyledTableRow key={index}>
//                       {/* <TableCell align="center" sx={{ padding: "14px",fontSize: "14px" }}>{index + 1}</TableCell> */}
//                       <TableCell align="center" sx={{ padding: "14px",fontSize: "14px" }}>{(pageNo * pageSize) + (index + 1)}</TableCell>
//                       <TableCell align="left" sx={{ fontWeight: "bold", padding: "2px", fontSize: "14px" }}>{row.orderNo}</TableCell>
//                       <TableCell align="center" sx={{ padding: "7px", fontSize: "14px" }}>{formattedDate}<br></br>{formattedTime}</TableCell>
//                       <TableCell align="right" sx={{ padding: "7px", fontSize: "14px" }}>{formatCurrency(row.amount)}</TableCell>
//                       <TableCell align="left" sx={{ padding: "7px", fontSize: "14px" }}>
//                                                 <div>SO : {row.so || '-'}</div>
//                                                 <div>DO : {row.do || '-'}</div>
//                                                 <div>BO : {row.bo || '-'}</div>
                                              
//                       </TableCell>

//                       {steps.map(step => (
//                         <Tooltip title={row.custName} followCursor>
//                           <TableCell key={step.id_group} align="center" sx={{ padding: "7px"}}>
//                             <Checkbox
//                               checked={isStepCompleted(row.stepId_group, step.id_group)}
//                               sx={{
//                                 '&.Mui-checked': {
//                                   color: step.id_group === 99 ? 'red' : 'green',
//                                 },
//                               }}
//                               disabled
//                             >
//                               {step.text}
//                             </Checkbox>
//                           </TableCell>

//                         </Tooltip>
//                         // <TableCell key={step.id} align="center">
//                         //   <Checkbox
//                         //     checked={isStepCompleted(row.stepId, step.id)}
//                         //     sx={{
//                         //       '&.Mui-checked': {
//                         //         color: step.id === 99 ? 'red' : 'green',
//                         //       },
//                         //     }}
//                         //     disabled
//                         //   >
//                         //     {step.text}
//                         //   </Checkbox>
//                         // </TableCell>
//                       ))}
//                       <TableCell align="center">
//                         <Button
//                           sx={{
//                             width: '10px',
//                             height: '35px',
//                             color: "white",
//                             backgroundColor: "#E6B100",
//                             padding: "2px"
//                           }}
//                         href={`trackstatus/${row.orderNo}`}
//                         >
//                           <FilePresentIcon />
//                         </Button>
//                       </TableCell>
//                       <TableCell align="center">
//                         <Button
//                           sx={{
//                             width: '10px',
//                             height: '35px',
//                             color: "white",
//                             backgroundColor: "#A1A1A1",
//                             padding: "2px"
//                           }}
//                         //href={`history/${row.orderNo}`}
//                         >
//                           <FilePresentIcon />
//                         </Button>
//                       </TableCell>
//                     </StyledTableRow>
//                   );
//                 })
//               ) : (
//                 <Alert key="warning" variant="warning" className="text-center">
//                   Order Not Found.
//                 </Alert>
//               )}
//             </TableBody>
//           </Table>
//         </TableContainer>
//         <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, ml: 5 }}>
//           <Pagination
//             count={totalPages}
//             page={pageNo + 1}
//             onChange={handlePageChange}
//             color="primary"
//             sx={{ mr: 3 }}
//           />
//         </Box>
//       </Grid>
//     </Grid>
//   );
// };

// export default TrackStatus;


// //อันใหม่
// import React, { useEffect, useState } from "react";
// import {
//   Grid,
//   Table,
//   TableHead,
//   TableRow,
//   TableBody,
//   Typography,
//   Breadcrumbs,
//   TableContainer,
//   Paper,
//   IconButton,
//   Checkbox,
//   TableCell,
//   styled,
//   TextField,
//   Box
// } from "@mui/material";
// import { tableCellClasses } from "@mui/material/TableCell";
// import TrackStatusService from "../services/TrackStatusService";

// const StyledTableCell = styled(TableCell)(({ theme }) => ({
//   [`&.${tableCellClasses.head}`]: {
//     fontWeight: "bold",
//     backgroundColor: "#68939F",
//     color: theme.palette.common.white,
//     fontSize: "16px",
//     borderBottom: "none",
//   },
// }));

// const StyledTableRow = styled(TableRow)(({ theme }) => ({
//   '&:last-child td, &:last-child th': {
//     border: 0,
//   },
// }));

// const TrackStatus = () => {
//   const [empId, setEmpId] = useState("");
//   const [rows, setRows] = useState([]);
//   const [searchOrderID, setSearchOrderID] = useState('');
//   const [searchSalesOrder, setSearchSalesOrder] = useState('');
//   const [customerId, setcustomerId] = useState('');
//   //const customerId = localStorage.getItem("id");
//   console.log("Customer ID:", customerId);  // ตรวจสอบว่าดึงค่า customerId ได้หรือไม่
//   const [pageable, setpageable] = useState(0);
//   const [search, setsearch] = useState('');
//   const [companyCode, setcompanyCode] = useState('');

//   // useEffect(() => {
//   //   setcustomerId(localStorage.getItem("id"));
//   // }, []);

//   useEffect(() => {
//     setEmpId(localStorage.getItem("empId"));
// }, []);

//   // Fetch data from API
//   useEffect(() => {
//     fetchTrackStatusData();
//   }, [pageable, search, customerId, companyCode]);

//   const fetchTrackStatusData = async () => {
//     try {
//         let response = await TrackStatusService.findByCustomerId(
//       pageable,
//       search,
//       customerId,
//       companyCode);
//       setRows(response);
//     } catch (error) {
//         console.error("Error fetching track status data:", error);
//       }
//     };

//   // Filtering rows based on search
//   const filteredRows = rows.filter(row => {
//     const matchesSearchOrderID = searchOrderID === '' || row.orderID.toLowerCase().includes(searchOrderID.toLowerCase());
//     const matchesSearchSalesOrder = searchSalesOrder === '' || row.salesOrderNO.toLowerCase().includes(searchSalesOrder.toLowerCase());
//     return matchesSearchOrderID && matchesSearchSalesOrder;
//   });

//   return (
//     <Grid
//       container
//       sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
//       alignItems="center"
//       justifyContent="center"
//     >
//       <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
//         <Breadcrumbs
//           aria-label="breadcrumb"
//           sx={{ color: "primary.main", padding: "1rem" }}
//         >
//           <Typography color="primary.main">Track Status</Typography>
//         </Breadcrumbs>

//         <Box p={1} sx={{ display: 'flex', justifyContent: 'space-between' }}>
//           <TextField
//             label="Search Order ID"
//             value={searchOrderID}
//             onChange={(e) => setSearchOrderID(e.target.value)}
//             variant="outlined"
//           />
//           <TextField
//             label="Search Sales Order"
//             value={searchSalesOrder}
//             onChange={(e) => setSearchSalesOrder(e.target.value)}
//             variant="outlined"
//           />
//         </Box>

//         <TableContainer
//           component={Paper}
//           elevation={1}
//           sx={{ padding: "1rem", marginTop: "1rem" }}
//         >
//           <Table aria-label="track status table">
//             <TableHead>
//               <TableRow>
//                 <StyledTableCell align="center">#</StyledTableCell>
//                 <StyledTableCell align="center">Order ID</StyledTableCell>
//                 <StyledTableCell align="center">Date Created</StyledTableCell>
//                 <StyledTableCell align="center">Total</StyledTableCell>
//                 <StyledTableCell align="center">Sales Order NO.</StyledTableCell>
//                 <StyledTableCell align="center">Pending</StyledTableCell>
//                 <StyledTableCell align="center">Confirmed</StyledTableCell>
//                 <StyledTableCell align="center">Calculated Discount</StyledTableCell>
//                 <StyledTableCell align="center">Create Sales Order</StyledTableCell>
//                 <StyledTableCell align="center">Approved</StyledTableCell>
//                 <StyledTableCell align="center">Cancelled</StyledTableCell>
//                 <StyledTableCell align="center">Detail</StyledTableCell>
//                 <StyledTableCell align="center">Quotation</StyledTableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {filteredRows.map((row, index) => (
//                 <StyledTableRow key={row.orderID}>
//                   <StyledTableCell align="center">{index + 1}</StyledTableCell>
//                   <TableCell align="center">{row.orderID}</TableCell>
//                   <TableCell align="center">{row.dateCreated}</TableCell>
//                   <TableCell align="center">{row.total}</TableCell>
//                   <TableCell align="center">{row.salesOrderNO}</TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.pending === true} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.confirmed === true} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.calculated === true} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.createSales === true} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.approved === true} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.cancelled === true} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <IconButton aria-label="detail" color="error" />
//                   </TableCell>
//                   <TableCell align="center">
//                     <IconButton aria-label="quotation" color="success" />
//                   </TableCell>
//                 </StyledTableRow>
//               ))}
//             </TableBody>
//           </Table>
//         </TableContainer>
//       </Grid>
//     </Grid>
//   );
// };

// export default TrackStatus;





// public int getOrderCount(Integer cust_id, Integer companyId) {
//   String roleQuery = "SELECT ROLE FROM CM_MAS_CUSTOMERS WHERE CUSTOMER_ID = ?";
//   String customerCompanyIdQuery = "SELECT COMPANY_ID FROM CM_MAS_CUSTOMERS WHERE CUSTOMER_ID = ?";
//   String parentCompanyQuery = "SELECT COMPANY_ID FROM CM_MAS_COMPANY WHERE PARENT_COMPANY = ?";
//   String role = "";
//   String customerCompanyId = "";
  
//   List<String> parentCompanyList = new ArrayList<>();

//   try {
//       role = jdbcTemplate.queryForObject(roleQuery, new SingleColumnRowMapper<>(String.class), cust_id);
//       System.out.println("Role: " + role); // Debug log
//   } catch (DataAccessException e) {
//       System.out.println("Failed to fetch Role: " + e.getMessage());
//   }

//   try {
//       customerCompanyId = jdbcTemplate.queryForObject(customerCompanyIdQuery,
//               new SingleColumnRowMapper<>(String.class), cust_id);
//       System.out.println("Customer Company Id: " + customerCompanyId); // Debug log
//   } catch (DataAccessException e) {
//       System.out.println("Failed to fetch Customer Company Id: " + e.getMessage());
//   }

//   try {
//       parentCompanyList = jdbcTemplate.query(parentCompanyQuery, new SingleColumnRowMapper<>(String.class),
//               customerCompanyId);
//       System.out.println("Parent Company List: " + parentCompanyList); // Debug log
//   } catch (DataAccessException e) {
//       System.out.println("Failed to fetch Parent Company List: " + e.getMessage());
//   }

//   String sql;
//   List<Object> params = new ArrayList<>();
//   if ("Administrator".equals(role)) {
//       sql = "SELECT COUNT(ORDER_NO) AS ORDER_COUNT FROM ( "
//           + "SELECT DISTINCT H.ORDER_NO "
//           + "FROM CMY_DEMAND_ORDER_H H "
//           + "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
//           + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
//           + "INNER JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
//           + "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID "
//           + "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
//           + "INNER JOIN CM_MAS_PRODUCTS prod ON prod.PRODUCT_NAME = D.STYLE "
//           + "INNER JOIN CM_MAS_CUP_SIZES cz ON cz.PRODUCT_ID = prod.PRODUCT_ID AND cz.CUP = D.CUP AND cz.SIZE = D.SIZE "



//           + "GROUP BY H.ORDER_NO "
//           + ") AS A ";
//   } else if ("Moderator".equals(role)) {
//       // Generate a dynamic number of placeholders based on the size of parentCompanyList
//       String inClause = String.join(",", Collections.nCopies(parentCompanyList.size(), "?"));
//       sql = "SELECT COUNT(ORDER_NO) AS ORDER_COUNT FROM ( "
//           + "SELECT DISTINCT H.ORDER_NO "
//           + "FROM CMY_DEMAND_ORDER_H H "
//           + "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
//           + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
//           + "INNER JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
//           + "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID "
//           + "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
//           + "INNER JOIN CM_MAS_PRODUCTS prod ON prod.PRODUCT_NAME = D.STYLE "
//           + "INNER JOIN CM_MAS_CUP_SIZES cz ON cz.PRODUCT_ID = prod.PRODUCT_ID AND cz.CUP = D.CUP AND cz.SIZE = D.SIZE "
//           + "WHERE C.COMPANY_ID = ? OR C.COMPANY_ID IN (" + inClause + ") "
//           + "GROUP BY H.ORDER_NO "
//           + ") AS A ";
  
//       params.add(customerCompanyId);
//       params.addAll(parentCompanyList);
//   } else if ("Member".equals(role)) {
//       sql = "SELECT COUNT(ORDER_NO) AS ORDER_COUNT FROM ( "
//           + "SELECT DISTINCT H.ORDER_NO "
//           + "FROM CMY_DEMAND_ORDER_H H "
//           + "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
//           + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
//           + "INNER JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
//           + "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID "
//           + "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
//           + "INNER JOIN CM_MAS_PRODUCTS prod ON prod.PRODUCT_NAME = D.STYLE "
//           + "INNER JOIN CM_MAS_CUP_SIZES cz ON cz.PRODUCT_ID = prod.PRODUCT_ID AND cz.CUP = D.CUP AND cz.SIZE = D.SIZE "
//           + "WHERE C.COMPANY_ID = ? "
//           + "GROUP BY H.ORDER_NO "
//           + ") AS A ";
//       params.add(customerCompanyId);
//   } else {
//       return 0;
//   }

//   int orderCount = 0;
//   try {
//       orderCount = jdbcTemplate.queryForObject(sql, Integer.class, params.toArray());
//   } catch (DataAccessException e) {
//       System.out.println(e);
//   }

//   return orderCount;

// }


// public int getOrderCount(Integer cust_id, Integer companyId) {
//   String roleQuery = "SELECT ROLE FROM CM_MAS_CUSTOMERS WHERE CUSTOMER_ID = ?";
//   String customerCompanyIdQuery = "SELECT COMPANY_ID FROM CM_MAS_CUSTOMERS WHERE CUSTOMER_ID = ?";
//   String parentCompanyQuery = "SELECT COMPANY_ID FROM CM_MAS_COMPANY WHERE PARENT_COMPANY = ?";
//   String role = "";
//   String customerCompanyId = "";
  
//   List<String> parentCompanyList = new ArrayList<>();

//   try {
//       role = jdbcTemplate.queryForObject(roleQuery, new SingleColumnRowMapper<>(String.class), cust_id);
//       System.out.println("Role: " + role); // Debug log
//   } catch (DataAccessException e) {
//       System.out.println("Failed to fetch Role: " + e.getMessage());
//   }

//   try {
//       customerCompanyId = jdbcTemplate.queryForObject(customerCompanyIdQuery,
//               new SingleColumnRowMapper<>(String.class), cust_id);
//       System.out.println("Customer Company Id: " + customerCompanyId); // Debug log
//   } catch (DataAccessException e) {
//       System.out.println("Failed to fetch Customer Company Id: " + e.getMessage());
//   }

//   try {
//       parentCompanyList = jdbcTemplate.query(parentCompanyQuery, new SingleColumnRowMapper<>(String.class),
//               customerCompanyId);
//       System.out.println("Parent Company List: " + parentCompanyList); // Debug log
//   } catch (DataAccessException e) {
//       System.out.println("Failed to fetch Parent Company List: " + e.getMessage());
//   }

//   String sql;
  
//       sql = "SELECT COUNT(ORDER_NO) AS ORDER_COUNT FROM ( "
//           + "SELECT DISTINCT H.ORDER_NO "
//           + "FROM CMY_DEMAND_ORDER_H H "
//           + "LEFT JOIN CM_MAS_STEP S ON S.STEP_ID = H.STEP_ID "
//           + "LEFT JOIN CM_MAS_STEP_GROUP SG ON SG.STEP_ID_GROUP = S.STEP_ID_GROUP "
//           + "INNER JOIN CM_MAS_CUSTOMERS C ON C.CUSTOMER_ID = H.CUSTOMER_ID "
//           + "LEFT JOIN CM_MAS_COMPANY mc ON mc.COMPANY_ID = C.COMPANY_ID "
//           + "LEFT JOIN CMY_DEMAND_ORDER_D D ON D.ORDER_NO = H.ORDER_NO "
//           + "INNER JOIN CM_MAS_PRODUCTS prod ON prod.PRODUCT_NAME = D.STYLE "
//           + "INNER JOIN CM_MAS_CUP_SIZES cz ON cz.PRODUCT_ID = prod.PRODUCT_ID AND cz.CUP = D.CUP AND cz.SIZE = D.SIZE ";

//       List<Object> params = new ArrayList<>();

//       if ("Administrator".equals(role)) {
//         sql += "GROUP BY H.ORDER_NO "
//           + ") AS A ";

//       }else if ("Moderator".equals(role)) {
//         String inClause = String.join(",", Collections.nCopies(parentCompanyList.size(), "?"));
//         sql += "WHERE C.COMPANY_ID = ? OR C.COMPANY_ID IN (" + inClause + ") "
//           + "GROUP BY H.ORDER_NO "
//           + ") AS A ";
    
//         params.add(customerCompanyId);
//         params.addAll(parentCompanyList);

//   } else if ("Member".equals(role)) {
//       sql += "WHERE C.COMPANY_ID = ? "
//           + "GROUP BY H.ORDER_NO "
//           + ") AS A ";
//       params.add(customerCompanyId);
//   } else {
//       return 0;
//   }

//   int orderCount = 0;
//   try {
//       orderCount = jdbcTemplate.queryForObject(sql, Integer.class, params.toArray());
//   } catch (DataAccessException e) {
//       System.out.println(e);
//   }

//   return orderCount;

// }