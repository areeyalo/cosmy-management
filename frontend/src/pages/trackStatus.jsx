//อันใหม่
import React, { useEffect, useState } from "react";
import {
  Grid,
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
  TextField,
  Box
} from "@mui/material";
import { tableCellClasses } from "@mui/material/TableCell";
import TrackStatusService from "../services/TrackStatusService";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    fontWeight: "bold",
    backgroundColor: "#68939F",
    color: theme.palette.common.white,
    fontSize: "16px",
    borderBottom: "none",
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:last-child td, &:last-child th': {
    border: 0,
  },
}));

const TrackStatus = () => {
  const [rows, setRows] = useState([]);
  const [searchOrderID, setSearchOrderID] = useState('');
  const [searchSalesOrder, setSearchSalesOrder] = useState('');
  const [customerId, setcustomerId] = useState('');
  //const customerId = localStorage.getItem("id");
  console.log("Customer ID:", customerId);  // ตรวจสอบว่าดึงค่า customerId ได้หรือไม่
  const [pageable, setpageable] = useState(0);
  const [search, setsearch] = useState('');
  const [companyCode, setcompanyCode] = useState('');

  useEffect(() => {
    setcustomerId(localStorage.getItem("id"));
  }, []);

  // Fetch data from API
  useEffect(() => {
    fetchTrackStatusData();
  }, [pageable, search, customerId, companyCode]);

  const fetchTrackStatusData = async () => {
    try {
        let response = await TrackStatusService.findByCustomerId(
      pageable,
      search,
      customerId,
      companyCode);
      setRows(response);
    } catch (error) {
        console.error("Error fetching track status data:", error);
      }
    };

  // Filtering rows based on search
  const filteredRows = rows.filter(row => {
    const matchesSearchOrderID = searchOrderID === '' || row.orderID.toLowerCase().includes(searchOrderID.toLowerCase());
    const matchesSearchSalesOrder = searchSalesOrder === '' || row.salesOrderNO.toLowerCase().includes(searchSalesOrder.toLowerCase());
    return matchesSearchOrderID && matchesSearchSalesOrder;
  });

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
          <Typography color="primary.main">Track Status</Typography>
        </Breadcrumbs>

        <Box p={1} sx={{ display: 'flex', justifyContent: 'space-between' }}>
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
        </Box>

        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "1rem" }}
        >
          <Table aria-label="track status table">
            <TableHead>
              <TableRow>
                <StyledTableCell align="center">#</StyledTableCell>
                <StyledTableCell align="center">Order ID</StyledTableCell>
                <StyledTableCell align="center">Date Created</StyledTableCell>
                <StyledTableCell align="center">Total</StyledTableCell>
                <StyledTableCell align="center">Sales Order NO.</StyledTableCell>
                <StyledTableCell align="center">Pending</StyledTableCell>
                <StyledTableCell align="center">Confirmed</StyledTableCell>
                <StyledTableCell align="center">Calculated Discount</StyledTableCell>
                <StyledTableCell align="center">Create Sales Order</StyledTableCell>
                <StyledTableCell align="center">Approved</StyledTableCell>
                <StyledTableCell align="center">Cancelled</StyledTableCell>
                <StyledTableCell align="center">Detail</StyledTableCell>
                <StyledTableCell align="center">Quotation</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows.map((row, index) => (
                <StyledTableRow key={row.orderID}>
                  <StyledTableCell align="center">{index + 1}</StyledTableCell>
                  <TableCell align="center">{row.orderID}</TableCell>
                  <TableCell align="center">{row.dateCreated}</TableCell>
                  <TableCell align="center">{row.total}</TableCell>
                  <TableCell align="center">{row.salesOrderNO}</TableCell>
                  <TableCell align="center">
                    <Checkbox checked={row.pending === true} disabled />
                  </TableCell>
                  <TableCell align="center">
                    <Checkbox checked={row.confirmed === true} disabled />
                  </TableCell>
                  <TableCell align="center">
                    <Checkbox checked={row.calculated === true} disabled />
                  </TableCell>
                  <TableCell align="center">
                    <Checkbox checked={row.createSales === true} disabled />
                  </TableCell>
                  <TableCell align="center">
                    <Checkbox checked={row.approved === true} disabled />
                  </TableCell>
                  <TableCell align="center">
                    <Checkbox checked={row.cancelled === true} disabled />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton aria-label="detail" color="error" />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton aria-label="quotation" color="success" />
                  </TableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default TrackStatus;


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
//   const [rows, setRows] = useState([]);
//   const [searchOrderID, setSearchOrderID] = useState('');
//   const [searchSalesOrder, setSearchSalesOrder] = useState('');
//   const customerId = localStorage.getItem("id");

//   // Fetch data from API
//   useEffect(() => {
//     const fetchTrackStatusData = async () => {
//       try {
//         const response = await TrackStatusService.findByCustomerId(customerId);
//         const data = await response.json();
//         setRows(data); // Set data to rows
//       } catch (error) {
//         console.error("Error fetching track status data:", error);
//       }
//     };

//     fetchTrackStatusData();
//   }, [customerId]);

//   const filteredRows = rows.filter(row => {
//     const matchesSearchOrderID = searchOrderID === '' || row.orderNo.toLowerCase().includes(searchOrderID.toLowerCase());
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
//                     <Checkbox checked={row.pending === 1} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.confirmed === 1} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.calculated === 1} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.createSales === 1} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.approved === 1} disabled />
//                   </TableCell>
//                   <TableCell align="center">
//                     <Checkbox checked={row.cancelled === 1} disabled />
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
//   const [rows, setRows] = useState([]);
//   const [searchOrderID, setSearchOrderID] = useState('');
//   const [searchSalesOrder, setSearchSalesOrder] = useState('');
//   const [customerId, setCustomerId] = useState(null);  // เริ่มต้นด้วยค่า null
//   const [pageable, setPageable] = useState(0);
//   const [search, setSearch] = useState('');
//   const [companyCode, setCompanyCode] = useState('');

//   useEffect(() => {
//     const id = localStorage.getItem("id");
//     if (id) {
//         console.log("Customer ID from localStorage:", id);
//         setCustomerId(id);
//       } else {
//         console.log("Customer ID not found in localStorage");
//       }
//     setCustomerId(id);
//   }, []);  // ดึงค่า customerId เมื่อ component mount

//   useEffect(() => {
//     if (customerId) {  // ตรวจสอบว่า customerId มีค่าหรือไม่
//         console.log("Fetching data with Customer ID:", customerId);
//       fetchTrackStatusData();
//     }
//   }, [pageable, search, customerId, companyCode]); 

//   console.log("Customer ID:", customerId);    
//   const fetchTrackStatusData = async () => {
//     try {
//       const response = await TrackStatusService.findByCustomerId(
//         pageable,
//         search,
//         customerId,
//         companyCode
//       );
//       setRows(response);
//     } catch (error) {
//       console.error("Error fetching track status data:", error);
//     }
//   };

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
