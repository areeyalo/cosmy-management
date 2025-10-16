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
  Box,
  Link
} from "@mui/material";
import TrackStatusService from "../../services/TrackStatusService";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import moment from 'moment';
import Swal from "sweetalert2";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AlertService from "../../services/AlertService";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { enGB } from 'date-fns/locale';
import '../../components/Order/TableStyles.css';
import ApproveOrdersService from "../../services/ApproveOrdersService";
import { useTheme } from '@mui/material/styles';
import ErrorIcon from '@mui/icons-material/Error';
import DisabledByDefaultIcon from '@mui/icons-material/DisabledByDefault';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import AttachFileIcon from '@mui/icons-material/AttachFile';

const TrackStatus = () => {
  const [rows, setRows] = useState([]);
  const [pageNo, setPageNo] = useState(0);
  const [total, setTotal] = useState(0);
  const [totalSalesAmt, setTotalSalesAmt] = useState(0);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(20);

  const [stepList, setStepList] = useState([]);
  const theme = useTheme();
  const dispatch = useDispatch();

  let today = new Date();
  let oneMonthAgo = new Date();
  oneMonthAgo.setMonth(today.getMonth() - 1);
  const [startDate, setStartDate] = useState(oneMonthAgo);
  const [endDate, setEndDate] = useState(today);
  const [stepOptions, setStepOptions] = useState([]);
  const [filterId_group, setFilterId_group] = useState("");
  const [saleOrderMap, setSaleOrderMap] = useState([]);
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
      row.sales_No?.toLowerCase().includes(search.trim().toLowerCase()) ||
      row.delivery_No?.toLowerCase().includes(search.trim().toLowerCase()) ||
      row.billing_No?.toLowerCase().includes(search.trim().toLowerCase());

    return matchesStartDate && matchesEndDate && matchesSearchData && matchesFilter;
  });

  const groupedFilteredRows = filteredRows.reduce((acc, row) => {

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

  const formatCurrency = (amount) => {
    return Math.round(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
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

  useEffect(() => {
    const fetchSaleOrders = async () => {
      const map = {};

      await Promise.all(
        rows.map(async (order) => {
          try {
            const sale = await ApproveOrdersService.getSaleOrder(order.orderNo);
            map[order.orderNo] = sale;

            //console.log(sale)
          } catch (error) {
            console.error(`Error fetching sales order for ${order.orderNo}`, error);
            map[order.orderNo] = null;
          }
        })
      );
      setSaleOrderMap(map);

      let totalAmount = 0;
      for (const key in map) {
        const entries = map[key]; // ได้ array ของ sales ในแต่ละ order

        if (Array.isArray(entries)) {
          for (const entry of entries) {
            totalAmount += entry.totAmount || 0;
          }
        }
      }

      setTotalSalesAmt(totalAmount);

    };

    if (rows.length > 0) {
      fetchSaleOrders();
    }

  }, [rows]);

  const handleDownloadQuotationReport = async (orderno) => {
    dispatch(showLoading());
    try {
      const response = await TrackStatusService.downloadQuotationReport(orderno);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `QuotationReport_${orderno}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Download failed:", error);
      alert("ไม่สามารถดาวน์โหลดเอกสารได้");
    }
    dispatch(unLoading());
  };
  const handleDownloadQuotationReportNoItem = async (orderno) => {
    dispatch(showLoading());
    try {
      const response = await TrackStatusService.downloadQuotationReportNoItem(orderno);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `QuotationReport_${orderno}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Download failed:", error);
      alert("ไม่สามารถดาวน์โหลดเอกสารได้");
    }
    dispatch(unLoading());
  };

  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ marginTop: "2rem" }}
      alignItems="center"
      justifyContent="center"
      backgroundColor="#f5f5f5"
    >
      <Grid item lg={11} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Link underline="hover" color="inherit" href="#">
            Manage Orders
          </Link>
          <Typography color="primary.main">ติดตามสถานะ</Typography>
        </Breadcrumbs>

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
            Track Status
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
            เมนูติดตามสถานะ
          </Typography>
          <br></br> <br></br>
          <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ml: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'center' }}>
              <FormGroup>
                <InputLabel id="label-select-date" variant="subtitle1">Order Date from</InputLabel>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                  <DatePicker
                    value={startDate}
                    onChange={(newDate) => setStartDate(newDate)}
                    renderInput={(params) => <TextField {...params} fullWidth />}
                    sx={{ marginRight: '16px' }} />
                </LocalizationProvider>
              </FormGroup>
              <FormGroup>
                <InputLabel id="label-select-date" variant="subtitle1">To</InputLabel>
                <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={enGB}>
                  <DatePicker
                    value={endDate}
                    onChange={(newDate) => setEndDate(newDate)}
                    renderInput={(params) => <TextField {...params} fullWidth />} />
                </LocalizationProvider>
              </FormGroup>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', mt: 2.75 }}>
              <FormControl variant="outlined" size="medium" sx={{ width: '200px', mr: 2 }}>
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
                size="medium" sx={{ width: '200px', mr: 2 }}
                label="Search Order No"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                variant="outlined" />
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ml: 2, mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
              <FormControl variant="outlined" size="medium" sx={{ width: '150px', mr: 1 }}>
                <InputLabel>Items per page</InputLabel>
                <Select
                  label="Items per page"
                  value={pageSize} r
                  onChange={handlePageSizeChange}
                >
                  <MenuItem value={20}>20</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                  <MenuItem value={100}>100</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', mt: 2 }}>
              <Typography sx={{
                color: "#003F51",
                font: "600 18px NotoSansThai",
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-end',
                alignItems: 'center',
                mr: 3
              }}>
                Total order : {total},
              </Typography>
              <Typography sx={{
                color: "green",
                font: "600 18px NotoSansThai",
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-end',
                alignItems: 'center',
                mr: 3
              }}>
                Total Sales Amt Inc.Vat : {totalSalesAmt.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
              </Typography>
            </Box>
          </Box>
          <br></br>
          <Table aria-label="simple table" sx={{zoom:0.99}}>
            <TableHead>
              <TableRow>
                <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }} align="center">#</TableCell>
                <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }} align="left"> Order No</TableCell>
                <TableCell className="table-cell-head-approve" sx={{ width: '10%', textAlign: 'center' }} align="center"> Order Date</TableCell>
                <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }} align="center"> Total (฿)</TableCell>
                <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }} align="center"> Net Amt (Inc.Vat)</TableCell>
                <TableCell className="table-cell-head-approve" sx={{ width: '15%', textAlign: 'center' }} align="center">Sales Order</TableCell>

                {Object.entries(stepIdGroupMap).map(([stepName, stepId]) => (
                  <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }} key={stepId} align="center">
                    {stepName}
                  </TableCell>
                ))}
                <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }}>Detail</TableCell>
                <TableCell className="table-cell-head-approve" sx={{ width: '5%', textAlign: 'center' }}>Quotation</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>

              {groupedFilteredRows.length > 0 ? (
                groupedFilteredRows.map((row, index) => {
                  const { formattedDate, formattedTime } = formatDateTime(row.orderDate);
                  const sale = saleOrderMap[row.orderNo];
                  const stepIdsNumber = row.stepIds.map(data => Number(data.step_id));
                  const hasStep39 = stepIdsNumber.includes(39);
                  const hasStep50 = stepIdsNumber.includes(50);

                  const saleAmt = (sale && Array.isArray(sale))
                    ? sale.reduce((sum, item) => sum + item.totAmount * 1.07, 0)
                    : 0;

                  return (
                    <TableRow key={index} >
                      <TableCell className="table-cell-body-approve" align="center">{(pageNo * pageSize) + (index + 1)}</TableCell>
                      <TableCell className="table-cell-body-approve" align="left">{row.orderNo}</TableCell>
                      <TableCell className="table-cell-body-approve" align="center">{formattedDate}<br />{formattedTime}</TableCell>
                      <TableCell className="table-cell-body-approve" align="right">{formatCurrency(row.amount)}</TableCell>
                      <TableCell className="table-cell-body-approve" align="right" sx={{ color: "green" }}>
                        {hasStep39 ? (
                          <Typography color="error" align="center" sx={{ font: '600 14px NotoSansThai' }}>
                            Stock Shortage
                          </Typography>
                        ) : Array.isArray(sale) && sale.length > 0 ? (
                          <> {saleAmt.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}
                          </>
                        )
                          : (
                            ''
                          )}
                      </TableCell>
                      <TableCell className="table-cell-body-approve" align="center">

                        {hasStep39 ? (
                          <Typography color="error" align="center" sx={{ font: '600 14px NotoSansThai' }}>
                            Stock Shortage
                          </Typography>
                        ) : Array.isArray(sale) && sale.length > 0 ? (
                          sale.map((s, idx) => (
                            <div key={idx} style={{ paddingBottom: 4 }}>
                              <div>SO : {s.salesOrderNo}</div>
                              <div>DO : {s.deliveryNo}</div>
                              <div>BO : {s.billingNo}</div>
                              {idx < sale.length - 1 && (
                                <div
                                  style={{
                                    height: "1px",
                                    backgroundColor: "#ccc",
                                    margin: "4px 0"
                                  }}
                                />
                              )}
                            </div>
                          ))
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      {
                        stepOptions.map(step => {
                          const mappedStepIds = row.stepIds.map(data => ({
                            ...data,
                            step_id: Number(data.step_id),
                          }));

                          // const stepInfo = mappedStepIds.filter(data => Number(data.step_id) === Number(step.id_group));
                          const stepInfo = mappedStepIds.filter(data => {
                            if (step.id_group === 30) {
                              return data.step_id === 35 || data.step_id === 39;
                            }
                            return data.step_id === step.id_group;
                          });
                          const hasStep = stepInfo.length > 0;
                          const hasCancelledStep = row.stepIds.some(data => Number(data.step_id) === 99);
                          const hasStep30 = row.stepIds.some(data => Number(data.step_id) === 30);
                          const hasStep39 = row.stepIds.some(data => Number(data.step_id) === 39);
                          const hasStep35 = row.stepIds.some(data => Number(data.step_id) === 35);
                          const hasStep50 = row.stepIds.some(data => Number(data.step_id) === 50);
                          let tooltipContent = '';
                          if (step.id_group === 30 && hasStep30 && !hasStep35 && !hasStep39) {
                            tooltipContent = <Typography align="center">รอสร้าง Delivery</Typography>;
                          }
                          else if (step.id_group === 30 && hasStep39 && !hasStep50) {
                            tooltipContent = <Typography align="center">Stock Shortage</Typography>;
                          }
                          else if (stepInfo.length > 0) {
                            tooltipContent = (
                              <Box>
                                {stepInfo.map((data, idx) => (
                                  <Typography key={idx} align="center">
                                    {data.name} {data.surname} <br /> {formatTimestamp(data.time_stamp)}
                                  </Typography>
                                ))}
                              </Box>
                            );
                          }

                          return (
                            <TableCell className="table-cell-body-approve" key={step.id_group} align="center">
                              <Tooltip title={tooltipContent} followCursor>
                                <span>
                                  {step.id_group === 30 ? (
                                    <Checkbox
                                      checked={(hasStep30 && hasStep35) || (hasStep39 && hasStep50)}
                                      icon={
                                        (hasStep30 && !hasStep35) || (hasStep39 && !hasStep50)
                                          ? <ErrorIcon sx={{ color: theme.palette.warning.main, fontSize: 24 }} />
                                          : undefined
                                      }
                                      checkedIcon={
                                        (hasStep30 && !hasStep35) || (hasStep39 && !hasStep50)
                                          ? <ErrorIcon sx={{ color: theme.palette.warning.main, fontSize: 24 }} />
                                          : undefined
                                      }
                                      sx={{
                                        '&.Mui-checked': {
                                          color:
                                            (hasStep30 && !hasStep35) || (hasStep39 && !hasStep50)
                                              ? theme.palette.warning.main
                                              : theme.palette.success.main,
                                        },
                                      }}
                                      disabled
                                    />
                                  ) : step.id_group === 99 && hasCancelledStep ? (
                                    <Checkbox
                                      checked={hasStep}
                                      icon={<DisabledByDefaultIcon sx={{ color: theme.palette.error.main, fontSize: 24 }} />}
                                      checkedIcon={<DisabledByDefaultIcon sx={{ color: theme.palette.error.main, fontSize: 24 }} />}
                                      sx={{
                                        '&.Mui-checked': {
                                          color: theme.palette.error.main,
                                        },
                                      }}
                                      disabled
                                    />
                                  ) : (
                                    <Checkbox
                                      checked={hasStep}
                                      sx={{
                                        '&.Mui-checked': {
                                          color: hasCancelledStep
                                            ? theme.palette.grey[500]
                                            : theme.palette.success.main,
                                        },
                                      }}
                                      disabled
                                    />
                                  )}
                                </span>
                              </Tooltip>
                            </TableCell>
                          );
                        })
                      }
                      < TableCell className="table-cell-body-approve" align="center" >
                        <Tooltip title="Order Detail">
                          <Box
                            onClick={() => {
                              window.location.href = hasStep39 || (hasStep39 && hasStep50)
                                ? `../order/trackstatus/detail/${row.orderNo}/step/${process.env.REACT_APP_STEP_STOCK_SHORTAGE}`
                                : `../order/trackstatus/detail/${row.orderNo}/step/${row.stepId_group}`;
                            }}
                            sx={{
                              color: 'secondary.contrastText',
                              backgroundColor: '#A4BFC6',
                              px: 2,
                              py: 1,
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              borderRadius: 50,
                              width: '20px',
                              fontWeight: 'bold',
                              fontFamily: 'NotoSansThai',
                              '&:hover': {
                                bgcolor: '#455559ff',
                              },
                              margin: '0 auto',
                            }}
                          >
                            <InsertDriveFileIcon
                              sx={{ color: "white", fontSize: "20px" }}
                            />
                          </Box>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="table-cell-body-approve" align="center">
                        <Tooltip title="Quotation">
                          <Box
                            onClick={() => {
                              const hasStep50 = row.stepIds.some(data => Number(data.step_id) === 50);
                              const hasStep39 = row.stepIds.some(data => Number(data.step_id) === 39);
                              if (hasStep50 && hasStep39) {
                                handleDownloadQuotationReportNoItem(row.orderNo);
                              } else if (hasStep50 && !hasStep39) {
                                handleDownloadQuotationReport(row.orderNo);
                              } else {
                                AlertService.showMessageError("ไม่สามารถดาวน์โหลดเอกสารได้ เนื่องจากยังไม่ได้รับการอนุมัติ ");
                              }
                            }}
                            sx={{
                              color: 'secondary.contrastText',
                              backgroundColor: '#9F7768',
                              px: 2,
                              py: 1,
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              borderRadius: 50,
                              width: '20px',
                              fontWeight: 'bold',
                              fontFamily: 'NotoSansThai',
                              '&:hover': {
                                bgcolor: '#664c42ff',
                              },
                            }}
                          >
                            <AttachFileIcon
                              sx={{ color: "white", fontSize: "20px" }}
                            />
                          </Box>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <Alert key="warning" variant="warning" className="text-center">
                  Order Not Found.
                </Alert>
              )}

            </TableBody>
          </Table>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Pagination
              count={totalPages}
              page={pageNo + 1}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        </TableContainer>
      </Grid>
    </Grid>
  );
};

export default TrackStatus;
