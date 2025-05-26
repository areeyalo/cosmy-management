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

  const [orderData, setOrderData] = useState([]);
  const [pageNo, setPageNo] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(20);

  const [stepList, setStepList] = useState([]);

  const dispatch = useDispatch();

  let today = new Date();
  let oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);
  const [startDate, setStartDate] = useState(oneMonthAgo);
  const [endDate, setEndDate] = useState(today);
  const [stepOptions, setStepOptions] = useState([]);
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

        const newStepIdGroupMapList = {};
        const stepList = data.map(item => {
          newStepIdGroupMapList[item.stepId_group_name] = item.stepId_group;
          return {
            id_group: item.stepId_group,
            text: item.stepId_group_name,
          };
        });
        setStepOptions(stepList);
        console.log("Step ID Group Map:", newStepIdGroupMap);
        console.log("Step List: ", stepList);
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
    console.log("Filter label:", status, "Mapped Step ID:", newFilterIdGroup);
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
    
    dispatch(showLoading());

    try {
      let response = await TrackStatusService.findByCustomerId(pageNo, pageSize, search, moment(startDate).format('YYYY-MM-DD'), moment(endDate).format('YYYY-MM-DD'), filterId_group).catch((err) => {

        console.log(err);
      });
      console.log("API Response:", response);
      setRows(response?.trackStatusList || []);
      setTotal(response?.total || 0);

      console.log("total: ", response?.total);

      const allStepLists = (response?.trackStatusList || []).flatMap(item => item.stepList || []);
      console.log("All stepList DTOs:", allStepLists);
      setStepList(allStepLists);
      
    } catch (error) {
      console.error("Error fetching track status data:", error);
    }
    dispatch(unLoading());
  };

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

  const filteredRows = rows.filter(row => {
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

  const groupedFilteredRows = filteredRows.reduce((acc, row) => {
    // หา stepList ที่ match กับ order นี้
    const relatedSteps = stepList.filter(step => step.orderId === row.orderId);
  
    acc.push({
      ...row,
      stepIds: relatedSteps.map(step => ({
        step_id: step.step_id,
        name: step.name,
        surname: step.surname,
        time_stamp: step.time_stamp
      }))
    });
  
    return acc;
  }, []);

  // const formatCurrency = (amount) => {
  //   return Number(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  // };

  const formatCurrency = (amount) => {
    return Math.round(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
};

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มจาก 0
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return <>
      {day}/{month}/{year}
      <br />
      {hours}:{minutes}:{seconds}
    </>;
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

        {/* ดั้งเดิม คือ filter อยู่คนละบรรทัดกับ Order date*/}
        {/* <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center', ml: 5 }}>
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

          <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
            <FormControl variant="outlined" size="small" sx={{ width: '200px', mr: 2 }}>
              <InputLabel id="stepId-select-label">Filter by Step</InputLabel>
              <Select
                labelId="stepId-select-label"
                value={filter !== "" ? filter : "all"}
                onChange={(e) => handleFilterChange(e.target.value === "all" ? "" : e.target.value)}
                label="Filter by Step"
              >
                <MenuItem value="all">All Steps</MenuItem> */}
                {/* แสดง stepId_group จากฐานข้อมูล */}
                {/* {Object.entries(stepIdGroupMap).map(([stepName, stepId]) => (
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
                <img width="48" height="48" src="https://img.icons8.com/color/48/export-excel.png" alt="export-excel" />

              </Button>
            </Tooltip>

          </Box>
        </Box>


        <Typography sx={{
          color: "#003F51",
          font: "normal 18px NotoSansThai",
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          mr: 3
        }}>
          Total order : {total}
          <br></br>
          <br></br>

        </Typography> */}


        {/* filter อยู่บรรทัดเดียวกับ OrderDate และ Total order อยู่บรรทัดเดียวกับ Items per page */}
        <Box p={1} sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ml: 5 }}>
        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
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
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', mt:2.75 }}>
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
                <img width="48" height="48" src="https://img.icons8.com/color/48/export-excel.png" alt="export-excel" />

              </Button>
            </Tooltip>

          </Box>
          </Box>
        <Box p={1} sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ml: 5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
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

          <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', mt:1.75 }}>
            <Typography sx={{
          color: "#003F51",
          font: "normal 18px NotoSansThai",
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
          </Box>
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
                <StyledTableCell align="left">Order No</StyledTableCell>
                <StyledTableCell align="center">Order Date</StyledTableCell>
                <StyledTableCell align="center">Total (฿)</StyledTableCell>
                <StyledTableCell align="center">SAP DOC</StyledTableCell>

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

              {groupedFilteredRows.length > 0 ? (
                groupedFilteredRows.map((row, index) => {
                  const { formattedDate, formattedTime } = formatDateTime(row.orderDate);

                  return (
                    <StyledTableRow key={index}>
                      <TableCell align="center">{(pageNo * pageSize) + (index + 1)}</TableCell>
                      <TableCell align="left">{row.orderNo}</TableCell>
                      <TableCell align="center">{formattedDate}<br />{formattedTime}</TableCell>
                      <TableCell align="right">{formatCurrency(row.amount)}</TableCell>
                      <TableCell align="left">
                        <div>SO : {row.sales_No || '-'}</div>
                        <div>DO : {row.delivery_No || '-'}</div>
                        <div>BO : {row.billing_No || '-'}</div>
                      </TableCell>

{/* แบบดึงจาก log step data */}
                        {/*color: step.id_group === 99 ? 'red' : 'green',*/}
        {stepOptions.map(step => {
          const mappedStepIds = row.stepIds.map(data => ({
            ...data,
            step_id: [32, 35, 38].includes(Number(data.step_id)) ? 30 : Number(data.step_id),
          }));

          const stepInfo = mappedStepIds.filter(data => Number(data.step_id) === Number(step.id_group));
          const hasStep = stepInfo.length > 0;
          const hasCancelledStep = row.stepIds.some(data => Number(data.step_id) === 99);

          return (
            <TableCell key={step.id_group} align="center">
              <Tooltip
                title={
                  hasStep ? (
                    <Box>
                      {stepInfo.map((data, idx) => (
                        <Typography key={idx} align="center">
                          {data.name} {data.surname} <br /> {formatTimestamp(data.time_stamp)}
                        </Typography>
                      ))}
                    </Box>
                  ) : ''
                }
                followCursor
              >
                <span>
                  <Checkbox
                    checked={hasStep}
                    sx={{
                      '&.Mui-checked': {
                        color:
                          step.id_group === 99
                            ? 'red'
                            : hasCancelledStep
                            ? 'gray' // เปลี่ยนเป็นเทา ถ้าใน order มี cancelled
                            : 'green',
                      },
                    }}
                    disabled
                  />
                </span>
              </Tooltip>
            </TableCell>
          );
        })}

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
